# Cozy Farm v1 Feature Cut (Farming-First)

## Goal
Ship a fun farming game loop that is clearly not a map exploration game and avoids Melvor-like multi-skill sprawl.

## Identity Checklist (Pass/Fail)
1. Farming actions are the main source of progression and rewards.
2. Short-cycle decisions exist: what to plant, what to check, what to harvest, what to sell.
3. Contracts are fulfilled with farm outputs, not side-skill grinds.
4. Store upgrades improve farm playstyles (yield, speed, XP, drop chance), not unrelated systems.
5. Core UI can be understood and used without any world map.

## Must-Have (v1)
1. Farm panel with all patches in a readable card grid.
2. Existing XP curve and level progression retained.
3. Contract panel with one-time item delivery goals and coin rewards.
4. Store panel with coin-purchased farm boosts.
5. Inventory panel with stack-level sell and sell-all.
6. Event log panel showing harvest/check/contract/store/sell events.
7. Responsive layout for desktop and mobile.

## Nice-to-Have (Post-v1)
1. Rotating daily/weekly contracts.
2. Visual crop quality tiers affecting contract payouts.
3. Plot specialization upgrades (herb-focused, orchard-focused, wood-focused).
4. Batch actions (plant all empty herb plots, check all ready plots).

## Explicitly Cut (v1)
1. World map as primary interaction surface.
2. Travel mechanics and region routing.
3. Parallel non-farming skill training.
4. Complex quest chains with external mechanics.

## UI Structure
1. Top bar: game name, short direction text, current coins.
2. HUD: farming level, XP bar, XP to next level, active boost summary.
3. Main grid:
   - Farm (largest panel): patch cards, state/progress/action.
   - Contracts: requirement progress + claim button.
   - Store: boost cards + buy button.
   - Inventory: item stacks with individual sell and sell-all.
   - Event Log: recent outcomes and system actions.
4. Bottom action row: reset progress button.

## Contract Structure (Current)
1. Contract has id, label, description, item requirements, coin reward.
2. Contract is one-time completable in v1.
3. Completion consumes required inventory and grants coins.
4. Completed contracts are retained as completed (no reroll).

## Store Structure (Current)
1. Upgrade has id, label, description, coin cost, one-time apply effect.
2. Upgrade effects are farming-only:
   - harvest yield multiplier
   - growth time multiplier
   - farming XP multiplier
   - moss drop chance
3. Purchased upgrades cannot be rebought.

## Success Criteria
1. New player can understand the full loop in under 2 minutes.
2. Player can earn coins from farming outputs and spend coins on meaningful farming boosts.
3. No action requires map interaction to progress core loop.
