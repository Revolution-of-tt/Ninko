# Ninkyō — Claude Code prompt for milestone S5a (guided first game + clarity pass)
*Nov 20, 2026 · new Claude Code session in the `ninkyo-game` folder · files in `designer-inbox/S5a/` (read its README first) · screens only: no rule or number changes*

Paste this, read the plan, reply OK:

```text
Read CLAUDE.md, docs/screens.md and designer-inbox/S5a/README.md, then designer-inbox/S5a/S5a_guide_and_clarity_spec.md (the spec for this milestone). We're on milestone S5a: a guided first game and a clarity pass, from 3 first-timer playtests (all lost their first game because they didn't know how to play; nobody read How to play). This milestone changes SCREENS ONLY: no game rule, no rival habit and no number in data/ changes. Show me your plan before changing anything, split into the steps below, and wait for my OK.

0. Copy the spec to docs/S5a_guide_spec.md. Count the words on every screen (Title, Street Report, Main screen + each tab, Block panel, Fight panel, Month Report, End screen) and show me the table before you cut anything (spec §3.2, target −40% overall, no number dropped).

Engine (pure, tested):
1. previewAction(state, action): runs the action on a copy and returns what changes (cash, free gang members, Suspicion per month, Trust, income per month, plus the error if the action is refused). Tests for buy, build, buy+build, staff, staff all, convert, sell, recruit, dismiss, fees, bribe, guard, attack order, cancel. It must not change the real state.

Screens:
2. Colour code (spec §3.1): one place for the colours (CSS variables), used everywhere; Suspicion moves from red to purple; selection becomes a thick dark outline; colour never alone (always icon or text).
3. Result preview (spec §3.4): every confirm shows "¥12,000 → ¥8,500" and the other changes from previewAction; the top bar shows the same preview while a confirm is selected.
4. Fewer words (spec §3.2) and "+ Recruit" in the top bar, meters pulse on change (spec §3.3).
5. Rival turn replay + "NEW" dots + clickable rival lines (spec §3.5). Skippable. Don't change the rival's "hired N free men" chip (that is S5b).
6. Grey blocks: "Customers: Workers/Sailors/Salarymen", "?" tip, faint dots during planning (spec §3.6). No income effect.
7. Guided first game (spec §2.1–2.3): guide bubble + pulse + arrow, steps done by game-state checks (not a Next button), never blocking, Skip guide, Title checkbox, "has finished a game" flag in local storage next to the rank. All lines in src/ui/text/guide.ts (one editable file, like howToPlay.ts). Works whether the player moves first or second, and re-targets if a pointed block is taken. Test the step checks as plain functions.
8. One-time tips (spec §2.4): "seen" flags in local storage, at most one per month, same bubble with Got it.
9. How to play: "The short version" (5 lines, spec §2.5) on top, the current text under "Rules in full".

Done when: npm test and npm run build green; npm run balance gives exactly the same numbers as before S5a (nothing in the rules changed: report it); I can play a guided first game from the Title with ?seed=1 both as first and second mover (try ?seed=1 and ?seed=2); docs/screens.md gets an "S5a changes" section; docs/S5a_report.md lists what changed, the word counts before/after, and anything in the spec you couldn't do or think won't work. Don't change anything in data/. Commit: "S5a: guided first game, clarity pass".
```
