# RS-Inspired Farming Expansion Tickets

Last updated: 2026-02-17

Purpose: execution-ready ticket backlog to add RuneScape-inspired farming mechanics in a cut-down scope, while preserving the current farming-first dashboard.

## Scope Decision

Recommended implementation scope: **single patch per type** for the new families.

Patch families for this expansion:
1. `allotment`
2. `flower`
3. `herb`
4. `tree`
5. `fruit_tree`

Why this scope:
1. Focuses on the plant → stage progression → check → harvest loop while keeping cross-patch synergy manageable.
2. Avoids map complexity and large patch-count balancing work.
3. Keeps the ticket set shippable in short slices.

## Save Schema Plan

Target schema bump: `version: 2`

New/updated state fields:
1. `patch.type`: add `allotment`, `flower`, `tree`.
2. `patch.status`: `empty | growing | ready`.
3. `patch.growthStage`: integer stage index.
4. `patch.stageUpdatedAt`: timestamp.
5. `patch.checkedAt`: timestamp when ready crops were inspected.
6. `patch.harvestsRemaining`: number of picks left after checking.
7. `player.services.noteHarvestsEnabled`: toggles noted drops.

Migration constraints:
1. Existing saves must load without data loss.
2. Existing active crops map to `status: growing/ready` using current timing info.
3. Unknown patch fields should default safely.

## Ticket Execution Order

## EPIC A - Patch Families and Baseline Loop

### TKT-001: Add New Patch Families (Single Slot Each)
Type: Feature
Depends on: none

Scope:
1. Expand patch type constants and default patch config.
2. Add one slot each for `allotment`, `flower`, `tree`.
3. Keep current herb and fruit tree slots (can reduce count later if needed).

Acceptance criteria:
1. UI shows new patch types with correct labels.
2. Each new patch can be planted, checked, and harvested.
3. Existing saves still load and render patch list.

### TKT-002: Add Crop Catalog per Patch Family
Type: Feature
Depends on: TKT-001

Scope:
1. Introduce crop definition config (`id`, `patchType`, `growthMinutes`, `stages`, `yieldRange`, `xp`, `seedItem`, `harvestItem`).
2. Wire planting UI to select valid crop per patch type.
3. Reuse existing fruit tree subtype model pattern.

Acceptance criteria:
1. Each patch type has at least 2 crop choices.
2. Invalid crop/patch combinations are blocked.
3. Harvest outputs match the selected crop.

### TKT-003: Stage-Based Growth (Discrete Windows)
Type: Feature
Depends on: TKT-002

Scope:
1. Replace continuous-only progress with stage progression support.
2. Compute stage transitions from `plantedAt` + stage schedule.
3. Keep progress bar, but derive it from stage completion.

Acceptance criteria:
1. Patch state updates across stages while growing.
2. Ready state only after the final stage.
3. Stage math survives reload.

## Deferred Concepts

The disease, compost, gardener, watering, and cure systems were intentionally deferred to keep the farming loop focused on planting, growth, checking, and harvesting. These mechanics can be revisited once the baseline flow is stable.
