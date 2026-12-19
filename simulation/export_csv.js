// Regenerates simulated_events.csv (303,712 rows) from the seeded simulator.
// Usage: node export_csv.js [output.csv]
const fs = require('fs');
const { simulate } = require('./simulate_autoscroll.js');

const COLS = ['user_id', 'event_type', 'event_time_utc', 'session_id', 'platform', 'home_time_slot',
  'variant', 'time_slot', 'age_group', 'playback_mode', 'entry_source', 'new_state', 'previous_mode',
  'entry_point', 'first_time', 'quick_revert', 'reel_id', 'position_in_session', 'reel_length_s',
  'watch_duration_ms', 'loop_count', 'end_action', 'reels_viewed', 'session_duration_ms',
  'auto_scroll_on_at_end', 'reason', 'current_mode'];

const esc = v => (v === undefined || v === null) ? '' : (/[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v));

const events = simulate({ seed: 42, nUsers: 1200 });
const lines = [COLS.join(',')];
const homeSlot = {};
for (const e of events) if (e.user_properties && e.user_properties.home_time_slot) homeSlot[e.user_id] = homeSlot[e.user_id] || e.user_properties.home_time_slot;
for (const e of events) {
  const p = e.event_properties || {};
  const row = {
    ...p,
    user_id: e.user_id,
    event_type: e.event_type,
    event_time_utc: new Date(e.time).toISOString(),
    session_id: e.session_id,
    platform: e.platform,
    home_time_slot: homeSlot[e.user_id],
  };
  lines.push(COLS.map(c => esc(row[c])).join(','));
}
const out = process.argv[2] || 'simulated_events.csv';
fs.writeFileSync(out, lines.join('\n'));
console.log(`Wrote ${events.length} events to ${out}`);
