# Cozy Farm

Small browser-based farming prototype built with plain HTML, CSS, and JavaScript ES modules.

## Run Locally

Serve over HTTP because the app uses `type="module"`.

```bash
cd /Users/andrewmccann/Projects/farming
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Gameplay Loop (RS-Inspired v3)

- Plant patch families: `allotment`, `flower`, `herb`, `tree`, `fruit_tree` (one patch per family).
- Growth progresses through discrete stages until crops are `ready`.
- Check to reveal harvest counts, then pick crops for item drops and farming XP.
- Sell inventory for coins, complete contracts, buy upgrades, and support items.
- Toggle note-harvests in the services panel for automatic noting behavior.

## Mechanics Reference Docs

- Ticket backlog: `docs/RS_INSPIRED_FARMING_TICKETS.md`
- RS mechanics reference: `docs/RS_MECHANICS_REFERENCE.md`
- Tuning deltas: `docs/RS_TUNING_DELTAS.md`
- Player quick guide: `docs/PLAYER_MECHANICS_GUIDE.md`
- Data pack:
  - `data/rs_inspired_crops.json`
  - `data/rs_inspired_protection.json`
  - `data/rs_inspired_items.json`

## Project Structure

- `index.html`: app bootstrap, load/reset wiring, refresh loop.
- `css/style.css`: dashboard layout and component styles.
- `js/game.js`: game state factory, migration v2, progression, patch lifecycle, contracts/store logic.
- `js/ui.js`: DOM rendering and interaction handlers.
- `js/items.js`: item metadata and pricing.
- `js/db.js`: IndexedDB open/save/load helpers.
- `tests/game.test.mjs`: deterministic core logic tests.

## Data Model (Current)

Top-level shape:

```js
{
  version: 3,
  resources: { coins: 0, seeds: {} },
  player: {
    level: 1,
    xp: 0,
    boosts: { ... },
    services: {
      autoCompostTier: "none",
      noteHarvestsEnabled: false
    }
  },
  progress: { contracts: {}, upgrades: {} },
  inventory: {},
  eventLog: [],
  patches: [/* family patches */]
}
```

Patch shape:

```js
{
  id,
  type,
  speciesId,
  plantedAt,
  growthMinutes,
  stages,
  status,              // empty | growing | ready
  growthStage,
  stageUpdatedAt,
  checkedAt,
  harvestsRemaining
}
```

## Tests

Run:

```bash
node --test tests/game.test.mjs
```

Coverage includes:

- stage progression
- planting lifecycle
- migration to `version: 3`

## Persistence

- Database: `cozy_farm`
- Object store: `keyval`
- Save key: `farm_state`

## Known Limitations

- Contracts remain one-time completion (no rotating/daily contract board yet).
- External reference PNG capture manifest is scaffolded but currently empty for this phase.
