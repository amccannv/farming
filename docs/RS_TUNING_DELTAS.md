# RS Tuning Deltas

Last updated: 2026-02-17

This file records intentional differences between RS reference values and Cozy Farm gameplay values.

## Required Deltas

| Area | RS Reference | Cozy Farm Value | Reason | Impact |
| --- | --- | --- | --- | --- |
| Patch count | Many world patches | Single patch per family (+legacy herb/fruit slots retained) | Keep UI compact and implementation shippable | Lower route complexity, faster loops |
| Growth duration | Real-time long cycles | Compressed long cycles (hours-scale max) | Keep browser-session pacing practical | More frequent decision points |
| Protection payment types | Large variety | Simplified stable item keys | Reduce inventory clutter | Easier comprehension |

## Experimental Deltas

| Area | RS Reference | Cozy Farm Value | Reason | Impact |
| --- | --- | --- | --- | --- |
| Note harvest | Bank-noting via NPC | Global toggle service | QoL fit for dashboard mode | Faster economy loop |
