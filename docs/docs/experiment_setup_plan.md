# Auto-Scroll toggle on the Reels action rail: experiment setup plan (v2)

Status: decisions from Mani applied (19 Dec 2026). All data in this project is SIMULATED.

## 1. Decisions
- **Save button stays.** The new button is an extra icon on the rail.
- **Single toggle.** One button switches Auto-Scroll ON / OFF. No separate Repeat Play mode (Reels already loop by default).
- **Primary focus: Auto-Scroll.** Does the visible toggle increase Auto-Scroll adoption and usage in sessions, and does Auto-Scroll increase Reels watched?
- **Data:** simulated users sent to Amplitude, segmented by time of day (morning, mid-afternoon, evening, night, with night the focus) and age group.

## 2. Experiment at a glance
| Item | Value |
|---|---|
| Flag / experiment key | `instagram_autoscroll_toggle` |
| Variants | `control` = Auto-Scroll only via the "..." options menu; `treatment` = Auto-Scroll toggle button on the rail |
| Allocation | 50 / 50 by `user_id`, sticky |
| Exposure | `$exposure` sent when the Reels viewer opens (both variants) |
| Window | 5 to 18 Dec 2026 (14 days, simulated) |

## 3. Events
| Event | When | Key properties |
|---|---|---|
| `reels_opened` | User enters Reels | `entry_source`, `time_slot` |
| `$exposure` | Reels viewer rendered | `flag_key`, `variant` |
| `playback_control_viewed` | Treatment: toggle visible | |
| `playback_control_clicked` | Treatment: toggle tapped | `current_mode` |
| `options_menu_opened` | "..." menu opened | `reason` (playback / other) |
| `auto_scroll_toggled` | Auto-Scroll turned on or off (core event) | `new_state` (on/off), `previous_mode`, `entry_point` (unified_button / options_menu), `first_time`, `quick_revert` |
| `reel_viewed` | One per Reel watched | `reel_id`, `position_in_session`, `watch_duration_ms`, `loop_count`, `end_action` (swiped / auto_advanced / exited) |
| `reel_liked`, `reel_saved` | Like / Save tapped | |
| `session_ended` | User leaves Reels | `reels_viewed`, `session_duration_ms`, `auto_scroll_on_at_end` |

Every event carries: `variant`, `time_slot`, `age_group`, `playback_mode` (manual / auto_scroll), `data_type = simulated`.
User properties: `age_group`, `home_time_slot`, `experiment_variant`, `[Experiment] instagram_autoscroll_toggle`.

## 4. Metrics (proposed, open to discussion)
**Primary:** Auto-Scroll adoption rate = exposed users with at least one `auto_scroll_toggled` (new_state = on) / exposed users. Should increase.

**Secondary**
- Share of sessions with Auto-Scroll on (usage in sessions)
- Reels viewed per session, Auto-Scroll on vs off, and by variant
- Watch time per session
- Adoption by time slot (night focus) and by age group

**Guardrails**
- Quick revert rate (turned off within 60 s)
- Save rate and like rate per Reel viewed
- Short sessions (1 to 2 Reels) share

## 5. Amplitude setup steps
1. Copy the project API key (Settings > Projects > your project).
2. Send the simulated events with the HTTP API (batch endpoint).
3. Check events in the event stream / User Lookup.
4. Experiment > Create > Experiment, key `instagram_autoscroll_toggle`, variants control and treatment, 50/50, bucketing by user_id.
5. Exposure: Amplitude exposure event (`$exposure`).
6. Metrics: primary and secondary as above, guardrails with "should not increase/decrease".
7. Analysis date range: 5 to 18 Dec 2026.
8. Build Analytics charts: adoption by variant, by time slot, by age group; reels per session by playback mode.
