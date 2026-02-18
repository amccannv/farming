const ITEM_METADATA = {
  herb_guam: { label: "Grimy Guam", icon: "🌿", rarity: "common", sellValue: 3 },
  herb_marrentill: { label: "Grimy Marrentill", icon: "🌿", rarity: "common", sellValue: 4 },
  herb_tarromin: { label: "Grimy Tarromin", icon: "🌿", rarity: "common", sellValue: 6 },
  herb_harralander: { label: "Grimy Harralander", icon: "🌿", rarity: "common", sellValue: 7 },
  herb_ranarr: { label: "Grimy Ranarr", icon: "🧪", rarity: "uncommon", sellValue: 12 },
  herb_toadflax: { label: "Grimy Toadflax", icon: "🌿", rarity: "uncommon", sellValue: 10 },
  herb_irit: { label: "Grimy Irit", icon: "🌿", rarity: "uncommon", sellValue: 12 },
  herb_avantoe: { label: "Grimy Avantoe", icon: "🌿", rarity: "uncommon", sellValue: 14 },
  herb_kwuarm: { label: "Grimy Kwuarm", icon: "🌿", rarity: "uncommon", sellValue: 16 },
  herb_snapdragon: { label: "Grimy Snapdragon", icon: "🌿", rarity: "rare", sellValue: 20 },
  herb_huasca: { label: "Grimy Huasca", icon: "🌿", rarity: "rare", sellValue: 22 },
  herb_cadantine: { label: "Grimy Cadantine", icon: "🌿", rarity: "rare", sellValue: 24 },
  herb_lantadyme: { label: "Grimy Lantadyme", icon: "🌿", rarity: "rare", sellValue: 26 },
  herb_dwarf_weed: { label: "Grimy Dwarf Weed", icon: "🌿", rarity: "epic", sellValue: 28 },
  herb_torstol: { label: "Grimy Torstol", icon: "🌿", rarity: "epic", sellValue: 32 },
  herb_leaf: { label: "Herb Leaf", icon: "🌿", rarity: "common", sellValue: 3 },
  herb_essence: { label: "Ranarr Essence", icon: "🧪", rarity: "uncommon", sellValue: 12 },

  allotment_potato: { label: "Potato", icon: "🥔", rarity: "common", sellValue: 4 },
  allotment_onion: { label: "Onion", icon: "🧅", rarity: "common", sellValue: 5 },
  allotment_cabbage: { label: "Cabbage", icon: "🥬", rarity: "common", sellValue: 6 },
  allotment_tomato: { label: "Tomato", icon: "🍅", rarity: "common", sellValue: 7 },
  allotment_sweetcorn: { label: "Sweetcorn", icon: "🌽", rarity: "common", sellValue: 8 },
  allotment_strawberry: { label: "Strawberry", icon: "🍓", rarity: "uncommon", sellValue: 9 },
  allotment_watermelon: { label: "Watermelon", icon: "🍉", rarity: "uncommon", sellValue: 12 },
  allotment_snape_grass: { label: "Snape Grass", icon: "🌾", rarity: "rare", sellValue: 14 },

  flower_marigold: { label: "Marigold", icon: "🌼", rarity: "uncommon", sellValue: 9 },
  flower_rosemary: { label: "Rosemary", icon: "🌿", rarity: "uncommon", sellValue: 11 },
  flower_nasturtium: { label: "Nasturtium", icon: "🌸", rarity: "uncommon", sellValue: 12 },
  flower_woad: { label: "Woad Leaf", icon: "🍃", rarity: "common", sellValue: 8 },
  flower_limpwurt_root: { label: "Limpwurt Root", icon: "🪴", rarity: "uncommon", sellValue: 10 },
  flower_white_lily: { label: "White Lily", icon: "🤍", rarity: "rare", sellValue: 18 },

  wood_oak_log: { label: "Oak Log", icon: "🪵", rarity: "common", sellValue: 5 },
  wood_willow_log: { label: "Willow Log", icon: "🪵", rarity: "uncommon", sellValue: 9 },
  wood_maple_log: { label: "Maple Log", icon: "🪵", rarity: "uncommon", sellValue: 12 },
  wood_yew_log: { label: "Yew Log", icon: "🪵", rarity: "rare", sellValue: 18 },
  wood_magic_log: { label: "Magic Log", icon: "🪵", rarity: "epic", sellValue: 25 },
  wood_log: { label: "Oak Log", icon: "🪵", rarity: "common", sellValue: 5 },
  willow_log: { label: "Willow Log", icon: "🪵", rarity: "uncommon", sellValue: 9 },
  hardwood_root: { label: "Maple Root", icon: "🪵", rarity: "rare", sellValue: 22 },
  tree_moss: { label: "Tree Moss", icon: "🍃", rarity: "uncommon", sellValue: 24 },

  fruit_apple: { label: "Apple", icon: "🍎", rarity: "common", sellValue: 9 },
  fruit_banana: { label: "Banana", icon: "🍌", rarity: "common", sellValue: 8 },
  fruit_orange: { label: "Orange", icon: "🍊", rarity: "common", sellValue: 10 },
  fruit_curry_leaf: { label: "Curry Leaf", icon: "🍃", rarity: "uncommon", sellValue: 12 },
  fruit_pineapple: { label: "Pineapple", icon: "🍍", rarity: "uncommon", sellValue: 14 },
  fruit_papaya: { label: "Papaya", icon: "🥭", rarity: "rare", sellValue: 18 },
  fruit_coconut: { label: "Coconut", icon: "🥥", rarity: "rare", sellValue: 20 },
  fruit_dragonfruit: { label: "Dragonfruit", icon: "🐉", rarity: "epic", sellValue: 32 },
  fruit_plum: { label: "Plum", icon: "🟣", rarity: "common", sellValue: 7 },

  jute_fibre: { label: "Jute Fibre", icon: "🧵", rarity: "common", sellValue: 5 },
  jangerberries: { label: "Jangerberries", icon: "🫐", rarity: "uncommon", sellValue: 9 },
  cactus_spine: { label: "Cactus Spine", icon: "🌵", rarity: "uncommon", sellValue: 12 },

  compost: { label: "Compost", icon: "🟫", rarity: "common", sellValue: 4 },
  supercompost: { label: "Supercompost", icon: "🟤", rarity: "uncommon", sellValue: 12 },
  ultracompost: { label: "Ultracompost", icon: "⚫", rarity: "rare", sellValue: 26 },
  plant_cure: { label: "Plant Cure", icon: "🧴", rarity: "uncommon", sellValue: 14 },
  watering_can: { label: "Watering Can", icon: "🚿", rarity: "common", sellValue: 16 }
};

export function getItemMeta(itemKey) {
  if (ITEM_METADATA[itemKey]) return ITEM_METADATA[itemKey];

  if (itemKey.endsWith("_noted")) {
    const base = itemKey.slice(0, -6);
    const baseMeta = getItemMeta(base);
    return {
      ...baseMeta,
      label: `${baseMeta.label} (Noted)`,
      sellValue: Math.max(1, Math.floor(baseMeta.sellValue * 0.95))
    };
  }

  return {
    label: itemKey
      .split("_")
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" "),
    icon: "",
    rarity: "common",
    sellValue: 1
  };
}

export function getItemLabel(itemKey) {
  return getItemMeta(itemKey).label;
}

export function getItemIcon(itemKey) {
  return getItemMeta(itemKey).icon;
}

export function getItemRarity(itemKey) {
  return getItemMeta(itemKey).rarity;
}

export function getItemSellValue(itemKey) {
  return getItemMeta(itemKey).sellValue;
}

export function getRarityLabel(rarity) {
  if (!rarity) return "Common";
  return rarity.charAt(0).toUpperCase() + rarity.slice(1);
}
