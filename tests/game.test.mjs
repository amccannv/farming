import test from "node:test";
import assert from "node:assert/strict";

import {
  createNewGame,
  migrateGameState,
  plantPatch,
  syncPatchLifecycle,
  PATCH_STATUSES
} from "../js/game.js";

function getFirstPatch(game, type) {
  return game.patches.find(p => p.type === type);
}

test("stage progression reaches ready at final stage", () => {
  const game = createNewGame();
  const patch = getFirstPatch(game, "allotment");
  assert.ok(patch);

  const plantedAt = Date.now() - 1000;
  const planted = plantPatch(patch, "potato", plantedAt);
  assert.equal(planted.ok, true);

  const readyAt = plantedAt + patch.growthMinutes * 60000 + 10;
  syncPatchLifecycle(patch, game, readyAt);

  assert.equal(patch.status, PATCH_STATUSES.READY);
  assert.equal(patch.growthStage, patch.stages);
});

test("planting a patch starts it growing", () => {
  const game = createNewGame();
  const patch = getFirstPatch(game, "herb");
  assert.ok(patch);

  const result = plantPatch(patch, "guam", Date.now());
  assert.equal(result.ok, true);
  assert.equal(patch.status, PATCH_STATUSES.GROWING);
  assert.equal(patch.growthStage, 0);
  assert.equal(patch.checkedAt, null);
});

test("legacy save migrates to version 3 with patch lifecycle fields", () => {
  const now = Date.now();
  const raw = {
    version: 1,
    resources: { coins: 10 },
    patches: [
      {
        id: "patch_herb_1",
        type: "herb",
        speciesId: "guam",
        plantedAt: now - 80 * 60000,
        growthMinutes: 70
      }
    ]
  };

  const game = migrateGameState(raw);
  assert.equal(game.version, 3);

  const patch = game.patches.find(p => p.id === "patch_herb_1");
  assert.ok(patch);
  assert.equal(typeof patch.status, "string");
  assert.equal(typeof patch.growthStage, "number");
  assert.equal(typeof patch.harvestsRemaining, "number");
});

test("v2 multi-slot saves collapse to one patch per type keeping best active patch", () => {
  const now = Date.now();
  const raw = {
    version: 2,
    patches: [
      { id: "patch_herb_1", type: "herb", speciesId: "guam", plantedAt: now - 40 * 60000, growthMinutes: 80, stages: 4, status: "growing", growthStage: 2 },
      { id: "patch_herb_4", type: "herb", speciesId: "ranarr", plantedAt: now - 120 * 60000, growthMinutes: 80, stages: 4, status: "ready", growthStage: 4 },
      { id: "patch_tree_1", type: "tree", speciesId: "oak", plantedAt: now - 30 * 60000, growthMinutes: 160, stages: 4, status: "growing", growthStage: 1 }
    ]
  };

  const game = migrateGameState(raw);
  assert.equal(game.version, 3);
  assert.equal(game.patches.length, 5);

  const herb = game.patches.find(p => p.type === "herb");
  assert.ok(herb);
  assert.equal(herb.speciesId, "ranarr");
  assert.equal(herb.status, "ready");
});
