# Ninkyō — Stage 1 Screens (from the wireframes)

Laptop, landscape, designed at **1440×900**. Stage 1 uses **placeholder visuals**: grey boxes, simple shapes, real labels, one font (Inter). Final art comes in Stage 3.

The wireframes live on a private design canvas ("Ninkyō Stage 1 Wireframes"). Screenshots can be added to `docs/wireframes/`. This file is the written spec.

## Visual language (placeholder)
- Background `#F4F4F2`, panels white with `#CFCFCB` borders, text `#1F1F1F`, secondary text `#5E5E5A`.
- **Your blocks:** solid 2px dark border + "YOU" badge (filled). **Rival blocks:** 2px dashed border + "RIVAL" badge (outlined). **Free blocks:** thin border, price shown. **Landmarks:** grey fill.
- Danger / Suspicion bar: `#B3261E`. Selection highlight: `#2457C5`.
- Buttons and clickable controls at least 44px tall.

## Flow
Title → **Street Report** (start of month) → **Main screen** (plan; click blocks → **Block panel**) → End month → *Street Life animation* → **Month Report** → next month's Street Report … → after month 12 → **End screen** → Play again → Title.

## 1. Title
- **New game → coin flip:** a short coin-flip moment shows who moves first this game and each side's starting cash ("You go first · you start with ¥11,150" / "The rival goes first · you start with ¥10,000"), then the first Street Report.
- Left: "STAGE 1 PROTOTYPE", big title **NINKYŌ** and **任俠**, one-line pitch ("Run Hanabishi-chō for a year and a half. Grow richer than the rival family without making the townspeople suffer."), buttons **New game** and **How to play**, "12 months · about 25 minutes · single player".
- Right: placeholder grid / key-art box.

## 2. Street Report (modal over the dimmed map)
- Header "Street Report" + "Month N of 18". Payday has already happened (income in, salaries out).
- **Payday warning** (only when payday left cash below ¥0), red, at the top: "Payday left you at ¥-X. Dismiss free gang members, raise fees or sell land before ending the month, or you go bankrupt."
- **THIS MONTH IN TOWN:** big banner, e.g. "▲ Busy", with "Same for every business and both families".
- Five small cards with each business type's multiplier for this month (e.g. Busy: stall ×1.10, restaurant ×1.15, bar ×1.30, entertainment ×1.40, gambling ×1.60).
- Small note: riskier businesses swing more.
- Three cards: **Rival last month** (its actions — or, when the rival moves first, **"Rival this month"** with what it just bought), **Police** ("Suspicion 18" — number only; red with "Police raid at 100!" from `warnAt`), **Townspeople** ("Trust 62 · +4.8% income").
- A line under the cards: **"Land boom: Empty spaces +X% · Village and Shops +Y% since January"** and **who moves first** ("You pick first" / "Rival picks first").
- **Ready to open** (only when a business is waiting for staff): one row per business, "Bar on D2 (needs 2)" with a button "Staff ¥800" ("Staff" when free gang members cover it), and "Staff all · ¥X…" when more than one is waiting (a confirm step shows "Staffs 2 businesses · hires 1 (¥400) · leaves you 0 free", S4a).
- Button **Start planning →**.

## 3. Main screen
**Top bar (72px):** "NINKYŌ 任俠" + "Month N of 18" · YOU: Cash, Net Worth, Trust (bar) "55 (+3/mo)", Suspicion (bar) "14 (−6/mo)" (hover: breakdown; S4a), **Gang members working 9/12 · 3 free** · RIVAL box (dashed): Net Worth, Gang members working 9/11 · 2 free, Cash **hidden**.

**Map (left, fills the space):** 8×5 grid of tiles; the rows share the window height so the whole map fits a 13-inch laptop window (S4a). Tile shows block id (A1…H5), name, and a sub-line:
- Owned: business or zone name + "1 gang member" / "Under construction · opens month N" / "Closed · until month N" (comes first, S4a) / **"Ready · needs N"** (red: waiting for staff). Your own Empty space shows what a sale would pay now ("Sell ¥3,420"); the rival's shows "No guard needed".
- Free: zone name + **current** price (it rises with the land boom); empty spaces show "×1.3 income" and/or "Suspicion ×1.5" tags.
- Landmarks: grey, name, short effect ("×1.3 income nearby", "Suspicion ×1.5 nearby", "Scenery") and a **"?" button** with a hover tooltip on Station, Shrine and Police box.
- Village and Shops tiles also have a **"?"** tip: "Also: −1 Suspicion a month" / "Also: +5% income for all your businesses" (GDD v2.4).
- Below the map: a KEY strip explaining borders, tags and zones.

**Side panel (right, 360px):** tabs **Overview · Gang · Fees · Police · Property · Fight**. The tab content scrolls inside the panel; the payday box and End month stay visible.
- Overview: "Bought this month" list, current fee level, free gang members, Suspicion number, hint "Click any block on the map to buy it or build on it."
- Gang: who works where; note "Hired when a business opens, not while it's being built."; recruit stepper (− n +), "Recruit ¥300 each · Salary ¥100 each per month" (a recruit pays ¥300 + the first salary = ¥400 up front), "You'll have N (X free)" under it, and the stepper goes back to 1 after recruiting (S4a); the current free gang members count only; **Dismiss** for free gang members only ("This month's salary comes back; the recruit cost doesn't").
- Fees: Low / Mid / High buttons for all Village blocks; note with ¥ per block and Trust change; "Trust raises or lowers all your income, up to ±20%."
- Police: Suspicion "18 of 100", police raid rule, **Bribe** button with cost and −25, next bribe cost, "Other ways to lower suspicion" (cools 5/month, restaurants −2/month, own Village blocks −1 each per month, build away from the police box).
- Property: list of Village blocks, **Waiting for staff** (with **Staff all…** and its confirm step, S4a), businesses (incl. under construction), Empty spaces, shops; land value note.
- Bottom of panel, always visible: **Payday this month** (Income, Salaries) and **Cash now**, and the big **End month N →** button. When cash is below ¥0 the button turns red and repeats the payday warning; ending the month then = Bankrupt.

## 4. Block panel (side panel content when a block is selected; map dims except the selected tile)
- Tabs row stays (Property highlighted).
- Title "D2 · Empty space" + bonus badge "Bonus · next to the shrine · ×1.3 income" (when relevant).
- **1 · BUY THE SPACE:** price, gang members to guard it, **Buy** button → "Bought ✓".
- **2 · BUILD A BUSINESS:** five selectable rows — name, cost, "about ¥X a month", opening time, gang members needed, suspicion level, and "Pays back in ~N months on land you own" (S4a). A locked type (venue before month 4, den before month 6) shows **"Available from month N"** instead of its cost and can't be chosen.
- Big confirm button (64px): "Buy + build bar · ¥5,500" / "Build bar · ¥4,000". An extra hire shows on the button ("incl. 1 new gang member, ¥400": ¥300 recruit + first salary).
- **Your Empty space (no business):** BUILD rows ("2 gang members when it opens"; the stall "1 gang member"), plus **Sell · ¥X** with "Price ¥Y − 3% fee · land prices drop back one step after a sale" (bought this month: "Returns ¥X: price paid − 3%").
- **After a sale this month:** Buy buttons are disabled with "No buying land after a sale this month."
- **Your business:** what's there, **Staff** (when ready), **Convert to…** (five rows like BUILD, each with new cost + demolition fee, the new opening month (no demolition month since v3.1) and the payback line; the current type and locked types are greyed out; confirm button "Convert to Bar · ¥4,125 · opens month 7"), and **Sell · ¥X (the business is lost)**. A business started this month shows "Can sell from next month."
- **Village and Shops blocks** (free, yours or the rival's) show an extra line under the title: "Also: −1 Suspicion a month" / "Also: +5% income for all your businesses".
- For rival blocks and other blocks: show what's there (owner, business, guards) instead of buy/build.
- *Design phase:* facts become icons/meters, not sentences.

## 5. Month Report
- "Month N results" + months left.
- One card: Protection fees (· N village blocks), Shop rent, each business (with demand, ×1.3 and "×1.05 shops" notes), Trust bonus, **Income**, **Salaries** (· N gang members), **Net**.
- Income also has a "Kept" line when income already paid for a sold or converted business was kept.
- Three small cards: Trust a → b, Suspicion a → b (with why: "−5 cooling · −2 restaurant · −3 villages"), Land value +2%.
- Under the cards: **"Land boom: your empty spaces +¥X"** (sale-value change from anyone's purchases and sales) and "Sold …" / "Converted …" lines when used.
- Button **Next month →**. (No rival comparison here — the top bar has it.)

## 6. End screen
- "GAME END · MONTH 18", headline **You win** / Rival wins / Bankrupt / The town turned on you / HQ lost.
- Net Worth over 18 months: paired bars per month (you solid, rival dashed).
- Final comparison table: Net Worth, Trust, Suspicion, Businesses, Gang members, Police raids.
- Buttons **Month by month** and **Play again**.

## Street Life animation (between End month and Month Report, ~5–10 s, skippable)
Colored dots walk **along the streets between the tiles** (never through buildings) into businesses (yours and the rival's). Four kinds: Workers from the Factory, Sailors from the Port, Salarymen from the Offices and Station, Merchants from the Station and Shrine. More income = more dots; Shops blocks get a few dots too. Income numbers float up from each business. *Stage 3:* the dots become walking characters (GDD v2.0 §21).

## Stage 2: fights (Attack v1, GDD v3.0/v3.1 §11 and §23, built in S3, renamed "Attack" in S4a)
Gang fights are called **Attack** everywhere; "police raid" always means the police.

Placeholder style like Stage 1. Every number, chance and refusal comes from the engine; the screens only show it. The rival's cash and its fight orders are never shown.

- **Top bar, rival box:** Net Worth and gang members "working / total · **N free**". When its free gang members rose since the end of last month: a vermilion chip (S5b; was yellow) "Rival hired 3 men · its Defense +4.5 on every block" (real hires from its month log) or "Rival has 2 more free men · its Defense +3 on every block" (a rise without hiring) (S4a, wording S5b). Cash stays "hidden".
- **Block panel, rival block:** a **Fight** section with **Attack…** on a valid target (open business; guarded, not-closed Village/Shops). Otherwise the button is greyed with the engine's reason: "The HQ can't be attacked.", "No fights before month 3.", "You've already ordered a fight this month.", "Closed after an attack · until month 9.", "This business is still being built: nothing to steal yet." …
- **Fight panel** (replaces the Block panel; × goes back):
  - "Attack D2 · Bar (rival)"
  - **Defense** as a sum: "2 staff + 1.5 × 1 free = 3.5" · "Counted when the fight happens at the end of the month."
  - **Fighters** slider from 1 to your free gang members + 10; "You have N free · hire N more · ¥400 each"
  - **WIN CHANCE NOW: 62%**: big, green ≥ 60%, amber 40–59%, red < 40%
  - "¥200 × N · Suspicion +30 (your 2nd fight) · Trust −4" (+ "−10 Village", "−2 next to a Village" and the total when they apply)
  - "If you win: loot about ¥X (this month's takings), closed 2 months (until month N+3)". The estimate leaves out the rival's Trust effect (its Trust is hidden); the banner shows the real loot.
  - "If you win: you lose 1, they lose 2 · If you lose: you lose 3, they lose 1 (if nothing changes)"
  - "Secret until Street Life · they may still hire"
  - **Order the attack · ¥X (incl. N new gang members, ¥Y)**
- **Plan area (Overview tab) and Fight tab:** "⚔ Attack ordered on D2 (Bar) · 6 fighters · ¥1,200" with **Cancel** (refunds the ¥ per fighter; hired gang members stay). The target tile shows "⚔ Attack ordered" (only on your screen).
- **Fight tab:** this month's order + every fight this game (both families), newest first, as banner lines.
- **Map tiles:** "Closed · until month N" (red, striped tile) from the month after a won attack (it replaces every other sub-line; "Closed for the rest of the game" when N is after the last month); "Ready · needs N" after lost staff; "Unguarded · earns nothing" on a Village/Shops block that lost its guard.
- **Block panel, your unguarded Village/Shops:** **Guard** button ("Guard · uses 1 free gang member", or "Guard · ¥400 (incl. 1 new gang member)") · "Its fee (about ¥X) pays at once."
- **Block panel, a closed business:** "Closed · until month N · no income, Suspicion or Trust until then".
- **Street Report:** the rival's moves show its hires ("Recruited 5") but never its order. "Ready to open" leaves out a business closed by an attack until it reopens (its Block panel can still staff it).
- **Street Life:** fights first, first mover's first: ~1.5 s each on the target tile (red flash, shake, ⚔), then a banner low on the map (above the key and Skip, never over the top map row) that stays until the end: "Attack on D2: WON · loot ¥6,100 · Bar closed until month 9 · you lost 1, they lost 3" / "LOST" / "CANCELLED · target gone, refunded" / "Rival attacked your Bar (D2): YOU DEFENDED · you lost 1, they lost 3" / "Rival attacked your Bar (D2): YOU LOST · Bar closed until month 9 · you lost 2, they lost 1". Customers start walking after the fights. Skip skips everything.
- **Month Report:** a **Fight** card (one banner line per fight that month, both families); why-lines "+30 attack" / "+5 attacked" on the Suspicion card and "−4 attack" (or "−14 attack on a Village") on the Trust card; a police raid shows as "police raid → 50".
- **Gang tab:** "Lost in fights: N" · "1 free gang member = +1.5 Defense on every block."
- **Police tab:** "Your fights this game: N · next fight +X Suspicion".


## S4a changes (GDD v3.1 §23 "v3.1 additions")
- **Top bar:** "Suspicion 14 (−6/mo)" and "Trust 55 (+3/mo)" = the change at this month's end (businesses, Villages, cooling, bribes, fees, builds and a pending attack). Hover shows the breakdown, e.g. "Suspicion at the end of this month: Bar +3 · Villages −2 · Cooling −5 · Your attack (if it goes ahead) +20 = +16". When next month's projected Suspicion reaches 100: red "Suspicion 62 → next month ~104 ⚠ police raid" under the meter (otherwise "Police raid at 100!" from Suspicion 80).
- **Early lock:** Build and Convert rows for a locked type show "Available from month 4" / "month 6", greyed and not choosable; the engine refuses with "Entertainment venue: available from month 4".
- **Payback line** on every Build and Convert row: "Pays back in ~N months on land you own" = build time + (build cost + staff × recruit cost) ÷ (the row's "about ¥/month" − staff × salary). In the Convert panel the cost also includes the old business's demolition fee.
- **Staff all…** (Street Report when 2+ are waiting; Property tab when any is waiting): a confirm box "Staffs 2 businesses · hires 1 (¥400) · leaves you 0 free" with Confirm / Cancel.
- **Layout:** fits a 1280×720 window: map rows share the height, the side panel scrolls inside, End month always visible.

## S4b changes (rival v2, GDD v3.1 §10.1 and §23)
- **Title:** under the buttons, a box "**Rival rank N of 6**" · "The first mover starts with ¥X, the other family with ¥12,000. Going first costs ¥Y to keep the game fair." (that tier's `firstMoverStartCash`) · "Win and the rival gets stronger next game; lose and it gets weaker." At the bottom, a small grey link **Reset rival rank** → "Reset the rival rank to 1? Yes, reset / No" (for playtests).
- **Coin flip:** eyebrow "COIN FLIP · RIVAL RANK N OF 6"; the starting amounts and "Going first costs ¥X" use the tier.
- **Top bar, rival box:** "RIVAL" with "Rank N of 6" under it (hover: "Rival rank N of 6").
- **End screen:** under the headline, "Rival rank: 2 → 3" after a win, "3 → 2" after a loss, "Rival rank: 3 (no change)" after a draw or at the top/bottom. The rank moves once, when the game ends; an abandoned game changes nothing.
- **How to play:** a line about the rank; the first mover's cash "depends on the rival rank".
- **Playtest tier switch (hidden, no button):** opening the game with `?tier=N` in the address (N = 1–6, e.g. `http://localhost:5173/?tier=6`) sets this browser's rival rank to N, in the same storage as the rank, so it stays after reloading without it and moves after each game as usual. Anything else (`?tier=7`, `?tier=abc`) is ignored. Works together with `?seed=`.

## S5a changes (guided first game, clarity pass; spec: `docs/S5a_guide_spec.md`)
Screens only: no rule, rival habit or number changed (`npm run balance` gives the same numbers as before S5a).
- **Colour code** (`src/ui/styles/colors.css`, the one place for colours): You indigo `#2B4FA8` · Rival vermilion `#C2410C` · Money in green `#1E7F4F` · Money out red `#B3261E` · Trust gold `#B7791F` · Suspicion/police purple `#6B3FA0` (was red) · Fight dark red `#8B1A1A` + ⚔ · Info grey `#5E5E5A` · Guide teal `#0F766E`. Your tiles: solid indigo border + "YOU"; rival tiles: dashed vermilion border + "RIVAL" (shape and words stay, so colour is never alone). Selection = a thick dark outline. Buttons: economy indigo, Attack dark red with ⚔, Bribe purple, Sell green outline.
- **Result preview:** every confirm (Buy, Build, Buy + build, Staff, Staff all, Convert, Sell, Recruit, Dismiss, Fees, Bribe, Guard, Order the attack; Cancel shows it in the top bar) has chips under it: "¥12,000 → ¥8,500", "3 → 1 free", "+¥2,080/mo", "Suspicion +3/mo when open", "Trust −6 this month". While the mouse or keyboard focus is on a confirm, or a Build/Convert row, the Fight panel or the Recruit popover is open, the top bar shows "→ ¥8,500" under Cash, "→ 1 free" under Gang members and "→ +14/mo" under the meters. Numbers: engine `previewAction`.
- **Top bar:** **+ Recruit** next to Gang members (a stepper popover with its preview); Trust and Suspicion pulse once at the start of planning with last month's change ("+2", "−3").
- **Fewer words:** Street Report = one banner ("▲ Busy · risky businesses earn more") with the five multiplier cards behind **details**; Build/Convert rows show cost · ¥/mo · needs N · 👮 Suspicion, the rest (opening time, payback, risk, cost split) in the row's hover; Fight panel notes, Gang/Police/Fees/Property notes, the coin-flip fairness line and the rank explanation moved into "?" tips; the map key sits behind a **Key** link under the map.
- **Rival replay:** the rival's moves play one by one (0.6 s each, **Skip** / Space / Esc): its tile flashes vermilion with a chip "Rival bought D4 (¥2,100)". Moving first: after the coin flip / Next month, before the Street Report. Moving second: after End month, before Street Life. Blocks the rival changed get a vermilion **NEW** dot during the Street Report and planning. Block ids in the Street Report's rival card are links (start planning with that tile selected). The rival chip's wording changes in S5b (see "S5b changes").
- **Grey blocks:** Factory/Port/Offices say "Customers: Workers / Sailors / Salarymen" with a "?" ("Customers walk from here to businesses. More income = more customers."); faint grey dots drift out of them during planning (no effect on income).
- **Guide** (text: `src/ui/text/guide.ts`, step checks: `src/ui/view/guideSteps.ts`): Title checkbox "Guide me (recommended for your first game)", ticked until this browser has finished a game. A teal bubble low on the left of the map (portrait 親, "THE OLD BOSS", one line, "Step 3 of 10" dots, **Skip guide**), a pulsing teal outline and arrow on the thing to click. Steps 1–10 of spec §2.3 + the farewell ("Got it"); each is done by a game-state check, never blocks, re-targets if the space is taken, works moving first or second.
- **One-time tips:** same bubble with **Got it**, once per player, at most one a month, only during planning and when no guide step shows. "Your bar is ready but closed" shows once when End month is pressed with a business waiting (press End month again to go on).
- **How to play:** "The short version" (5 lines) on top, the old text under a **Rules in full** fold.
- **Title:** small links "Reset rival rank · Reset guide and tips" (playtests).

## S5b changes (rival tiers 4–6, small S5a follow-ups; GDD v3.2 §10.1 and §23)
Data v15: only rival tiers 4–6 change (Shops first from month 8, attack whenever it is worth it, late push from month 13). On screen:
- **Rival chip** (top bar, rival box): says what the new men do, without the ⚠ and without suggesting an attack. "Rival hired 10 men · its Defense +15 on every block" (number = hires × `fights.response`, 1.5). A rise without hiring: "Rival has 2 more free men · its Defense +3 on every block". Hires and a rise together: "Rival hired 1 man (+2 more free) · its Defense +1.5 on every block" (the Defense number counts the hires only, as the GDD says). Same moment as before; the chip is now rival vermilion (text on a light vermilion tint), not the amber warning colour.
- **Guide bubble:** sits over the **Key strip** under the map, right of the Key link, instead of over map row 5. While a guide step or tip shows, the Key strip grows to the bubble's height (the map rows get about 10% shorter), so no tile is covered; the map goes back to full height when the bubble goes away. With the key opened, the bubble covers part of the key list while it shows.
- **One-time tip "rivalArming"** (same signal as the chip): "Free men defend every block: the rival's and yours." (was "The rival is arming. Keep some free men at home.").
- **Street Life:** "Workers" dots and their legend dot are brown `#8A5A2B` (were vermilion; vermilion means the rival only).


## S5c changes (grey-block bonus, stall screens; GDD v3.3 §5, §6.4, §12, §23 "v3.3 additions"; spec `docs/S5c_spec.md` §4)
Data v16 adds `greyBonus` (Port → bar ×1.2, Offices → restaurant ×1.2, Factory → stall ×1.5). Wording: `src/ui/view/greyView.ts` (badges, tips, tags, stall line), `src/ui/text/guide.ts` (stall hint, late-stall tip), `src/ui/text/howToPlay.ts`. Every number comes from the data.
- **Map tiles:** an Empty space (free, or yours and still empty) sharing a side with a matching grey block gets a green badge next to the ×1.3 / Suspicion ×1.5 tags: "×1.2 bar", "×1.2 restaurant", "×1.5 stall". It goes away once a business stands on it.
- **Grey block "?" tip:** "Customers: Sailors · bars next door earn ×1.2" (Offices: "Customers: Salarymen · restaurants next door earn ×1.2"; Factory: "Customers: Workers · stalls next door earn ×1.5").
- **Block panel badges:** such a space also shows "×1.2 bar · next to the Port" under the Bonus / Watched badges.
- **Build / Convert rows:** "¥X/mo" (and the hover's "about ¥X a month") includes the grey bonus on that block; a row that gets it shows a small green "×1.2 Port" tag after the Suspicion chip.
- **Stall row (Build):** a small italic line under the row, "Cheap now, upgrade later: converting costs only +¥125" (25% × the stall's build cost, from `converting`); the row's hover shows the same line instead of "Pays back in ~N months".
- **Guide (step 3 on):** once you own a business, if you own another empty Empty space where you can't afford a bar (with its hires), the bubble adds a smaller second line "Put a stall here for now. Upgrade it later for +¥125." and outlines that space (no arrow). It never blocks and goes away once the space is built on.
- **One-time tip "stallsLate":** from month 10, if you own 2+ stalls: "Stalls are a start, not an end. Convert them while there's time." (`guideSettings.stallsTipFrom` / `stallsTipCount`; priority just before "Land is almost gone").
- **Month Report:** a business line with the grey bonus says "×1.2 port" in its note, like "bonus ×1.3".
- **How to play (Rules in full):** new line "Grey blocks favour one business each: bars by the Port, restaurants by the Offices, stalls by the Factory." The stall sentence now says "A Street stall, a cheap start you can upgrade later, is staffed as you build it."

## S5d changes (minor UI fixes before S6a; spec `designer-inbox/S5d/Ninkyo_S5d_UI_Spec_2026-12-02.md`, report `docs/S5d_report.md`)
Screens only, data stays v16. New wording: `src/ui/text/labels.ts` (result labels) and `guide.ts` (`biggerSave`).
1. **Guide highlight:** the teal box is re-measured on every scroll (side panel and window), resize and target size change; it has the same padding on every side and is clipped to the target's scrolling list. A target out of view is scrolled into view once per step; scrolled away again, the box hides. The arrow sits in the first empty spot around the box (above, below, left, right), never on text; no empty spot → no arrow, only the box.
2. **Rival replay chip:** one fixed place, centred at the top of the map, for the whole replay; the tile it's about still flashes vermilion.
3. **Street Report "Ready to open":** each row = label left, **Staff** right; its result chips on a line below, left-aligned with the label.
4. **Fees tab:** the three cards stack full-width, each 2 lines ("Low" / "¥250/block · Trust +1"); one result line under them for the hovered card: "Income −¥300/mo · Cash ¥5,954 → ¥5,654 · Trust +2/mo", "No change" for the current level.
5. **Guide steps 8–10** (suspicion, defense, bigger: nothing to click) have a **Got it** button; it finishes the step for this game (it still also finishes with its month). The only exception to "never a Next button".
6. **Recruit popover and Gang tab Recruit / Dismiss:** labelled chips "Cash ¥7,984 → ¥7,584 · Free gang members 3 → 4 · Salaries +¥400/mo". The top bar's "→ 4 free" shows only for Recruit / Dismiss, on the same line as "3 free".
7. **Map tiles:** fixed-height badge row (compact badges; with NEW + YOU/RIVAL the "?" steps aside); the title, subline and badge row never shrink or overlap: only the tags at the bottom give way. Titles take up to 2 lines on narrow windows (one line at 1440 px).
8. **Guide step 10:** if you can't afford the bigger business, "Save up: an Entertainment venue costs ¥9,761." (cost = the Block panel's own check, on the selected or suggested Empty space) with Got it; the row is highlighted, never the Buy button.
9. **Guide box:** the Key strip under the map always keeps 88 px for it, shown or not, so nothing moves when it appears or goes away.
