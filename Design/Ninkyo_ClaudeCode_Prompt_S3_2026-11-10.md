# Ninkyō — Claude Code prompt for milestone S3 (fight screens)
*Nov 10, 2026 · new Claude Code session in the `ninkyo-game` folder · only after S2 is committed and its balance passed*

Paste this, read the plan, reply OK:

```text
Read CLAUDE.md and docs/build-plan.md. We're on milestone S3: the fight screens (GDD v3.0 §23 "v3.0 additions", §11, §13). Placeholder style like Stage 1. The UI only calls engine functions (orderFight, cancelOrder, winChance/defense, valid-target checks); no fight numbers in the UI. Show me your plan (screens and components, what I'll see) before changing anything.

1. Rival panel (always visible): gang members working / total and FREE, Net Worth; highlight free gang members when they jumped since last month ("+5 this month"). Never show rival cash.
2. Block panel on a rival block: "Raid…" for valid targets; otherwise a short reason ("Closed until month 9", "Not open yet", "HQ can't be raided", "No fights before month 3", "Already ordered a fight this month").
3. Fight panel: target and what's on it; Defense = staff/guards + 1.5 × their free gang members (shown as a sum); fighter slider (your free gang members, plus "hire N more · ¥400 each"); WIN CHANCE NOW: X% big and coloured (green ≥ 60, amber 40–59, red < 40); cost line: "¥200 × N · Suspicion +30 (your 2nd fight) · Trust −4" (+ "−10 Village", "−2 next to a Village" when they apply); if you win: "loot ~¥X (this month's takings), closed 2 months (until month N+3)"; expected losses on both sides; note "Secret until Street Life · they may still hire". Confirm → the order shows in the Plan area with Cancel (full refund).
4. Street Life: fights first: a short (~1.5 s) moment on the target block (flash/shake, crossed-swords icon), then a banner "Raid on D2: WON · loot ¥6,100 · Bar closed until month 9 · you lost 1, they lost 3" (or LOST / CANCELLED: target gone, refunded). Skip still works.
5. Month Report: a Fight card for both families (who hit what, result, loot, lost on each side, closures) and the why-lines on the Suspicion and Trust cards ("+30 raid", "−4 raid").
6. Map tiles: "Closed · until month N" badge; "Ready · needs N" after lost staff; an unguarded Village/Shops tile marked, with a "Guard" button in its Block panel.
7. Gang tab: "Lost in fights: N"; hint "1 free gang member = +1.5 Defense on every block". Police tab: "Your fights this game: N · next fight +X Suspicion". Street Report: the rival's moves never mention its fight order.
8. Replace the disabled "Fight · S3" tab with a Fight tab listing this game's fights (both families).
9. Update docs/screens.md. Add to the playtest sheet the GDD §19 questions 11–15.
10. Finish: npm test + npm run build pass; play one full game in the browser yourself with at least one fight each way and tell me the seed so I can repeat it; update docs/Stage2_DoD_report.md and docs/build-plan.md (S3 result). Commit: "S3: fight screens". Tell me in plain words how to order a raid and what I'll see.
```

**When it's done (check in the browser):**
- Click a rival venue → Raid… → move the slider and watch "Win chance now" change.
- End month → the fight moment and banner → the Month Report Fight card.
- Next month the raided block shows "Closed · until month N".
- Then playtest with 3 people (Stage 2 Definition of Done › Playtest).
