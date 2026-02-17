// ---------- Constants ----------

export const PATCH_TYPES = {
  HERB: "herb",
  WOOD_TREE: "wood_tree",
  FRUIT_TREE: "fruit_tree"
};

export const GROWTH_MINUTES = {
  herb: 75,        // check-in loop
  wood_tree: 480,  // ~8 hours
  fruit_tree: 480
};

// ---------- Patch Factory ----------

export function createPatch({ id, type }) {
  return {
    id,
    type,

    // lifecycle
    plantedAt: null,     // timestamp when planted
    growthMinutes: GROWTH_MINUTES[type],

    // extensibility hooks (unused for now)
    speciesId: null,
    health: 100,
    yield: 0,
    xpGranted: 0
  };
}

// ---------- Game Factory ----------

export function createNewGame() {
  return {
    version: 1,

    resources: {
      coins: 0,
      seeds: {}
    },

    patches: [
      createPatch({ id: "patch_herb_1", type: PATCH_TYPES.HERB }),
      createPatch({ id: "patch_wood_1", type: PATCH_TYPES.WOOD_TREE }),
      createPatch({ id: "patch_fruit_1", type: PATCH_TYPES.FRUIT_TREE })
    ]
  };
}

// ---------- Growth Logic (pure function) ----------

export function getPatchState(patch, now = Date.now()) {
  if (!patch.plantedAt) return "empty";

  const elapsedMinutes = (now - patch.plantedAt) / 60000;

  if (elapsedMinutes >= patch.growthMinutes) {
    return "ready";
  }

  return "growing";
}

// ---------- Helper Utilities ----------

export function plantPatch(patch, now = Date.now()) {
  patch.plantedAt = now;
}

export function harvestPatch(patch) {
  patch.plantedAt = null;
}

// ---------- Growth Math ----------

export function getGrowthInfo(patch, now = Date.now()) {
  if (!patch.plantedAt) {
    return {
      state: "empty",
      progress: 0,
      minutesRemaining: 0,
      readyAt: null
    };
  }

  const totalMs = patch.growthMinutes * 60 * 1000;
  const elapsedMs = now - patch.plantedAt;
  const remainingMs = Math.max(0, totalMs - elapsedMs);

  const progress = Math.min(1, elapsedMs / totalMs);
  const readyAt = patch.plantedAt + totalMs;

  return {
    state: progress >= 1 ? "ready" : "growing",
    progress,
    minutesRemaining: remainingMs / 60000,
    readyAt
  };
}

export function formatMinutes(minutes) {
  if (minutes <= 0) return "Ready";

  const hrs = Math.floor(minutes / 60);
  const mins = Math.ceil(minutes % 60);

  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

export function formatReadyTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
