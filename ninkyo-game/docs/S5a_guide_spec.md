# Ninkyō — S5a spec: Guided first game + clarity pass
*Nov 20, 2026 · Step 1 of the post-S4 plan · from 3 first-timer testers + designer notes (`Ninkyo_Playtest_Notes_S4_Tester_2026-11-20.md`) · **screens only: no rule or number changes***

## 0. The problem in one line
All 3 first-timers lost their first game (rival tier 1, the easiest) because they **didn't know how to play**: nobody read *How to play*, some clicked randomly, some only attacked, and Recruit and Suspicion were found too late. **Fix: teach by doing, in the first months of the first game, with as few words as possible.**

## 1. Design rules for every screen (apply in S5a)
1. **One line, one idea.** A hint is at most ~12 words. Longer explanations move into a "?" tooltip.
2. **Show, don't tell.** Numbers + icons + colour first; words only for what a number can't say.
3. **Every confirm shows its result** before you press it (§4).
4. **Colour always comes with an icon or text** (colour-blind safe). Never colour alone.
5. **Economy first, fights later.** New players should own an open business before the game talks about attacking.

## 2. Guided first game ("the Guide")

### 2.1 When it runs
- **On by default** while the player has **never finished a game** (stored next to the rival rank in local storage).
- Title screen: under New game, a checkbox **"Guide me (recommended for your first game)"**, ticked by default for a new player and unticked after the first finished game. A player can tick it again any time.
- **Skip guide** link on every guide bubble ("Skip guide" → guide off for this game; one-time tips in §2.4 stay on).
- The guided game is a **normal game**: same rules, same random town, normal coin flip, rival tier 1, counts for the rank. *(Option for later, needs data: a gentler tutorial rival. Not in S5a.)*

### 2.2 How it looks
- A small **guide bubble** in the lower-left of the map (never over the top map row or the End month button): a portrait placeholder, **one line** of text, and a progress dot row ("Step 3 of 9").
- A **pulsing outline + arrow** on the exact thing to click (a map tile, a tab, a button).
- Everything else stays clickable. The guide **never blocks** the player; a step is done when the **game state** shows it is done (e.g. "you own an open business"), not when you press Next. If the player does something else, the bubble just waits. If the step can't be done any more (e.g. the target block got bought), the guide picks a new target.
- Small "story" voice: the bubble speaks as **the Old Boss** handing you the family (placeholder name and portrait; Tata edits the lines; full story intro is Stage 3).
- Text lives in **one editable file** (`src/ui/text/guide.ts`) so Tata can rewrite every line without touching code.

### 2.3 The steps (months 1–4)
*Lines are drafts. "→" = what the arrow points at. "Done when" = the state check.*

| # | Month | Bubble line (draft) | → | Done when |
|---|---|---|---|---|
| 1 | 1, Street Report | "Payday just came in. This is your cash for the month." | Cash in the top bar, then **Start planning** | Planning starts |
| 2 | 1 | "Money comes from businesses. Pick this space by the station." | A free **bonus Empty space** (or any free Empty space) | That block's panel is open |
| 3 | 1 | "A bar is a good start. Buy the space and build it." | The **Bar** row + confirm button | You own a business under construction (any type is fine) |
| 4 | 1 | "Gang members run your businesses. Recruit 1 extra as a guard." | **+ Recruit** (top bar, §3.3) | You have ≥ 1 free gang member |
| 5 | 1 | "That's the month. End it and watch the street." | **End month** | Month 2 starts |
| 6 | 2, Street Report | "Your bar is ready. Staff it to open it." | The **Staff** button on "Ready to open" | The business is open |
| 7 | 2 | "Low fees make the town trust you. Trust raises all income." | **Fees** tab → **Low** | Fee level chosen (any level counts, the point is finding it) |
| 8 | 3 | "Your bar draws the police. At 100 they raid you." | **Suspicion** meter | Shown for one month, then done (no action needed) |
| 9 | 3 | "From now on, families can attack. Each free gang member makes you stronger: +1.5 Defense." | **Free** count in the top bar | Shown; done at the end of month 3 |
| 10 | 4 | "Bigger businesses are open now. Bigger profit, more police." | The **Entertainment venue** row in a build panel | Shown; the guide ends: "The district is yours. Beat the rival's Net Worth by month 18." |

- Steps 8–10 don't force a move; they appear once and fade after the month.
- Steps 2–3 must work whether the player **moves first or second** (if second, the rival may already have taken spaces; the arrow picks a free one after the rival's turn).
- If the player already did a step's action earlier (e.g. recruited in step 2), that step is skipped automatically.

### 2.4 One-time tips (the rest of the game, every game until seen)
Short bubbles that appear **once per player** (stored "seen" flags), **at most one per month**, triggered by state. Same bubble style, with **Got it**.

| Trigger | Tip (draft) |
|---|---|
| Suspicion will reach 80+ next month | "The police are close. Bribe (Police tab) or build a restaurant." |
| First Slow month | "Slow month: risky businesses earn less. Maybe wait to spend." |
| First Busy month | "Busy month: everyone earns more. Attack loot is bigger too." |
| A business is ready and not staffed at End month | "Your bar is ready but closed. Staff it first." (on End month) |
| You have 0 free gang members from month 3 | "No free gang members: you're an easy target." |
| Rival free gang members jump | "The rival is arming. Keep some free men at home." |
| You are attacked for the first time | "They closed your bar for 2 months. Free men at home make you harder to hit." |
| Cash below the next month's salaries | "Careful: next payday may not cover salaries." |
| Empty spaces ≤ 3 left | "Land is almost gone. Village and Shops blocks also help (see their ?)." |
| Month 13 | "The town is full. Now: convert, staff, set fees, bribe, attack." |
| First time Trust < 30 | "The town is turning on you. At 0 Trust you lose." |

### 2.5 How to play
- Keep the existing text, but put it under **"Rules in full"**. Add a 5-line **"The short version"** at the top:
  1. Buy Empty spaces and build businesses on them.
  2. Staff each business when it's ready, or it earns nothing.
  3. Low fees → Trust → more income. Risky businesses → Suspicion → police raids.
  4. Keep a few free gang members: they defend you.
  5. Richest family (Net Worth) after 18 months wins.

## 3. Clarity pass

### 3.1 Colour code (placeholder palette, Stage 3 replaces the art but keeps the meaning)
| Meaning | Colour | Used on |
|---|---|---|
| **You** | Indigo `#2B4FA8` | Your tiles' border/badge, your bars in charts, "You" text |
| **Rival** | Vermilion `#C2410C` | Rival tiles, rival box, rival action highlights |
| **Money in** | Green `#1E7F4F` | Income, loot, "+¥", sale prices |
| **Money out** | Red `#B3261E` | Costs, salaries, "−¥", bankrupt warnings |
| **Trust** | Gold `#B7791F` | Trust meter, Trust changes, fee buttons |
| **Suspicion / police** | Purple `#6B3FA0` | Suspicion meter, police raid, bribe button |
| **Fight** | Dark red `#8B1A1A` + ⚔ | Attack buttons, fight panel, fight banners |
| **Info** | Grey `#5E5E5A` | "?" tips, scenery blocks, notes |
| **Guide** | Teal `#0F766E` | Guide bubble, pulse outline, arrow |
- Selection highlight moves from blue to a **thick dark outline** so it no longer looks like "you".
- Buttons take the colour of what they do: economy actions (buy, build, staff, convert, recruit) **indigo**, attack **dark red ⚔**, bribe **purple**, sell **green** (money in).
- Suspicion today uses red (`#B3261E`); it changes to purple so "red" only ever means money out or danger to your cash.

### 3.2 Fewer words (word budget)
- Claude Code first **counts the words** on each screen (Title, Street Report, Main screen with each tab, Block panel, Fight panel, Month Report, End screen) and reports them; target **−40% overall**, without dropping any number.
- Rules of thumb:
  - **Street Report:** one banner ("▲ Busy · risky businesses earn more"); the five multiplier cards go behind a small "details" toggle.
  - **Build rows:** show 3 facts (cost · ¥/month · needs N gang members) + a small Suspicion icon; opening time, payback and the rest go in the row's hover.
  - **Notes and explanations** become "?" tooltips.
  - **Fight panel:** keep win chance, fighters, cost and result lines; move "Counted when the fight happens…" and "Secret until Street Life…" into a "?".
- Words to keep exactly as they are: the word list in CLAUDE.md.

### 3.3 Find Recruit and Suspicion
- **+ Recruit** button next to the gang member count in the top bar (opens the recruit stepper as a small popover; the Gang tab keeps its own).
- The Suspicion and Trust meters **pulse once** when they change at the start of a month, showing the change ("+3").

### 3.4 Result preview on every confirm
- Every confirm button and popover shows the result **before** you press it:
  - **Cash:** "¥12,000 → ¥8,500" (the change in red/green).
  - Plus whatever else changes: **Suspicion per month** ("+3/mo"), **Trust**, **free gang members** ("3 → 1 free"), **income per month** ("+¥1,600/mo when open").
- While a confirm is selected (hover or picked row), the **top bar** shows the same "→" preview next to Cash, free gang members and the meters.
- Applies to: buy, build, buy + build, staff, staff all, convert, sell, recruit, dismiss, fee change, bribe, guard, attack order, cancel attack.
- The numbers come from **one engine helper** (`previewAction(state, action)`: run the action on a copy and return the differences), so the UI never computes rules.

### 3.5 See what the rival does
- **Rival turn replay:** each rival action plays as a short step (~0.6 s, skippable, with "Skip"): its tile flashes vermilion with a chip ("Rival bought D4 · ¥2,100", "Rival built a Bar on D4", "Rival recruited 3", "Rival set fees to High", "Rival bribed the police"). When the rival moves first, the replay runs before the Street Report. When it moves second, it runs after End month, before Street Life.
- Blocks the rival changed this month keep a small **vermilion "NEW" dot** until the end of your planning.
- **Street Report "Rival" card:** each line has a clickable block id (selects the tile).
- *(The misleading "⚠ Rival hired 10 free men" warning is fixed in S5b with the rival changes, Step 3 of the plan.)*

### 3.6 Grey blocks (Factory, Port, Offices)
- Sub-line "Scenery" becomes **"Customers: Workers"** / **"Sailors"** / **"Salarymen"**.
- "?" tip: "Customers walk from here to businesses. More income = more customers." (Honest: today they don't change income. A real gameplay function is being explored in Step 4.)
- During planning, a few faint customer dots trickle out of the grey blocks so they read as "where people come from".

### 3.7 Not in S5a (other steps)
Rule changes of any kind · rival habits (S5b) · stall role, Port/Office functions (Step 4) · Takeover, hidden free gang members, late-game opportunities (Step 5) · the story intro with art (Stage 3).

## 4. How we know it worked (re-playtest with 2–3 new first-timers)
| Check | Target |
|---|---|
| Finish the guided months without asking for help | All |
| Own an **open** business by month 2 | All |
| After the game, can say what Recruit, Staff, Suspicion and Trust do | All |
| Bankrupt or Trust-0 losses | None |
| Time for the first game | ≤ 40 min |
| Win the first game | **Not a target** (nice if it happens). Watch the rank over 2–3 games |

## 5. Open questions for Tata
1. **The Old Boss:** OK as the guide's voice (placeholder name)? Or a different character, e.g. your sworn brother or the old family's adviser?
2. **Guided game and the rank:** count it normally (a loss at tier 1 changes nothing, since tier 1 is the bottom), or not count it at all?
3. **Colours:** OK with indigo = you, vermilion = rival? (Vermilion fits the Showa/Japanese mood; Stage 3 can refine.)
