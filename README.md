# A/B Testing: Auto-Scroll Toggle on Instagram Reels (Amplitude)

A portfolio A/B testing project. It tests whether putting a one-tap **Auto-Scroll ON/OFF toggle** on the Reels action rail increases Auto-Scroll adoption compared with today's UI, where Auto-Scroll is hidden inside the "..." options menu.

> This is a concept study with **simulated data**. It is not an Instagram change, and no real users were involved.

![Before and after mockups](docs/docs/mockups_before_after.jpg)

## Results at a glance
| Metric | Control | Treatment | Lift |
|---|---|---|---|
| Auto-Scroll adoption (all users) | 6.2% | 20.6% | +14.3 pp (95% CI +10.5 to +18.1, p < 0.001) |
| Night users | 11.6% | 30.9% | +19.4 pp |
| Age 18-24 | 9.9% | 29.1% | +19.2 pp |
| Quick reverts (guardrail) | 2.5% | 10.2% | watch: more accidental taps |

Night viewers and 13-34 year olds gain the most. Sessions with Auto-Scroll on average more Reels (for example 32.6 vs 21.2 at night).

**Recommendation:** ship the toggle, starting with night viewers and users aged 13-34, and fix accidental taps (Undo toast or more spacing) first.

## Experiment design
- **Variants:** `control` (Auto-Scroll only in the "..." menu) vs `treatment` (toggle on the rail), 50/50 split by user, sticky.
- **Flag key:** `instagram_autoscroll_toggle`
- **Primary metric:** Auto-Scroll adoption, the share of exposed users who turned Auto-Scroll on at least once.
- **Secondary:** Auto-Scroll usage in sessions, Reels watched per session.
- **Guardrails:** quick reverts, save rate, like rate.
- **Segments:** time of day (morning, mid-afternoon, evening, night) and age group.
- **Data:** 1,200 simulated users over 14 days (5-18 Dec 2026), 303,712 events sent to Amplitude through the HTTP API.

## Repository
| Path | What it is |
|---|---|
| `docs/docs/Experiment_Report_Simulated.pdf` | Full experiment report |
| `docs/docs/Case_Study_Auto-Scroll_Reels.pdf` | Portfolio case study |
| `docs/docs/experiment_setup_plan.md` | Setup plan: events, properties, metrics |
| `simulation/simulate_autoscroll.js` | Seeded user and event simulator (Node or browser) |
| `simulation/export_csv.js` | Regenerates the full event CSV |
| `simulation/expected_results.md` | Results tables computed in Python |

## Reproduce the data
```bash
cd simulation
node export_csv.js simulated_events.csv   # 303,712 rows, identical every run (seed 42)
```

## Tools
Amplitude Analytics and Experiment, JavaScript (simulator), Python with pandas (statistics).
