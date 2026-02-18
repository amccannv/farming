# RS Mechanics Reference

Last updated: 2026-02-17

This document captures RuneScape farming reference data used for this project's RS-inspired cut.
Values are intentionally summarized for implementation use.

## Patch Families

| Family | Included in build | Notes |
| --- | --- | --- |
| Allotment | Yes | Core food crop loop |
| Flower | Yes | Includes allotment protection synergy |
| Herb | Yes | Fast/medium crop loop |
| Tree | Yes | Long growth + protection economy |
| Fruit tree | Yes | Long growth + high rewards |

Sources:
- https://oldschool.runescape.wiki/w/Farming

last_verified: 2026-02-17

## Level Unlock Table (Project Target)

| Crop | Family | Level |
| --- | --- | --- |
| Potato | allotment | 1 |
| Onion | allotment | 5 |
| Cabbage | allotment | 8 |
| Marigold | flower | 3 |
| Rosemary | flower | 11 |
| Nasturtium | flower | 24 |
| Guam | herb | 1 |
| Tarromin | herb | 11 |
| Ranarr | herb | 32 |
| Oak | tree | 15 |
| Willow | tree | 30 |
| Maple | tree | 45 |
| Plum | fruit_tree | 27 |
| Apple | fruit_tree | 39 |
| Banana | fruit_tree | 33 |

Sources:
- https://oldschool.runescape.wiki/w/Allotment_patch
- https://oldschool.runescape.wiki/w/Flower_patch
- https://oldschool.runescape.wiki/w/Herb_patch
- https://oldschool.runescape.wiki/w/Tree_patch
- https://oldschool.runescape.wiki/w/Fruit_tree_patch

last_verified: 2026-02-17

## Flower -> Allotment Protection Combos

| Flower | Protects |
| --- | --- |
| Marigold | Potato, Onion |
| Rosemary | Cabbage |
| Nasturtium | Tomato-like family in RS; project maps this to Onion/Cabbage mixed protection bonus |

Notes:
- Exact RS mapping differs by crop roster; project applies a simplified but explicit mapping.

Sources:
- https://oldschool.runescape.wiki/w/Flower_patch
- https://oldschool.runescape.wiki/w/Companion_planting

last_verified: 2026-02-17

## Gardener Protection Payments

| Crop | Payment |
| --- | --- |
| Cabbage | 2 marigold |
| Ranarr | 1 plant cure + 2 compost |
| Oak | 5 cabbage |
| Willow | 6 cabbage |
| Maple | 8 cabbage |
| Plum | 4 marigold |
| Apple | 6 marigold |
| Banana | 2 nasturtium |

Notes:
- Project uses simplified item stacks for payment consistency.

Sources:
- https://oldschool.runescape.wiki/w/Gardener

last_verified: 2026-02-17

## Open Questions

1. Exact RS disease roll cadence per stage can vary by patch/crop; project uses per-stage transition checks.
2. Exact RS yield formula is complex and compost-dependent; project uses tier-based modifiers.
