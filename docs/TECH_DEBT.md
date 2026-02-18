# Technical Debt (Prioritized)

This list reflects the farming-first architecture after map/editor removal.

## P0 - Correctness / Stability

1. Save schema version remains `version: 1` despite shape growth
   - Location: `js/game.js`, `js/db.js`
   - Risk: future changes can silently break older saves.
   - Impact: backward compatibility and player data safety.

2. No automated tests for contracts/store/selling flows
   - Scope: `js/game.js`
   - Risk: economy and progression regressions can ship unnoticed.
   - Impact: fragile balancing and slower iteration.

3. Refresh cycle is timer + manual rerender, not event-driven
   - Location: `index.html`, `js/ui.js`
   - Risk: duplicate rerenders and stale UI edge cases.
   - Impact: maintainability and reliability under feature growth.

## P1 - Product / Economy Consistency

1. Economy numbers are embedded in logic file
   - Location: `js/game.js` (`CONTRACT_DEFINITIONS`, `STORE_UPGRADES`)
   - Risk: tuning and design iteration are high-friction.
   - Impact: slower balancing work and riskier edits.

2. Growth timing still includes testing-friendly fruit value
   - Location: `js/game.js` (`fruit_tree: 1` minute)
   - Risk: accidental shipping of debug pacing.
   - Impact: progression feel can be unintentionally distorted.

3. Contract model is one-time only
   - Location: `js/game.js`
   - Risk: mid/late-game objective exhaustion.
   - Impact: reduced replayability without future rotation/repeat design.

## P2 - Maintainability

1. `js/ui.js` is monolithic (render + actions + notifications)
   - Location: `js/ui.js`
   - Risk: high coupling and harder targeted changes.
   - Impact: increased bug rate as UI complexity grows.

2. Legacy patch coordinate fields are still persisted
   - Location: `js/game.js`, `js/farmConfig.js`
   - Risk: leftover map-era fields create mental overhead.
   - Impact: lower clarity for future contributors.

3. Unused asset in repository
   - Location: `assets/BerryPlants.png`
   - Risk: ambiguous intent.
   - Impact: minor repo noise.

## P3 - Engineering Hygiene

1. No linting/formatting guardrails
   - Scope: entire project
   - Risk: inconsistent style and avoidable defects.
   - Impact: reduced readability over time.

2. No CI checks
   - Scope: entire project
   - Risk: manual-only validation.
   - Impact: slower and riskier merges.
