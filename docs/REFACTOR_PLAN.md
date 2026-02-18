# Refactor Plan (Post Map Removal)

Goal: improve maintainability and feature velocity for the farming-first game loop without changing core progression math.

## Current Architecture Snapshot

1. `js/game.js` owns core domain logic:
   - patch lifecycle
   - XP/level progression
   - contracts
   - store upgrades
   - inventory selling
2. `js/ui.js` renders panels and handles interaction wiring:
   - farm
   - contracts
   - store
   - inventory
   - event log
3. `index.html` is a thin bootstrap + refresh coordinator.
4. Map/editor systems are removed from the active codebase.

## Phase 1: Split UI Rendering and Actions

### Changes

1. Split `js/ui.js` into modules:
   - `ui/render/` (DOM rendering only)
   - `ui/actions/` (plant/harvest/contract/store/sell handlers)
   - `ui/notifications.js` (status/toast)
2. Keep one render coordinator:
   - `renderApp(game)` delegates to panel renderers.
3. Reduce duplicated refresh calls from action handlers.

### Acceptance Criteria

- UI modules have clear single responsibilities.
- Action handlers do not directly manipulate unrelated panels.
- Rendering flow is easy to trace and test.

## Phase 2: Move Balance Data to Config Modules

### Changes

1. Extract contract and store definitions from `js/game.js` to `js/config/`.
2. Keep item values sourced from `js/items.js` only.
3. Add simple balance presets (dev vs default) for growth timing and rewards.

### Acceptance Criteria

- Design tuning does not require editing core game logic.
- No duplicate value tables across files.
- Faster balance iteration with lower regression risk.

## Phase 3: Add Domain-Level Tests

### Changes

1. Add tests for:
   - growth timing with `growthTimeMultiplier`
   - harvest yield and XP boost effects
   - contract requirement/consume/reward behavior
   - store purchase gating and one-time application
   - migration defaults for `progress` and `boosts`
2. Add a small static-serve dev script and test script.

### Acceptance Criteria

- High-risk gameplay calculations are covered.
- Save migration behavior is protected from regressions.
- PRs can validate core mechanics quickly.

## Phase 4: Save Schema Versioning

### Changes

1. Introduce explicit migration pipeline per version step.
2. Add schema metadata and migration tests.
3. Add fallback handling for unknown future versions.

### Acceptance Criteria

- Existing saves stay valid across changes.
- Schema evolution is controlled and observable.
- Runtime failures from old saves are minimized.

## Suggested Execution Order

1. Phase 1 (UI structure)
2. Phase 2 (config extraction)
3. Phase 3 (tests)
4. Phase 4 (schema versioning)

## Manual Regression Checklist

1. New game creation and reload.
2. Planting all patch types.
3. Ready/check/harvest loop.
4. Inventory sell and sell-all.
5. Contract completion consumes items and grants coins.
6. Store upgrades apply once and persist after reload.
