import {
  getGrowthInfo,
  formatMinutes,
  plantPatch,
  checkPatchHealth,
  harvestPatchWithYield,
  syncPatchLifecycle,
  setNoteHarvestsEnabled,
  getProgressToNextLevel,
  ensureGamePlayer,
  getPlantableCropsForPatch,
  canPlantCrop,
  getCropLabel,
  getCropLevelRequirement,
  getPatchCrop,
  isPatchUnlocked,
  PATCH_STATUSES,
  FARMING_MAX_LEVEL,
  CONTRACT_DEFINITIONS,
  STORE_UPGRADES,
  STORE_ITEM_OFFERS,
  getContractState,
  completeContract,
  getUpgradeState,
  buyUpgrade,
  getStoreItemState,
  buyStoreItem,
  sellInventoryItem,
  sellAllInventory,
  getInventoryCount
} from "./game.js";
import { saveGame } from "./db.js";
import {
  getItemIcon,
  getItemLabel,
  getItemRarity,
  getItemSellValue,
  getRarityLabel
} from "./items.js";

let noticeTimerId = null;

function getStatusEl() {
  let el = document.getElementById("statusMessage");
  if (!el) {
    el = document.createElement("div");
    el.id = "statusMessage";
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  return el;
}

export function showNotice(message) {
  const el = getStatusEl();
  el.textContent = message;
  el.classList.add("show");
  if (noticeTimerId) clearTimeout(noticeTimerId);
  noticeTimerId = setTimeout(() => el.classList.remove("show"), 4200);
}

async function persistGame(game) {
  try {
    await saveGame(game);
  } catch (error) {
    console.error("Failed to save game:", error);
    showNotice("Could not save progress. Your latest action may not persist.");
  }
}

function formatItemLabel(itemKey) {
  return getItemLabel(itemKey);
}

function formatPatchLabel(patch) {
  const crop = getPatchCrop(patch);
  const raw = crop?.label || patch.type;
  return raw
    .split("_")
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatHarvestMessage(result) {
  const xpPart = result.xpGained > 0 ? ` (+${result.xpGained} XP)` : "";
  const levelPart = result.levelAfter > result.levelBefore
    ? ` Level up! ${result.levelBefore} -> ${result.levelAfter}.`
    : "";

  if (result.action === "check") {
    return `Health checked. ${result.harvestsReady} harvests ready${xpPart}.${levelPart}`;
  }

  const drops = Array.isArray(result.drops) ? result.drops : [];
  const dropText = drops
    .map(drop => `${getItemIcon(drop.itemKey) ? `${getItemIcon(drop.itemKey)} ` : ""}${formatItemLabel(drop.itemKey)} x${drop.quantity}`)
    .join(", ");
  return `Harvested ${dropText}${xpPart}.${levelPart}`;
}

function formatEventTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getRarityClass(rarity) {
  const supported = ["common", "uncommon", "rare", "epic"];
  return supported.includes(rarity) ? rarity : "common";
}

export function renderHud(game) {
  ensureGamePlayer(game);
  const container = document.getElementById("hud");
  if (!container) return;

  const progress = getProgressToNextLevel(game.player.xp);
  const nextLevelLabel = progress.level >= FARMING_MAX_LEVEL ? "MAX" : `L${progress.level + 1}`;
  const percent = Math.round(progress.progress * 100);

  container.innerHTML = "";

  const level = document.createElement("div");
  level.className = "hud-level";
  level.textContent = `Farming Lv ${progress.level}`;
  container.appendChild(level);

  const bar = document.createElement("div");
  bar.className = "hud-xp-bar";
  const fill = document.createElement("div");
  fill.className = "hud-xp-fill";
  fill.style.width = `${percent}%`;
  bar.appendChild(fill);
  container.appendChild(bar);

  const meta = document.createElement("div");
  meta.className = "hud-xp-meta";
  meta.textContent = progress.level >= FARMING_MAX_LEVEL
    ? "Max level reached"
    : `${progress.xpToNext} XP to ${nextLevelLabel}`;
  container.appendChild(meta);

  const boosts = game.player.boosts || {};
  const boostMeta = document.createElement("div");
  boostMeta.className = "hud-boosts";
  const speedPct = Math.max(0, Math.round((1 - (boosts.growthTimeMultiplier || 1)) * 100));
  const yieldPct = Math.max(0, Math.round(((boosts.harvestYieldMultiplier || 1) - 1) * 100));
  boostMeta.textContent = `Boosts: +${yieldPct}% yield, ${speedPct}% faster growth`;
  container.appendChild(boostMeta);
}

export function renderResources(game) {
  const el = document.getElementById("resources");
  if (!el) return;
  const coins = Math.max(0, Math.floor(game?.resources?.coins || 0));
  el.textContent = `Coins: ${coins}g`;
}

export function spawnParticles(count = 20) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    p.style.left = `${Math.random() * 100}vw`;
    p.style.animationDuration = `${10 + Math.random() * 10}s`;
    p.style.animationDelay = `${Math.random() * 10}s`;
    document.body.appendChild(p);
  }
}

export function renderServices(game, refreshAll = null) {
  ensureGamePlayer(game);
  const container = document.getElementById("services");
  if (!container) return;

  container.innerHTML = "<h2>Services</h2>";

  const row = document.createElement("div");
  row.className = "services-row";

  const noteLabel = document.createElement("label");
  noteLabel.className = "checkbox-label";
  const noteInput = document.createElement("input");
  noteInput.type = "checkbox";
  noteInput.checked = Boolean(game.player.services.noteHarvestsEnabled);
  noteInput.onchange = async () => {
    setNoteHarvestsEnabled(game, noteInput.checked);
    await persistGame(game);
    if (refreshAll) refreshAll();
  };
  noteLabel.append(noteInput, document.createTextNode("Note harvests"));
  row.appendChild(noteLabel);

  container.appendChild(row);

  const info = document.createElement("p");
  info.className = "services-meta";
  info.textContent = "Only note harvests can be toggled.";
  container.appendChild(info);
}

export function renderInventory(game, refreshAll = null) {
  const container = document.getElementById("inventory");
  if (!container) return;

  container.innerHTML = "<h3>Inventory</h3>";

  const controls = document.createElement("div");
  controls.className = "inventory-controls";
  const sellAllBtn = document.createElement("button");
  sellAllBtn.textContent = "Sell All";
  sellAllBtn.onclick = async () => {
    const result = sellAllInventory(game);
    if (!result.ok) {
      showNotice("No inventory to sell.");
      return;
    }
    await persistGame(game);
    if (refreshAll) refreshAll();
    showNotice(`Sold ${result.soldStacks} stacks for ${result.totalCoins}g.`);
  };
  controls.appendChild(sellAllBtn);
  container.appendChild(controls);

  const inventory = game.inventory || {};
  const items = Object.entries(inventory);
  if (items.length === 0) {
    container.innerHTML += "<p>Empty</p>";
    return;
  }

  let totalValue = 0;
  items.forEach(([item, qty]) => {
    const row = document.createElement("div");
    row.className = "inventory-row";

    const text = document.createElement("p");
    const icon = getItemIcon(item);
    const rarity = getItemRarity(item);
    const rarityLabel = getRarityLabel(rarity);
    const valueEach = getItemSellValue(item);
    const stackValue = valueEach * qty;
    totalValue += stackValue;
    text.textContent = `${icon ? `${icon} ` : ""}${formatItemLabel(item)} x${qty} • ${rarityLabel} • ${stackValue}g`;
    row.appendChild(text);

    const sellBtn = document.createElement("button");
    sellBtn.textContent = "Sell";
    sellBtn.onclick = async () => {
      const result = sellInventoryItem(game, item);
      if (!result.ok) return;
      await persistGame(game);
      if (refreshAll) refreshAll();
      showNotice(`Sold ${result.sold} ${formatItemLabel(item)} for ${result.coins}g.`);
    };
    row.appendChild(sellBtn);

    container.appendChild(row);
  });

  const total = document.createElement("p");
  total.className = "inventory-total";
  total.textContent = `Estimated value: ${totalValue}g`;
  container.appendChild(total);
}

export function renderEventLog(game) {
  const container = document.getElementById("eventLog");
  if (!container) return;
  container.innerHTML = "<h3>Farm Log</h3>";

  const log = Array.isArray(game.eventLog) ? game.eventLog : [];
  if (log.length === 0) {
    container.innerHTML += "<p>No activity yet.</p>";
    return;
  }

  let rendered = 0;
  log.forEach(event => {
    const row = document.createElement("div");
    row.className = "event-row";

    const top = document.createElement("p");
    if (event.type === "check") {
      top.textContent = `Check complete (${event.harvestsReady || 0} ready)`;
    } else if (event.type === "harvest") {
      const drops = Array.isArray(event.drops) ? event.drops : [];
      top.textContent = drops.map(drop => `${formatItemLabel(drop.itemKey)} x${drop.quantity}`).join(", ") || "Harvest";
    } else if (event.type === "contract") {
      top.textContent = `Contract complete: ${event.label}`;
    } else if (event.type === "upgrade") {
      top.textContent = `Store purchase: ${event.label}`;
    } else if (event.type === "store_item") {
      top.textContent = `Bought ${event.quantity} ${formatItemLabel(event.itemKey)}`;
    } else if (event.type === "sell") {
      top.textContent = `Sold ${event.soldStacks} stacks for ${event.totalCoins}g`;
    } else {
      return;
    }
    row.appendChild(top);

    const meta = document.createElement("p");
    const time = formatEventTime(event.at);
    const xp = event.xpGained || 0;
    if (event.type === "harvest") {
      const primary = Array.isArray(event.drops) && event.drops[0] ? event.drops[0].itemKey : "";
      const rarity = getItemRarity(primary);
      meta.className = `event-meta rarity-${getRarityClass(rarity)}`;
      meta.textContent = `${time} • ${getRarityLabel(rarity)} • +${xp} XP`;
    } else if (event.type === "check") {
      meta.className = "event-meta";
      meta.textContent = `${time} • +${xp} XP`;
    } else {
      meta.className = "event-meta";
      meta.textContent = time;
    }

    row.appendChild(meta);
    container.appendChild(row);
    rendered += 1;
  });

  if (rendered === 0) container.innerHTML += "<p>No activity yet.</p>";
}

export function renderFarm(game, refreshAll = null) {
  ensureGamePlayer(game);
  const container = document.getElementById("farm");
  if (!container) return;
  container.innerHTML = "<h2>Farm</h2>";

  const now = Date.now();
  game.patches.forEach(patch => syncPatchLifecycle(patch, game, now));

  const grid = document.createElement("div");
  grid.className = "farm-grid";
  game.patches.forEach(patch => grid.appendChild(renderPatch(patch, game, refreshAll)));
  container.appendChild(grid);
}

function renderPatch(patch, game, refreshAll) {
  const info = getGrowthInfo(patch, Date.now(), game.player);
  const unlocked = isPatchUnlocked(patch, game.player);
  const crop = getPatchCrop(patch);

  const card = document.createElement("article");
  card.className = "patch";
  if (!unlocked) card.classList.add("patch--locked");
  if (patch.status === PATCH_STATUSES.READY && unlocked) card.classList.add("patch--ready");

  const label = document.createElement("p");
  label.className = "patch-title";
  label.textContent = formatPatchLabel(patch);
  card.appendChild(label);

  const state = document.createElement("p");
  state.className = "patch-state";
  if (!unlocked) {
    state.textContent = `Locked until Lv ${patch.requiredLevel}`;
  } else if (patch.status === PATCH_STATUSES.EMPTY) {
    state.textContent = "Ready to plant";
  } else if (patch.status === PATCH_STATUSES.GROWING) {
    state.textContent = `Growing (${patch.growthStage}/${patch.stages}) • ${formatMinutes(info.minutesRemaining)}`;
  } else if (!patch.checkedAt) {
    state.textContent = "Ready for check";
  } else {
    state.textContent = `Harvesting (${patch.harvestsRemaining} left)`;
  }
  card.appendChild(state);

  if (unlocked && patch.status !== PATCH_STATUSES.EMPTY) {
    const progress = document.createElement("div");
    progress.className = "patch-progress";
    const fill = document.createElement("span");
    fill.style.width = `${Math.round(info.progress * 100)}%`;
    progress.appendChild(fill);
    card.appendChild(progress);

    const meta = document.createElement("p");
    meta.className = "patch-meta";
    meta.textContent = `Stage ${patch.growthStage}/${patch.stages} • ${formatMinutes(info.minutesRemaining)}`;
    card.appendChild(meta);
  }

  if (!unlocked) return card;

  if (patch.status === PATCH_STATUSES.EMPTY) {
    const crops = getPlantableCropsForPatch(patch.type);
    const select = document.createElement("select");
    select.className = "patch-select";
    select.innerHTML = '<option value="">Select crop...</option>';
    crops.forEach(c => {
      const opt = document.createElement("option");
      const requiredLevel = getCropLevelRequirement(c.id);
      const cropUnlocked = canPlantCrop(patch, c.id, game.player);
      opt.value = c.id;
      opt.textContent = cropUnlocked ? c.label : `${c.label} (Lv ${requiredLevel})`;
      opt.disabled = !cropUnlocked;
      select.appendChild(opt);
    });
    card.appendChild(select);

    const plantBtn = document.createElement("button");
    plantBtn.textContent = "Plant";
    plantBtn.onclick = async () => {
      if (!select.value) return;
      if (!canPlantCrop(patch, select.value, game.player)) {
        showNotice(`Level ${getCropLevelRequirement(select.value)} required for ${getCropLabel(select.value)}.`);
        return;
      }

      const result = plantPatch(patch, select.value, Date.now());
      if (!result.ok) {
        showNotice("That crop cannot be planted in this patch.");
        return;
      }

      await persistGame(game);
      if (refreshAll) refreshAll();
    };
    card.appendChild(plantBtn);
    return card;
  }

  const actions = document.createElement("div");
  actions.className = "patch-actions";

  if (patch.status === PATCH_STATUSES.GROWING) {
    const growBtn = document.createElement("button");
    growBtn.textContent = "Growing";
    growBtn.disabled = true;
    actions.appendChild(growBtn);
  } else if (patch.status === PATCH_STATUSES.READY && !patch.checkedAt) {
    const checkBtn = document.createElement("button");
    checkBtn.textContent = "Check Health";
    checkBtn.onclick = async () => {
      const result = checkPatchHealth(patch, game);
      await persistGame(game);
      if (refreshAll) refreshAll();
      if (result) showNotice(formatHarvestMessage(result));
    };
    actions.appendChild(checkBtn);
  } else {
    const harvestBtn = document.createElement("button");
    harvestBtn.textContent = "Harvest";
    harvestBtn.onclick = async () => {
      const result = harvestPatchWithYield(patch, game);
      await persistGame(game);
      if (refreshAll) refreshAll();
      if (result) showNotice(formatHarvestMessage(result));
    };
    actions.appendChild(harvestBtn);
  }

  card.appendChild(actions);
  return card;
}

export function renderQuests(game, refreshAll = null) {
  const container = document.getElementById("quests");
  if (!container) return;
  container.innerHTML = "<h2>Contracts</h2>";

  const list = document.createElement("div");
  list.className = "quest-list";

  CONTRACT_DEFINITIONS.forEach(contract => {
    const state = getContractState(game, contract.id);
    if (!state) return;

    const row = document.createElement("article");
    row.className = "quest-card";
    if (state.completed) row.classList.add("quest-card--done");

    const title = document.createElement("p");
    title.className = "quest-title";
    title.textContent = state.label;
    row.appendChild(title);

    const desc = document.createElement("p");
    desc.className = "quest-desc";
    desc.textContent = state.description;
    row.appendChild(desc);

    const req = document.createElement("p");
    req.className = "quest-req";
    req.textContent = state.progress.map(entry => `${formatItemLabel(entry.itemKey)} ${entry.owned}/${entry.quantity}`).join(" • ");
    row.appendChild(req);

    const reward = document.createElement("p");
    reward.className = "quest-reward";
    reward.textContent = `Reward: ${state.rewards.coins}g`;
    row.appendChild(reward);

    const action = document.createElement("button");
    if (state.completed) {
      action.textContent = "Completed";
      action.disabled = true;
    } else if (!state.ready) {
      action.textContent = "Missing Items";
      action.disabled = true;
    } else {
      action.textContent = "Complete Contract";
      action.onclick = async () => {
        const result = completeContract(game, contract.id);
        if (!result.ok) return;
        await persistGame(game);
        if (refreshAll) refreshAll();
        showNotice(`${state.label} completed for ${state.rewards.coins}g.`);
      };
    }
    row.appendChild(action);
    list.appendChild(row);
  });

  container.appendChild(list);
}

export function renderStore(game, refreshAll = null) {
  const container = document.getElementById("store");
  if (!container) return;
  container.innerHTML = "<h2>Store</h2>";

  const list = document.createElement("div");
  list.className = "store-list";

  STORE_UPGRADES.forEach(upgrade => {
    const state = getUpgradeState(game, upgrade.id);
    if (!state) return;

    const row = document.createElement("article");
    row.className = "store-card";
    if (state.purchased) row.classList.add("store-card--done");

    const title = document.createElement("p");
    title.className = "store-title";
    title.textContent = state.label;
    row.appendChild(title);

    const desc = document.createElement("p");
    desc.className = "store-desc";
    desc.textContent = state.description;
    row.appendChild(desc);

    const cost = document.createElement("p");
    cost.className = "store-cost";
    cost.textContent = `Cost: ${state.cost}g`;
    row.appendChild(cost);

    const action = document.createElement("button");
    if (state.purchased) {
      action.textContent = "Purchased";
      action.disabled = true;
    } else if (!state.affordable) {
      action.textContent = "Not Enough Coins";
      action.disabled = true;
    } else {
      action.textContent = "Buy";
      action.onclick = async () => {
        const result = buyUpgrade(game, upgrade.id);
        if (!result.ok) return;
        await persistGame(game);
        if (refreshAll) refreshAll();
      };
    }

    row.appendChild(action);
    list.appendChild(row);
  });

  STORE_ITEM_OFFERS.forEach(offer => {
    const state = getStoreItemState(game, offer.itemKey);
    if (!state) return;

    const row = document.createElement("article");
    row.className = "store-card";

    const title = document.createElement("p");
    title.className = "store-title";
    title.textContent = `${getItemIcon(offer.itemKey)} ${offer.label}`;
    row.appendChild(title);

    const desc = document.createElement("p");
    desc.className = "store-desc";
    desc.textContent = "Farming support supply.";
    row.appendChild(desc);

    const cost = document.createElement("p");
    cost.className = "store-cost";
    cost.textContent = `Cost: ${offer.cost}g`;
    row.appendChild(cost);

    const action = document.createElement("button");
    action.textContent = state.affordable ? "Buy 1" : "Not Enough Coins";
    action.disabled = !state.affordable;
    action.onclick = async () => {
      const result = buyStoreItem(game, offer.itemKey, 1);
      if (!result.ok) return;
      await persistGame(game);
      if (refreshAll) refreshAll();
      showNotice(`Bought ${offer.label}.`);
    };

    row.appendChild(action);
    list.appendChild(row);
  });

  container.appendChild(list);
}

export function initSprites() {
  // Sprite overlays were removed in the farming-first UI overhaul.
}
