import { fruitTreeTypes } from "./fruitTreeSprites.js";
import { FARM_PATCH_SLOTS } from "./farmConfig.js";
import { getItemSellValue } from "./items.js";
import { CROP_DEFINITIONS } from "./farmingData.js";

export const PATCH_TYPES = {
  ALLOTMENT: "allotment",
  FLOWER: "flower",
  HERB: "herb",
  TREE: "tree",
  FRUIT_TREE: "fruit_tree"
};

export const PATCH_STATUSES = {
  EMPTY: "empty",
  GROWING: "growing",
  READY: "ready"
};

export const FRUIT_TREE_SUBTYPES = fruitTreeTypes;

export const FARMING_MAX_LEVEL = 99;
const XP_REWARD_MULTIPLIER = 45;
const FARMING_XP_CURVE = {
  maxLevel: FARMING_MAX_LEVEL,
  exponentDivisor: 7,
  exponentBase: 2,
  growthScale: 300,
  divideBy: 4
};

export const CONTRACT_DEFINITIONS = [
  {
    id: "contract_herbal_kit",
    label: "Herbal Kit",
    description: "Deliver medicinal herbs for the clinic.",
    requirements: [
      { itemKey: "herb_guam", quantity: 30 },
      { itemKey: "herb_tarromin", quantity: 20 }
    ],
    rewards: { coins: 420 }
  },
  {
    id: "contract_flower_basket",
    label: "Flower Basket",
    description: "Ship mixed flower bundles and allotment produce.",
    requirements: [
      { itemKey: "flower_marigold", quantity: 12 },
      { itemKey: "allotment_cabbage", quantity: 16 }
    ],
    rewards: { coins: 380 }
  },
  {
    id: "contract_wooden_frames",
    label: "Wooden Frames",
    description: "Provide long-growth timber stock.",
    requirements: [
      { itemKey: "wood_willow_log", quantity: 14 },
      { itemKey: "wood_maple_log", quantity: 8 }
    ],
    rewards: { coins: 640 }
  },
  {
    id: "contract_protected_orchard",
    label: "Protected Orchard",
    description: "High-value orchard order rewarding long protected cycles.",
    requirements: [
      { itemKey: "fruit_pineapple", quantity: 18 },
      { itemKey: "fruit_apple", quantity: 12 },
      { itemKey: "flower_marigold", quantity: 6 }
    ],
    rewards: { coins: 980 }
  }
];

export const STORE_UPGRADES = [
  {
    id: "upgrade_harvest_gloves",
    label: "Harvest Gloves",
    description: "+12% harvest yield.",
    cost: 260,
    apply(game) {
      const player = ensureGamePlayer(game);
      player.boosts.harvestYieldMultiplier = roundTo(player.boosts.harvestYieldMultiplier * 1.12, 3);
    }
  },
  {
    id: "upgrade_sprinkler_kit",
    label: "Sprinkler Kit",
    description: "-12% growth times.",
    cost: 340,
    apply(game) {
      const player = ensureGamePlayer(game);
      player.boosts.growthTimeMultiplier = roundTo(player.boosts.growthTimeMultiplier * 0.88, 3);
    }
  },
  {
    id: "upgrade_field_ledger",
    label: "Field Ledger",
    description: "+10% farming XP.",
    cost: 420,
    apply(game) {
      const player = ensureGamePlayer(game);
      player.boosts.harvestXpMultiplier = roundTo(player.boosts.harvestXpMultiplier * 1.1, 3);
    }
  },
  {
    id: "upgrade_moss_sieve",
    label: "Moss Sieve",
    description: "+15% moss chance.",
    cost: 360,
    apply(game) {
      const player = ensureGamePlayer(game);
      player.boosts.bonusMossChance = Math.min(1, roundTo(player.boosts.bonusMossChance + 0.15, 3));
    }
  }
];

export const STORE_ITEM_OFFERS = [];

export const MAX_EVENT_LOG = 10;

const FARMING_XP_THRESHOLDS = buildFarmingLevelThresholds(FARMING_XP_CURVE);
const CROP_BY_ID = new Map(CROP_DEFINITIONS.map(crop => [crop.id, crop]));

export function createPatch({ id, type, requiredLevel = 1, isoRow = 0, isoCol = 0 }) {
  return {
    id,
    type,
    requiredLevel,
    isoRow,
    isoCol,
    treeSubtype: null,
    speciesId: null,
    plantedAt: null,
    growthMinutes: getDefaultGrowthMinutes(type),
    stages: getDefaultStages(type),
    status: PATCH_STATUSES.EMPTY,
    growthStage: 0,
    stageUpdatedAt: null,
    checkedAt: null,
    harvestsRemaining: 0
  };
}

export function createNewGame() {
  return {
    version: 3,
    resources: { coins: 0, seeds: {} },
    player: createDefaultPlayer(),
    inventory: {},
    eventLog: [],
    progress: createDefaultProgress(),
    patches: createDefaultPatches()
  };
}

function createDefaultPlayer() {
  return {
    level: 1,
    xp: 0,
    xpToNext: getXpToNextLevel(0),
    skillXp: { farming: 0 },
    boosts: {
      harvestYieldMultiplier: 1,
      harvestXpMultiplier: 1,
      bonusMossChance: 0,
      growthTimeMultiplier: 1
    },
    services: {
      noteHarvestsEnabled: false
    }
  };
}

function createDefaultProgress() {
  return {
    contracts: Object.fromEntries(CONTRACT_DEFINITIONS.map(contract => [contract.id, false])),
    upgrades: {}
  };
}

export function createDefaultPatches() {
  return FARM_PATCH_SLOTS.map(slot => createPatch(slot));
}

export function migrateGameState(rawState) {
  const base = createNewGame();
  if (!rawState || typeof rawState !== "object") return base;

  const sourceVersion = Number.isFinite(rawState.version) ? Math.max(1, Math.floor(rawState.version)) : 1;
  const rawPatches = Array.isArray(rawState.patches) ? rawState.patches : [];
  const rawPatchById = new Map(rawPatches.filter(p => p && typeof p.id === "string").map(p => [p.id, p]));
  const defaultPatches = createDefaultPatches();
  const selectedLegacyByType = sourceVersion >= 3 ? null : selectLegacyPatchByType(rawPatches);
  const mergedPatches = defaultPatches.map((patch, index) => {
    const raw = sourceVersion >= 3
      ? (rawPatchById.get(patch.id) || rawPatches[index] || null)
      : (selectedLegacyByType?.get(patch.type) || null);
    return migratePatch(raw, patch);
  });

  const rawResources = isObject(rawState.resources) ? rawState.resources : {};
  const rawSeeds = isObject(rawResources.seeds) ? rawResources.seeds : {};
  const rawInventory = isObject(rawState.inventory) ? rawState.inventory : {};
  const rawProgress = isObject(rawState.progress) ? rawState.progress : {};
  const rawContracts = isObject(rawProgress.contracts) ? rawProgress.contracts : {};
  const rawUpgrades = isObject(rawProgress.upgrades) ? rawProgress.upgrades : {};

  const migrationEvents = sourceVersion >= 3 ? [] : buildLegacyCollapseEvents(rawPatches, selectedLegacyByType);
  const migrated = {
    ...base,
    ...rawState,
    version: 3,
    resources: {
      ...base.resources,
      ...rawResources,
      seeds: {
        ...base.resources.seeds,
        ...rawSeeds
      }
    },
    player: migratePlayer(rawState.player),
    inventory: { ...rawInventory },
    eventLog: normalizeEventLog([...(Array.isArray(rawState.eventLog) ? rawState.eventLog : []), ...migrationEvents]),
    progress: {
      contracts: {
        ...base.progress.contracts,
        ...rawContracts
      },
      upgrades: {
        ...base.progress.upgrades,
        ...rawUpgrades
      }
    },
    patches: mergedPatches
  };

  const now = Date.now();
  migrated.patches.forEach(patch => syncPatchLifecycle(patch, migrated, now));
  return migrated;
}

function selectLegacyPatchByType(rawPatches) {
  const selected = new Map();
  const typeSet = new Set(FARM_PATCH_SLOTS.map(slot => slot.type));
  typeSet.forEach(type => {
    const candidates = rawPatches.filter(p => p && typeof p === "object" && p.type === type);
    selected.set(type, chooseBestLegacyPatch(candidates));
  });
  return selected;
}

function chooseBestLegacyPatch(candidates) {
  let best = null;
  let bestScore = null;
  candidates.forEach((candidate, index) => {
    const score = scoreLegacyPatch(candidate, index);
    if (!best || compareLegacyPatchScores(score, bestScore) > 0) {
      best = candidate;
      bestScore = score;
    }
  });
  return best;
}

function scoreLegacyPatch(patch, index) {
  const status = patch?.status;
  const checkedAt = finiteOrNull(patch?.checkedAt);
  const statusRank = getLegacyStatusRank(status, checkedAt);
  const stage = Math.max(0, positiveInt(patch?.growthStage) || 0);
  const stages = Math.max(1, positiveInt(patch?.stages) || 1);
  const progress = Math.min(1, stage / stages);
  const stageUpdatedAt = finiteOrNull(patch?.stageUpdatedAt) || 0;
  const plantedAt = finiteOrNull(patch?.plantedAt) || 0;
  return { statusRank, progress, stageUpdatedAt, plantedAt, index };
}

function getLegacyStatusRank(status, checkedAt) {
  if (status === PATCH_STATUSES.READY) return checkedAt ? 6 : 5;
  if (status === PATCH_STATUSES.GROWING) return 4;
  if (status === "diseased") return 3;
  if (status === "dead") return 2;
  if (status === PATCH_STATUSES.EMPTY) return 1;
  return 0;
}

function compareLegacyPatchScores(a, b) {
  if (!a && !b) return 0;
  if (a && !b) return 1;
  if (!a && b) return -1;
  if (a.statusRank !== b.statusRank) return a.statusRank - b.statusRank;
  if (a.progress !== b.progress) return a.progress - b.progress;
  if (a.stageUpdatedAt !== b.stageUpdatedAt) return a.stageUpdatedAt - b.stageUpdatedAt;
  if (a.plantedAt !== b.plantedAt) return a.plantedAt - b.plantedAt;
  return b.index - a.index;
}

function buildLegacyCollapseEvents(rawPatches, selectedByType) {
  if (!selectedByType) return [];
  const events = [];
  const typeSet = new Set(FARM_PATCH_SLOTS.map(slot => slot.type));
  typeSet.forEach(type => {
    const candidates = rawPatches.filter(p => p && typeof p === "object" && p.type === type);
    const kept = selectedByType.get(type);
    const dropped = Math.max(0, candidates.length - (kept ? 1 : 0));
    if (dropped > 0) {
      events.push({
        id: createEventId(),
        at: Date.now(),
        type: "system",
        message: `Migration collapsed ${dropped} ${type} patch${dropped === 1 ? "" : "es"}.`
      });
    }
  });
  return events;
}

function migratePatch(rawPatch, fallback) {
  if (!isObject(rawPatch)) return fallback;

  const cropFromLegacy = normalizeSpeciesId(rawPatch.speciesId, rawPatch.treeSubtype, fallback.type);
  const crop = getCropDefinition(cropFromLegacy);
  const growthMinutes = positiveInt(rawPatch.growthMinutes) || crop?.growthMinutes || fallback.growthMinutes;
  const stages = positiveInt(rawPatch.stages) || crop?.stages || fallback.stages;
  const plantedAt = finiteOrNull(rawPatch.plantedAt);
  const stageUpdatedAt = finiteOrNull(rawPatch.stageUpdatedAt) || plantedAt;
  const status = normalizeStatus(rawPatch.status, plantedAt, growthMinutes);
  const maxGrowthStage = Math.max(0, stages);

  return {
    ...fallback,
    ...rawPatch,
    type: fallback.type,
    requiredLevel: fallback.requiredLevel,
    isoRow: fallback.isoRow,
    isoCol: fallback.isoCol,
    speciesId: crop ? crop.id : null,
    treeSubtype: crop?.treeSubtype || null,
    growthMinutes,
    stages,
    plantedAt,
    stageUpdatedAt,
    status,
    growthStage: Math.min(maxGrowthStage, Math.max(0, positiveInt(rawPatch.growthStage) || inferGrowthStageFromLegacy(rawPatch, stages, growthMinutes))),
    checkedAt: finiteOrNull(rawPatch.checkedAt),
    harvestsRemaining: Math.max(0, positiveInt(rawPatch.harvestsRemaining) || 0),
  };
}

function inferGrowthStageFromLegacy(rawPatch, stages, growthMinutes) {
  const plantedAt = finiteOrNull(rawPatch.plantedAt);
  if (!plantedAt) return 0;
  const totalMs = Math.max(1, growthMinutes * 60000);
  const elapsed = Math.max(0, Date.now() - plantedAt);
  return Math.min(stages, Math.floor((elapsed / totalMs) * stages));
}

function normalizeStatus(status, plantedAt, growthMinutes) {
  if (!plantedAt) return PATCH_STATUSES.EMPTY;
  if (status === PATCH_STATUSES.READY) return status;
  const elapsedMinutes = (Date.now() - plantedAt) / 60000;
  return elapsedMinutes >= growthMinutes ? PATCH_STATUSES.READY : PATCH_STATUSES.GROWING;
}

function migratePlayer(rawPlayer) {
  const base = createDefaultPlayer();
  const source = isObject(rawPlayer) ? rawPlayer : {};
  const xp = Number.isFinite(source.xp) && source.xp >= 0 ? Math.floor(source.xp) : inferXpFromLegacyPlayer(source);
  const normalizedXp = Math.max(0, xp);
  const level = getLevelForXp(normalizedXp);
  const boosts = isObject(source.boosts) ? source.boosts : {};
  const services = isObject(source.services) ? source.services : {};

  return {
    ...base,
    ...source,
    level,
    xp: normalizedXp,
    xpToNext: getXpToNextLevel(normalizedXp),
    skillXp: isObject(source.skillXp) ? { ...base.skillXp, ...source.skillXp } : { ...base.skillXp },
    boosts: {
      harvestYieldMultiplier: positiveNumber(boosts.harvestYieldMultiplier) || 1,
      harvestXpMultiplier: positiveNumber(boosts.harvestXpMultiplier) || 1,
      bonusMossChance: Number.isFinite(boosts.bonusMossChance) ? boosts.bonusMossChance : 0,
      growthTimeMultiplier: positiveNumber(boosts.growthTimeMultiplier) || 1
    },
    services: {
      noteHarvestsEnabled: Boolean(services.noteHarvestsEnabled)
    }
  };
}

function inferXpFromLegacyPlayer(rawPlayer) {
  if (!Number.isFinite(rawPlayer.level)) return 0;
  return getXpForLevel(Math.max(1, Math.floor(rawPlayer.level)));
}

function normalizeEventLog(rawEventLog) {
  const log = Array.isArray(rawEventLog) ? rawEventLog : [];
  return log
    .filter(entry => isObject(entry))
    .map(entry => ({
      id: typeof entry.id === "string" ? entry.id : createEventId(),
      at: Number.isFinite(entry.at) ? entry.at : Date.now(),
      type: typeof entry.type === "string" ? entry.type : "system",
      ...entry
    }))
    .slice(0, MAX_EVENT_LOG);
}

export function getPatchState(patch, now = Date.now()) {
  if (!patch?.plantedAt) return PATCH_STATUSES.EMPTY;
  const totalMs = Math.max(1, (patch.growthMinutes || 1) * 60000);
  return now - patch.plantedAt >= totalMs ? PATCH_STATUSES.READY : PATCH_STATUSES.GROWING;
}

export function syncPatchLifecycle(patch, game, now = Date.now()) {
  if (!patch || typeof patch !== "object") return;

  if (!patch.plantedAt) {
    patch.status = PATCH_STATUSES.EMPTY;
    patch.growthStage = 0;
    patch.stageUpdatedAt = null;
    patch.checkedAt = null;
    patch.harvestsRemaining = 0;
    return;
  }

  const crop = getPatchCrop(patch);
  const totalStages = Math.max(1, positiveInt(patch.stages) || crop?.stages || 4);
  patch.stages = totalStages;

  const boost = getPlayerBoosts(game?.player);
  const totalMs = Math.max(1000, (patch.growthMinutes || crop?.growthMinutes || 1) * 60000 * boost.growthTimeMultiplier);
  const stageMs = totalMs / totalStages;
  const elapsedMs = Math.max(0, now - patch.plantedAt);
  const targetStage = Math.min(totalStages, Math.floor(elapsedMs / stageMs));

  if (patch.growthStage !== targetStage) {
    patch.growthStage = targetStage;
    patch.stageUpdatedAt = patch.plantedAt + stageMs * patch.growthStage;
  }

  if (elapsedMs >= totalMs || patch.growthStage >= totalStages) {
    patch.status = PATCH_STATUSES.READY;
  } else {
    patch.status = PATCH_STATUSES.GROWING;
  }
}

export function getGrowthInfo(patch, now = Date.now(), player = null) {
  if (!patch?.plantedAt) {
    return {
      state: PATCH_STATUSES.EMPTY,
      progress: 0,
      minutesRemaining: 0,
      readyAt: null,
      growthStage: 0,
      stages: patch?.stages || 0
    };
  }

  const boost = getPlayerBoosts(player);
  const totalMs = Math.max(1000, (patch.growthMinutes || 1) * 60000 * boost.growthTimeMultiplier);
  const elapsedMs = Math.max(0, now - patch.plantedAt);
  const remainingMs = Math.max(0, totalMs - elapsedMs);
  const progress = Math.min(1, elapsedMs / totalMs);

  return {
    state: patch.status || getPatchState(patch, now),
    progress,
    minutesRemaining: remainingMs / 60000,
    readyAt: patch.plantedAt + totalMs,
    growthStage: patch.growthStage || 0,
    stages: patch.stages || 1
  };
}

export function formatMinutes(minutes) {
  if (minutes <= 0) return "Ready";
  const hrs = Math.floor(minutes / 60);
  const mins = Math.ceil(minutes % 60);
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

export function formatReadyTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function plantPatch(patch, cropId = null, now = Date.now()) {
  const crop = resolveCropForPatch(patch, cropId);
  if (!crop) return { ok: false, reason: "invalid_crop" };

  patch.speciesId = crop.id;
  patch.treeSubtype = crop.treeSubtype || null;
  patch.plantedAt = now;
  patch.growthMinutes = crop.growthMinutes;
  patch.stages = crop.stages;
  patch.status = PATCH_STATUSES.GROWING;
  patch.growthStage = 0;
  patch.stageUpdatedAt = now;
  patch.checkedAt = null;
  patch.harvestsRemaining = 0;

  return { ok: true, crop };
}

export function harvestPatch(patch) {
  patch.plantedAt = null;
  patch.speciesId = null;
  patch.treeSubtype = null;
  patch.growthMinutes = getDefaultGrowthMinutes(patch.type);
  patch.stages = getDefaultStages(patch.type);
  patch.status = PATCH_STATUSES.EMPTY;
  patch.growthStage = 0;
  patch.stageUpdatedAt = null;
  patch.checkedAt = null;
  patch.harvestsRemaining = 0;
}

export function checkPatchHealth(patch, game) {
  syncPatchLifecycle(patch, game);
  if (!patch.plantedAt) return;
  if (patch.status !== PATCH_STATUSES.READY) return;
  if (patch.checkedAt) return;

  const xpGained = getHarvestXpForPatch(patch, "check", game?.player);
  const xpResult = awardPlayerXp(game, xpGained, "farming");
  const harvestsRemaining = rollHarvestAmount(patch, game?.player);
  patch.checkedAt = Date.now();
  patch.harvestsRemaining = harvestsRemaining;

  const event = addGameEvent(game, {
    type: "check",
    at: Date.now(),
    patchType: patch.type,
    cropId: patch.speciesId,
    harvestsReady: harvestsRemaining,
    xpGained,
    levelBefore: xpResult.levelBefore,
    levelAfter: xpResult.levelAfter
  });

  return {
    action: "check",
    harvestsReady: harvestsRemaining,
    xpGained,
    levelBefore: xpResult.levelBefore,
    levelAfter: xpResult.levelAfter,
    event
  };
}

export function harvestPatchWithYield(patch, game) {
  syncPatchLifecycle(patch, game);
  if (!patch?.plantedAt) return;
  if (patch.status !== PATCH_STATUSES.READY) return;
  if (!patch.checkedAt || patch.harvestsRemaining <= 0) return;

  const drops = getHarvestDropsForPatch(patch, game?.player, game?.player?.services?.noteHarvestsEnabled);
  if (drops.length === 0) return;

  drops.forEach(drop => {
    game.inventory[drop.itemKey] = getInventoryCount(game, drop.itemKey) + drop.quantity;
  });

  const xpGained = getHarvestXpForPatch(patch, "pick", game?.player);
  const xpResult = awardPlayerXp(game, xpGained, "farming");
  patch.harvestsRemaining -= 1;

  const event = addGameEvent(game, {
    type: "harvest",
    at: Date.now(),
    patchType: patch.type,
    cropId: patch.speciesId,
    drops,
    xpGained,
    levelBefore: xpResult.levelBefore,
    levelAfter: xpResult.levelAfter,
    harvestsRemaining: patch.harvestsRemaining
  });

  if (patch.harvestsRemaining <= 0) {
    harvestPatch(patch);
  }

  return {
    action: "harvest",
    drops,
    xpGained,
    levelBefore: xpResult.levelBefore,
    levelAfter: xpResult.levelAfter,
    harvestsRemaining: patch.harvestsRemaining,
    event
  };
}

function getHarvestDropsForPatch(patch, player, noted = false) {
  const crop = getPatchCrop(patch);
  if (!crop?.harvestItem) return [];
  const itemKey = noted ? `${crop.harvestItem}_noted` : crop.harvestItem;
  const drops = [{ itemKey, quantity: 1 }];

  if (patch.type === PATCH_TYPES.TREE) {
    const mossChance = Math.min(1, 0.2 + getPlayerBoosts(player).bonusMossChance);
    if (Math.random() < mossChance) {
      drops.push({ itemKey: noted ? "tree_moss_noted" : "tree_moss", quantity: 1 });
    }
  }

  return drops;
}

function getHarvestRangeForPatch(patch) {
  const crop = getPatchCrop(patch);
  if (crop?.yieldRange) return crop.yieldRange;
  return { min: 1, max: 1 };
}

function rollHarvestAmount(patch, player) {
  const boost = getPlayerBoosts(player);
  const range = getHarvestRangeForPatch(patch);
  const rolled = randomIntInclusive(range.min, range.max);
  return Math.max(1, Math.floor(rolled * boost.harvestYieldMultiplier));
}

export function getLevelForXp(xp) {
  const normalizedXp = Math.max(0, Math.floor(xp));
  let level = 1;
  for (let i = 2; i <= FARMING_MAX_LEVEL; i++) {
    if (normalizedXp >= FARMING_XP_THRESHOLDS[i]) level = i;
    else break;
  }
  return level;
}

export function getXpForLevel(level) {
  const clamped = Math.max(1, Math.min(FARMING_MAX_LEVEL, Math.floor(level || 1)));
  return FARMING_XP_THRESHOLDS[clamped];
}

export function getXpToNextLevel(xp) {
  const level = getLevelForXp(xp);
  if (level >= FARMING_MAX_LEVEL) return 0;
  return Math.max(0, getXpForLevel(level + 1) - Math.max(0, Math.floor(xp || 0)));
}

export function getProgressToNextLevel(xp) {
  const normalizedXp = Math.max(0, Math.floor(xp));
  const level = getLevelForXp(normalizedXp);
  const currentFloor = getXpForLevel(level);
  const nextFloor = level >= FARMING_MAX_LEVEL ? currentFloor : getXpForLevel(level + 1);
  const span = Math.max(1, nextFloor - currentFloor);
  const progress = level >= FARMING_MAX_LEVEL ? 1 : Math.min(1, Math.max(0, (normalizedXp - currentFloor) / span));

  return {
    level,
    currentXp: normalizedXp,
    currentFloor,
    nextFloor,
    progress,
    xpToNext: level >= FARMING_MAX_LEVEL ? 0 : Math.max(0, nextFloor - normalizedXp)
  };
}

export function getCropDefinition(cropId) {
  if (typeof cropId !== "string") return null;
  return CROP_BY_ID.get(cropId) || null;
}

export function getPlantableCropsForPatch(patchType) {
  return CROP_DEFINITIONS.filter(crop => crop.patchType === patchType);
}

export function getCropLevelRequirement(cropId) {
  return getCropDefinition(cropId)?.levelRequirement || 1;
}

export function getCropLabel(cropId) {
  return getCropDefinition(cropId)?.label || cropId || "";
}

export function canPlantCrop(patch, cropId, player) {
  const crop = getCropDefinition(cropId);
  if (!crop || crop.patchType !== patch?.type) return false;
  return getPlayerLevel(player) >= crop.levelRequirement;
}

export function isPatchUnlocked(patch, player) {
  return getPlayerLevel(player) >= (Number.isFinite(patch?.requiredLevel) ? patch.requiredLevel : 1);
}

export function getPatchCrop(patch) {
  if (!patch || typeof patch !== "object") return null;
  if (typeof patch.speciesId === "string") {
    const crop = getCropDefinition(patch.speciesId);
    if (crop && crop.patchType === patch.type) return crop;
  }
  return null;
}

function resolveCropForPatch(patch, cropId) {
  if (!patch) return null;
  if (typeof cropId === "string") {
    const crop = getCropDefinition(cropId);
    if (crop && crop.patchType === patch.type) return crop;
  }
  return getPlantableCropsForPatch(patch.type)[0] || null;
}

export function getHarvestXpForPatch(patch, stage = "pick", player = null) {
  const crop = getPatchCrop(patch);
  const base = crop?.xp?.[stage] || 0;
  return Math.max(0, Math.floor(base * XP_REWARD_MULTIPLIER * getPlayerBoosts(player).harvestXpMultiplier));
}

export function ensureGamePlayer(game) {
  if (!isObject(game.player)) game.player = createDefaultPlayer();
  game.player = migratePlayer(game.player);
  return game.player;
}

export function setNoteHarvestsEnabled(game, enabled) {
  ensureGamePlayer(game);
  game.player.services.noteHarvestsEnabled = Boolean(enabled);
}

export function awardPlayerXp(game, xpGain, skill = "farming") {
  const player = ensureGamePlayer(game);
  const gain = Math.max(0, Math.floor(xpGain || 0));
  const levelBefore = player.level;
  player.xp += gain;
  player.skillXp[skill] = (player.skillXp[skill] || 0) + gain;
  const progress = getProgressToNextLevel(player.xp);
  player.level = progress.level;
  player.xpToNext = progress.xpToNext;
  return {
    xpGained: gain,
    levelBefore,
    levelAfter: player.level
  };
}

export function addGameEvent(game, event) {
  if (!Array.isArray(game.eventLog)) game.eventLog = [];
  const complete = {
    id: createEventId(),
    at: Date.now(),
    type: "system",
    ...event
  };
  game.eventLog.unshift(complete);
  if (game.eventLog.length > MAX_EVENT_LOG) game.eventLog = game.eventLog.slice(0, MAX_EVENT_LOG);
  return complete;
}

export function getInventoryCount(game, itemKey) {
  if (!game?.inventory || typeof game.inventory !== "object") return 0;
  const value = game.inventory[itemKey];
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function consumeInventory(game, itemKey, quantity) {
  if (!itemKey || quantity <= 0) return false;
  const current = getInventoryCount(game, itemKey);
  if (current < quantity) return false;
  const next = current - quantity;
  if (next <= 0) delete game.inventory[itemKey];
  else game.inventory[itemKey] = next;
  return true;
}

export function getContractState(game, contractId) {
  const contract = CONTRACT_DEFINITIONS.find(entry => entry.id === contractId);
  if (!contract) return null;
  const completed = Boolean(game?.progress?.contracts?.[contractId]);
  const progress = contract.requirements.map(requirement => {
    const owned = getInventoryCount(game, requirement.itemKey);
    return {
      ...requirement,
      owned,
      ready: owned >= requirement.quantity
    };
  });
  const ready = !completed && progress.every(requirement => requirement.ready);
  return {
    ...contract,
    completed,
    ready,
    progress
  };
}

export function completeContract(game, contractId) {
  if (!isObject(game.progress)) game.progress = createDefaultProgress();
  if (!isObject(game.progress.contracts)) game.progress.contracts = createDefaultProgress().contracts;

  const state = getContractState(game, contractId);
  if (!state) return { ok: false, reason: "unknown_contract" };
  if (state.completed) return { ok: false, reason: "already_completed", contract: state };
  if (!state.ready) return { ok: false, reason: "requirements_missing", contract: state };

  state.requirements.forEach(requirement => consumeInventory(game, requirement.itemKey, requirement.quantity));
  game.resources.coins = Math.max(0, Math.floor(game.resources.coins || 0) + state.rewards.coins);
  game.progress.contracts[contractId] = true;

  addGameEvent(game, {
    type: "contract",
    at: Date.now(),
    contractId: state.id,
    label: state.label,
    rewards: state.rewards
  });
  return { ok: true, contract: getContractState(game, contractId) };
}

export function getUpgradeState(game, upgradeId) {
  const upgrade = STORE_UPGRADES.find(entry => entry.id === upgradeId);
  if (!upgrade) return null;
  const purchased = Boolean(game?.progress?.upgrades?.[upgradeId]);
  const coins = Math.max(0, Math.floor(game?.resources?.coins || 0));
  return {
    ...upgrade,
    purchased,
    affordable: !purchased && coins >= upgrade.cost
  };
}

export function buyUpgrade(game, upgradeId) {
  if (!isObject(game.progress)) game.progress = createDefaultProgress();
  if (!isObject(game.progress.upgrades)) game.progress.upgrades = {};
  const state = getUpgradeState(game, upgradeId);
  if (!state) return { ok: false, reason: "unknown_upgrade" };
  if (state.purchased) return { ok: false, reason: "already_purchased", upgrade: state };
  if (!state.affordable) return { ok: false, reason: "insufficient_coins", upgrade: state };

  game.resources.coins = Math.max(0, Math.floor(game.resources.coins || 0) - state.cost);
  const definition = STORE_UPGRADES.find(entry => entry.id === upgradeId);
  definition?.apply?.(game);
  game.progress.upgrades[upgradeId] = true;
  addGameEvent(game, { type: "upgrade", at: Date.now(), upgradeId: state.id, label: state.label, cost: state.cost });
  return { ok: true, upgrade: getUpgradeState(game, upgradeId) };
}

export function getStoreItemState(game, itemKey) {
  const offer = STORE_ITEM_OFFERS.find(entry => entry.itemKey === itemKey);
  if (!offer) return null;
  const coins = Math.max(0, Math.floor(game?.resources?.coins || 0));
  return {
    ...offer,
    affordable: coins >= offer.cost
  };
}

export function buyStoreItem(game, itemKey, quantity = 1) {
  const offer = STORE_ITEM_OFFERS.find(entry => entry.itemKey === itemKey);
  if (!offer) return { ok: false, reason: "unknown_item" };
  const qty = Math.max(1, Math.floor(quantity));
  const cost = offer.cost * qty;
  const coins = Math.max(0, Math.floor(game?.resources?.coins || 0));
  if (coins < cost) return { ok: false, reason: "insufficient_coins" };

  game.resources.coins = coins - cost;
  game.inventory[itemKey] = getInventoryCount(game, itemKey) + qty;
  addGameEvent(game, { type: "store_item", at: Date.now(), itemKey, quantity: qty, cost });
  return { ok: true, itemKey, quantity: qty, cost };
}

export function sellInventoryItem(game, itemKey) {
  const quantity = getInventoryCount(game, itemKey);
  if (quantity <= 0) return { ok: false, sold: 0, coins: 0 };
  const earned = quantity * getItemValue(itemKey);
  delete game.inventory[itemKey];
  game.resources.coins = Math.max(0, Math.floor(game.resources.coins || 0) + earned);
  return { ok: true, sold: quantity, coins: earned };
}

export function sellAllInventory(game) {
  if (!game?.inventory || typeof game.inventory !== "object") {
    return { ok: false, totalCoins: 0, soldStacks: 0 };
  }

  let totalCoins = 0;
  let soldStacks = 0;
  Object.keys(game.inventory).forEach(itemKey => {
    const quantity = getInventoryCount(game, itemKey);
    if (quantity <= 0) return;
    totalCoins += quantity * getItemValue(itemKey);
    soldStacks += 1;
    delete game.inventory[itemKey];
  });

  if (soldStacks === 0) return { ok: false, totalCoins: 0, soldStacks: 0 };
  game.resources.coins = Math.max(0, Math.floor(game.resources.coins || 0) + totalCoins);
  addGameEvent(game, {
    type: "sell",
    at: Date.now(),
    soldStacks,
    totalCoins
  });
  return { ok: true, totalCoins, soldStacks };
}

function getItemValue(itemKey) {
  return Math.max(1, Math.floor(getItemSellValue(itemKey) || 1));
}

function getPlayerBoosts(player) {
  if (!player || typeof player !== "object") {
    return {
      harvestYieldMultiplier: 1,
      harvestXpMultiplier: 1,
      bonusMossChance: 0,
      growthTimeMultiplier: 1
    };
  }
  return {
    harvestYieldMultiplier: positiveNumber(player.boosts?.harvestYieldMultiplier) || 1,
    harvestXpMultiplier: positiveNumber(player.boosts?.harvestXpMultiplier) || 1,
    bonusMossChance: Number.isFinite(player.boosts?.bonusMossChance) ? player.boosts.bonusMossChance : 0,
    growthTimeMultiplier: positiveNumber(player.boosts?.growthTimeMultiplier) || 1
  };
}

function getPlayerLevel(player) {
  if (!player || typeof player !== "object") return 1;
  if (Number.isFinite(player.level) && player.level > 0) return Math.max(1, Math.floor(player.level));
  if (Number.isFinite(player.xp) && player.xp >= 0) return getLevelForXp(player.xp);
  return 1;
}

function getDefaultGrowthMinutes(type) {
  const first = CROP_DEFINITIONS.find(crop => crop.patchType === type);
  return first?.growthMinutes || 60;
}

function getDefaultStages(type) {
  const first = CROP_DEFINITIONS.find(crop => crop.patchType === type);
  return first?.stages || 4;
}

function normalizeSpeciesId(speciesId, treeSubtype, patchType) {
  if (typeof speciesId === "string") {
    const crop = getCropDefinition(speciesId);
    if (crop && crop.patchType === patchType) return crop.id;
  }

  if (patchType === PATCH_TYPES.FRUIT_TREE && typeof treeSubtype === "string") {
    const subtypeCrop = CROP_DEFINITIONS.find(crop => crop.patchType === patchType && crop.treeSubtype === treeSubtype);
    if (subtypeCrop) return subtypeCrop.id;
  }

  return null;
}

function createEventId() {
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function roundTo(value, places = 2) {
  const factor = Math.pow(10, places);
  return Math.round(value * factor) / factor;
}

function randomIntInclusive(min, max) {
  const low = Math.ceil(min);
  const high = Math.floor(max);
  return Math.floor(Math.random() * (high - low + 1)) + low;
}

function buildFarmingLevelThresholds(config) {
  const thresholds = [0];
  let points = 0;
  for (let level = 1; level < config.maxLevel; level++) {
    points += Math.floor(level + config.growthScale * Math.pow(config.exponentBase, level / config.exponentDivisor));
    thresholds[level + 1] = Math.floor(points / config.divideBy);
  }
  thresholds[1] = 0;
  return thresholds;
}

function isObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function positiveInt(value) {
  if (!Number.isFinite(value)) return 0;
  const normalized = Math.floor(value);
  return normalized > 0 ? normalized : 0;
}

function positiveNumber(value) {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function finiteOrNull(value) {
  return Number.isFinite(value) ? value : null;
}
