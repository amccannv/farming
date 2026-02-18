# Cozy Farm Build Roadmap

Last updated: 2026-02-17

Purpose: keep a durable, execution-focused plan for product direction so we can build in slices and review decisions later.

## Product Goals

1. Keep farming as the primary progression loop.
2. Make economy decisions meaningful (sell, contract, upgrade timing).
3. Ship a clear, responsive UI that communicates state quickly.
4. Preserve save compatibility while the model evolves.

## Milestones

## M1 - Progression Foundation

Scope:
- Add `player` progression model (`level`, `xp`, `xpToNext`, `skillXp`).
- Add migration path for older saves.
- Add XP rewards for farming actions.

Acceptance criteria:
- XP gains are consistent and persistent.
- Level progression works through configured thresholds.
- Existing save data loads safely.

## M2 - Harvest Identity and Item Metadata

Scope:
- Keep subtype-specific fruit yields (`fruit_plum`, `fruit_pear`, etc.).
- Add centralized item metadata (label, rarity, value, icon).
- Improve harvest feedback in UI.

Acceptance criteria:
- Output matches planted subtype.
- Inventory labels are player-friendly.
- Harvest outcomes are readable at a glance.

## M3 - Farming-First UI + Economy Slice

Scope:
- Replace map-centric flow with dashboard panels:
  - farm
  - contracts
  - store
  - inventory
  - event log
- Add contract completion and coin rewards.
- Add store upgrades for farming-only boosts.
- Add inventory selling actions (single stack + sell-all).

Acceptance criteria:
- Core loop works without map interaction.
- Coins flow through sell/contracts -> upgrades.
- UI works on desktop and mobile.

## M4 - Economy and Pacing Tuning

Scope:
- Tune contract requirements/rewards by progression stage.
- Tune upgrade cost/value curve.
- Replace any test-only timing defaults with intended pacing.

Acceptance criteria:
- Early game reaches first purchase in a reasonable window.
- Mid game offers multiple viable choices.
- No single upgrade dominates all strategy.

## M5 - Quality Baseline

Scope:
- Add tests for:
  - growth math with boosts
  - XP/level behavior
  - contract/upgrade/sell logic
  - migration behavior
- Add lint/format scripts.

Acceptance criteria:
- Core systems are covered by automated checks.
- New changes can be validated quickly.

## M6 - Save Schema Hardening

Scope:
- Introduce explicit versioned migration steps.
- Add migration tests per schema change.
- Add resilience for unknown/newer versions.

Acceptance criteria:
- Save compatibility remains stable across releases.
- Migration behavior is deterministic and testable.

## Build Order

1. M1 Progression Foundation
2. M2 Harvest Identity and Item Metadata
3. M3 Farming-First UI + Economy Slice
4. M4 Economy and Pacing Tuning
5. M5 Quality Baseline
6. M6 Save Schema Hardening
7. RS-inspired expansion tickets (`docs/RS_INSPIRED_FARMING_TICKETS.md`)

## Tracking

Status legend:
- `[ ]` not started
- `[-]` in progress
- `[x]` done

Backlog:
- [x] M1 Progression Foundation
- [x] M2 Harvest Identity and Item Metadata
- [x] M3 Farming-First UI + Economy Slice
- [ ] M4 Economy and Pacing Tuning
- [ ] M5 Quality Baseline
- [ ] M6 Save Schema Hardening

## Decision Log

Record notable decisions here to preserve context.

- 2026-02-17: Established roadmap with milestone-based execution.
- 2026-02-17: Adopted configurable 1-99 XP curve and level-gated fruit tree unlocks.
- 2026-02-17: Corrected XP threshold math to align with RuneScape table values.
- 2026-02-17: Completed item metadata and subtype-specific fruit harvest outputs.
- 2026-02-17: Shifted to farming-first dashboard UI with contracts/store/economy loop.
- 2026-02-17: Removed map/editor systems from active codebase and assets/docs.
- 2026-02-17: Added execution-ready RS-inspired farming expansion ticket set with cut-down single-patch-per-type scope.
