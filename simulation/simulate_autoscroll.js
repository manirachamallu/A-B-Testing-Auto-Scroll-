// Simulated data for the Auto-Scroll toggle A/B test (Instagram-Reels-style prototype).
// ALL DATA PRODUCED HERE IS SIMULATED. Runs in Node or in a browser.
// simulate({seed, nUsers}) -> array of Amplitude HTTP API events.
(function (root) {
  const FLAG_KEY = 'instagram_autoscroll_toggle';
  const START_IST = Date.UTC(2026, 11, 5, 0, 0, 0) - 5.5 * 3600e3; // 5 Dec 2026 00:00 IST
  const DAYS = 14;

  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, weights) { // weights: {key: w}
    let x = r() * Object.values(weights).reduce((a, b) => a + b, 0);
    for (const [k, w] of Object.entries(weights)) { if ((x -= w) <= 0) return k; }
    return Object.keys(weights).pop();
  }

  const SLOT_SHARE = { morning: 0.15, afternoon: 0.18, evening: 0.25, night: 0.42 };
  const SLOT_HOURS = { morning: [6, 11], afternoon: [13, 16], evening: [17, 21], night: [21, 26] }; // 26 = 2 AM next day
  const AGE_BY_SLOT = {
    morning:   { '13-17': .05, '18-24': .18, '25-34': .32, '35-44': .25, '45+': .20 },
    afternoon: { '13-17': .12, '18-24': .30, '25-34': .30, '35-44': .17, '45+': .11 },
    evening:   { '13-17': .08, '18-24': .30, '25-34': .32, '35-44': .18, '45+': .12 },
    night:     { '13-17': .14, '18-24': .42, '25-34': .28, '35-44': .11, '45+': .05 },
  };
  const ACTIVE_DAY_P = { morning: .45, afternoon: .40, evening: .50, night: .60 };
  // Assumed effects (the "truth" the analysis should recover)
  const ENABLE_BASE = { control: 0.003, treatment: 0.013 };     // per-session chance to turn Auto-Scroll on
  const ENABLE_SLOT = { morning: .6, afternoon: .8, evening: 1.15, night: 1.8 };
  const ENABLE_AGE = { '13-17': 1.3, '18-24': 1.45, '25-34': 1.0, '35-44': .7, '45+': .5 };
  const QUICK_REVERT = { control: .05, treatment: .10 };          // turned off within 60 s (guardrail)
  const DISABLE_IN_SESSION = { morning: .12, afternoon: .10, evening: .08, night: .05 };
  const REELS_MEAN = { morning: 7, afternoon: 9, evening: 14, night: 20 };
  const AGE_REELS = { '13-17': 1.15, '18-24': 1.15, '25-34': 1.0, '35-44': .9, '45+': .8 };
  const AUTO_LIFT = { morning: 1.35, afternoon: 1.35, evening: 1.4, night: 1.5 };

  function simulate(opts) {
    const r = mulberry32((opts && opts.seed) || 42);
    const nUsers = (opts && opts.nUsers) || 1200;
    const events = [];
    for (let u = 1; u <= nUsers; u++) {
      const user_id = 'sim_user_' + String(u).padStart(4, '0');
      const home = pick(r, SLOT_SHARE);
      const age = pick(r, AGE_BY_SLOT[home]);
      const variant = r() < 0.5 ? 'control' : 'treatment';
      const platform = r() < 0.45 ? 'iOS' : 'Android';
      let mode = 'manual', everEnabled = false, n = 0;
      const userProps = { age_group: age, home_time_slot: home, experiment_variant: variant, data_type: 'simulated' };
      userProps['[Experiment] ' + FLAG_KEY] = variant;
      let days = [];
      for (let d = 0; d < DAYS; d++) if (r() < ACTIVE_DAY_P[home]) days.push(d);
      if (!days.length) days = [Math.floor(r() * DAYS)];
      for (const d of days) {
        const nSess = home === 'night' ? +pick(r, { 1: .4, 2: .4, 3: .2 }) : +pick(r, { 1: .65, 2: .35 });
        const starts = [];
        for (let s = 0; s < nSess; s++) {
          const slot = r() < 0.8 ? home : pick(r, SLOT_SHARE);
          const [h0, h1] = SLOT_HOURS[slot];
          starts.push({ slot, t: START_IST + d * 86400e3 + (h0 + r() * (h1 - h0)) * 3600e3 });
        }
        starts.sort((a, b) => a.t - b.t);
        for (const { slot, t: t0 } of starts) {
          let t = t0; const session_id = Math.floor(t0);
          const ev = (type, props, extra) => {
            events.push(Object.assign({
              user_id, device_id: user_id + '_dev', event_type: type, time: Math.floor(t), session_id,
              platform, os_name: platform, app_version: '1.0.0-proto', insert_id: user_id + '_' + (++n),
              event_properties: Object.assign({ variant, time_slot: slot, age_group: age, playback_mode: mode, data_type: 'simulated' }, props || {}),
            }, extra || {}));
          };
          ev('reels_opened', { entry_source: pick(r, { feed: .5, explore: .3, profile: .2 }) }, { user_properties: userProps });
          ev('$exposure', { flag_key: FLAG_KEY, variant });
          if (variant === 'treatment') ev('playback_control_viewed', {});
          // Will the user turn Auto-Scroll on this session?
          let enableAt = -1, quickRevert = false, disableAt = -1;
          if (mode === 'manual') {
            const p = ENABLE_BASE[variant] * ENABLE_SLOT[slot] * ENABLE_AGE[age] * (everEnabled ? 2 : 1);
            if (r() < p) { enableAt = Math.floor(r() * 4); quickRevert = r() < QUICK_REVERT[variant]; }
          } else if (r() < DISABLE_IN_SESSION[slot]) disableAt = 1 + Math.floor(r() * 6);
          const willAuto = mode === 'auto_scroll' || enableAt >= 0;
          let mean = REELS_MEAN[slot] * AGE_REELS[age] * (willAuto && !quickRevert ? AUTO_LIFT[slot] : 1);
          const nReels = Math.max(1, Math.round(mean * (0.4 + r() * 1.2)));
          if (variant === 'control' && enableAt < 0 && r() < 0.05) ev('options_menu_opened', { reason: 'other' });
          let reelsWatched = 0, revertDone = false;
          for (let k = 0; k < nReels; k++) {
            const toggle = (state, entry, extraProps) => {
              if (variant === 'control') ev('options_menu_opened', { reason: 'playback' });
              else ev('playback_control_clicked', { current_mode: mode });
              t += 1500 + r() * 3000;
              const prev = mode; mode = state === 'on' ? 'auto_scroll' : 'manual';
              ev('auto_scroll_toggled', Object.assign({ new_state: state, previous_mode: prev, entry_point: variant === 'control' ? 'options_menu' : 'unified_button' }, extraProps || {}));
            };
            if (k === enableAt) { toggle('on', null, { first_time: !everEnabled }); everEnabled = true; }
            if (k === disableAt && mode === 'auto_scroll') toggle('off', null, { quick_revert: false });
            const dur = 8 + r() * 52; // reel length seconds
            let watched, loops = 0, end;
            const last = k === nReels - 1;
            if (mode === 'auto_scroll') {
              if (r() < 0.3) { watched = dur * (0.2 + r() * 0.6); end = 'swiped'; } else { watched = dur; end = 'auto_advanced'; }
            } else {
              if (r() < 0.5) { watched = dur * (0.2 + r() * 0.6); end = 'swiped'; }
              else { loops = r() < 0.25 ? 1 + Math.floor(r() * 2) : 0; watched = dur * (1 + loops); end = 'swiped'; }
            }
            if (last) end = 'exited';
            ev('reel_viewed', { reel_id: 'reel_' + Math.floor(r() * 50000), position_in_session: k + 1, reel_length_s: Math.round(dur), watch_duration_ms: Math.round(watched * 1000), loop_count: loops, end_action: end });
            if (r() < 0.07) ev('reel_liked', {});
            if (r() < 0.025) ev('reel_saved', {});
            t += watched * 1000 + 300;
            reelsWatched++;
            if (k === enableAt && quickRevert && !revertDone) {
              revertDone = true; toggle('off', null, { quick_revert: true });
            }
          }
          ev('session_ended', { reels_viewed: reelsWatched, session_duration_ms: Math.round(t - t0), auto_scroll_on_at_end: mode === 'auto_scroll' });
        }
      }
    }
    return events;
  }
  const api = { simulate, FLAG_KEY };
  if (typeof module !== 'undefined') module.exports = api; else root.AutoScrollSim = api;
})(this);
