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
- **New game → coin flip:** a short coin-flip moment shows who moves first this game and each side's starting cash ("You go first · you start with ¥9,350" / "The rival goes first · you start with ¥10,000"), then the first Street Report.
- Left: "STAGE 1 PROTOTYPE", big title **NINKYŌ** and **任俠**, one-line pitch ("Run Hanabishi-chō for one year. Grow richer than the rival family without making the townspeople suffer."), buttons **New game** and **How to play**, "12 months · about 25 minutes · single player".
- Right: placeholder grid / key-art box.

## 2. Street Report (modal over the dimmed map)
- Header "Street Report" + "Month N of 12". Payday has already happened (income in, salaries out).
- **Payday warning** (only when payday left cash below ¥0), red, at the top: "Payday left you at ¥-X. Dismiss free gang members or raise fees before ending the month, or you go bankrupt."
- **THIS MONTH IN TOWN:** big banner, e.g. "▲ Busy", with "Same for every business and both families".
- Five small cards with each business type's multiplier for this month (e.g. Busy: stall ×1.10, restaurant ×1.15, bar ×1.30, entertainment ×1.40, gambling ×1.60).
- Small note: riskier businesses swing more.
- Three cards: **Rival last month** (its actions — or, when the rival moves first, **"Rival this month"** with what it just bought), **Police** ("Suspicion 18" — number only; red with "Raid at 100!" from `warnAt`), **Townspeople** ("Trust 62 · +4.8% income").
- A line under the cards: **"Land boom: prices +X% since January"** and **who moves first** ("You pick first" / "Rival picks first").
- Button **Start planning →**.

## 3. Main screen
**Top bar (72px):** "NINKYŌ 任俠" + "Month N of 12" · YOU: Cash, Net Worth, Trust (bar), Suspicion (bar), **Gang members working 9/12 · 3 free** · RIVAL box (dashed): Net Worth, Gang members working 9/11 · 2 free, Cash **hidden**.

**Map (left, ~990px):** 8×5 grid of tiles (~112px tall). Tile shows block id (A1…H5), name, and a sub-line:
- Owned: business or zone name + "1 gang member" / "Under construction".
- Free: zone name + **current** price (it rises with the land boom); empty spaces show "×1.3 income" and/or "Suspicion ×1.5" tags.
- Landmarks: grey, name, short effect ("×1.3 income nearby", "Suspicion ×1.5 nearby", "Scenery") and a **"?" button** with a hover tooltip on Station, Shrine and Police box.
- Below the map: a KEY strip explaining borders, tags and zones.

**Side panel (right, 380px):** tabs **Overview · Gang · Fees · Police · Property · Fight (later, disabled)**.
- Overview: "Bought this month" list, current fee level, free gang members, Suspicion number, hint "Click any block on the map to buy it or build on it."
- Gang: who works where; recruit stepper (− n +), "Recruit ¥300 each · Salary ¥100 each per month" (a recruit pays ¥300 + the first salary = ¥400 up front), the current free gang members count only; **Dismiss** for free gang members only ("This month's salary comes back; the recruit cost doesn't").
- Fees: Low / Mid / High buttons for all Village blocks; note with ¥ per block and Trust change; "Trust raises or lowers all your income, up to ±20%."
- Police: Suspicion "18 of 100", raid rule, **Bribe** button with cost and −25, next bribe cost, "Other ways to lower suspicion" (cools 5/month, restaurants −2/month, build away from the police box).
- Property: list of Village blocks, businesses (incl. under construction), shops; land value note.
- Bottom of panel, always visible: **Payday this month** (Income, Salaries) and **Cash now**, and the big **End month N →** button. When cash is below ¥0 the button turns red and repeats the payday warning; ending the month then = Bankrupt.

## 4. Block panel (side panel content when a block is selected; map dims except the selected tile)
- Tabs row stays (Property highlighted).
- Title "D2 · Empty space" + bonus badge "Bonus · next to the shrine · ×1.3 income" (when relevant).
- **1 · BUY THE SPACE:** price, gang members to guard it, **Buy** button → "Bought ✓".
- **2 · BUILD A BUSINESS:** five selectable rows — name, cost, "about ¥X a month", opening time, gang members needed, suspicion level.
- Big confirm button (64px): "Buy + build bar · ¥5,500" / "Build bar · ¥4,000". An extra hire shows on the button ("incl. 1 new gang member, ¥400": ¥300 recruit + first salary).
- For owned or rival blocks: show what's there (owner, business, guards) instead of buy/build.
- *Design phase:* facts become icons/meters, not sentences.

## 5. Month Report
- "Month N results" + months left.
- One card: Protection fees (· N village blocks), Shop rent, each business (with demand and ×1.3 note), Trust bonus, **Income**, **Salaries** (· N gang members), **Net**.
- Three small cards: Trust a → b, Suspicion a → b (with why: "−5 cooling · −2 restaurant"), Land value +2%.
- Button **Next month →**. (No rival comparison here — the top bar has it.)

## 6. End screen
- "YEAR END · MONTH 12", headline **You win** / Rival wins / Bankrupt / The town turned on you / HQ lost.
- Net Worth over the year: paired bars per month (you solid, rival dashed).
- Final comparison table: Net Worth, Trust, Suspicion, Businesses, Gang members, Police raids.
- Buttons **Month by month** and **Play again**.

## Street Life animation (between End month and Month Report, ~5–10 s, skippable)
Colored dots walk **along the streets between the tiles** (never through buildings) into businesses (yours and the rival's). Four kinds: Workers from the Factory, Sailors from the Port, Salarymen from the Offices and Station, Merchants from the Station and Shrine. More income = more dots; Shops blocks get a few dots too. Income numbers float up from each business. *Stage 3:* the dots become walking characters (GDD v2.0 §21).
