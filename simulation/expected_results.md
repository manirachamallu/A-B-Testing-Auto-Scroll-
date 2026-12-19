# Expected results from the simulated data (SIMULATED, not real users)

Computed in Python from simulated_events.csv (1,200 users, 5 to 18 Dec 2026). Use these to check that Amplitude shows the same numbers.

## Primary: Auto-Scroll adoption (users who turned it on at least once)
| Group | Control | Treatment | Difference | 95% CI | p-value |
|---|---|---|---|---|---|
| All users (626 vs 574) | 6.2% | 20.6% | +14.3 pp | +10.5 to +18.1 pp | 2e-13 |
| Night users | 11.6% | 30.9% | +19.4 pp | +12.3 to +26.4 | 8e-08 |
| Evening | 5.3% | 19.0% | +13.7 pp | +6.3 to +21.1 | 0.0003 |
| Mid-afternoon | 0.0% | 12.0% | +12.0 pp | +5.9 to +18.2 | 0.0002 |
| Morning | 0.0% | 5.7% | +5.7 pp | +0.8 to +10.5 | 0.014 |
| Age 13-17 | 9.2% | 26.7% | +17.4 pp | | 0.011 |
| Age 18-24 | 9.9% | 29.1% | +19.2 pp | | 1e-06 |
| Age 25-34 | 6.0% | 20.4% | +14.5 pp | | 4e-05 |
| Age 35-44 | 1.0% | 6.7% | +5.7 pp | | 0.035 |
| Age 45+ | 1.4% | 6.1% | +4.7 pp | | 0.15 (not significant) |

## Secondary
- Sessions ending with Auto-Scroll on: control 3.0%, treatment 9.5%.
- Reels per session, Auto-Scroll off vs on: night 21.2 vs 32.6; evening 14.2 vs 21.9; afternoon 9.1 vs 12.6; morning 6.8 vs 10.1.
- Reels per session overall by variant: control 16.8, treatment 17.1 (small, because most sessions are still manual).

## Guardrails
- Quick revert (turned off within the same Reel): control 2.5%, treatment 10.2% of enables. Worth watching: easier access also means more accidental or curious taps.
- Save rate per Reel: 2.49% vs 2.51% (no change). Like rate: 7.04% vs 6.98% (no change).
