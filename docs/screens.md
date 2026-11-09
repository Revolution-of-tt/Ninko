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
- Three cards: **Rival last month** (its actions — or, when the rival moves first, **"Rival this month"** with what it just bought), **Police** ("Suspicion 18" — number only; red with "Raid at 100!" from `warnAt`), **Townspeople** ("Trust 62 · +4.8% income").
- A line under the cards: **"Land boom: Empty spaces +X% · Village and Shops +Y% since January"** and **who moves first** ("You pick first" / "Rival picks first").
- **Ready to open** (only when a business is waiting for staff): one row per business, "Bar on D2 (needs 2)" with a button "Staff ¥800" ("Staff" when free gang members cover it), and "Staff all · ¥X" when more than one is waiting.
- Button **Start planning →**.

## 3. Main screen
**Top bar (72px):** "NINKYŌ 任俠" + "Month N of 18" · YOU: Cash, Net Worth, Trust (bar), Suspicion (bar), **Gang members working 9/12 · 3 free** · RIVAL box (dashed): Net Worth, Gang members working 9/11 · 2 free, Cash **hidden**.

**Map (left, ~990px):** 8×5 grid of tiles (~112px tall). Tile shows block id (A1…H5), name, and a sub-line:
- Owned: business or zone name + "1 gang member" / "Under construction · opens month N" / "Demolition · opens month N" / **"Ready · needs N"** (red: waiting for staff). Your own Empty space shows what a sale would pay now ("Sell ¥3,420"); the rival's shows "No guard needed".
- Free: zone name + **current** price (it rises with the land boom); empty spaces show "×1.3 income" and/or "Suspicion ×1.5" tags.
- Landmarks: grey, name, short effect ("×1.3 income nearby", "Suspicion ×1.5 nearby", "Scenery") and a **"?" button** with a hover tooltip on Station, Shrine and Police box.
- Village and Shops tiles also have a **"?"** tip: "Also: −1 Suspicion a month" / "Also: +5% income for all your businesses" (GDD v2.4).
- Below the map: a KEY strip explaining borders, tags and zones.

**Side panel (right, 380px):** tabs **Overview · Gang · Fees · Police · Property · Fight (later, disabled)**.
- Overview: "Bought this month" list, current fee level, free gang members, Suspicion number, hint "Click any block on the map to buy it or build on it."
- Gang: who works where; note "Hired when a business opens, not while it's being built."; recruit stepper (− n +), "Recruit ¥300 each · Salary ¥100 each per month" (a recruit pays ¥300 + the first salary = ¥400 up front), the current free gang members count only; **Dismiss** for free gang members only ("This month's salary comes back; the recruit cost doesn't").
- Fees: Low / Mid / High buttons for all Village blocks; note with ¥ per block and Trust change; "Trust raises or lowers all your income, up to ±20%."
- Police: Suspicion "18 of 100", raid rule, **Bribe** button with cost and −25, next bribe cost, "Other ways to lower suspicion" (cools 5/month, restaurants −2/month, own Village blocks −1 each per month, build away from the police box).
- Property: list of Village blocks, **Waiting for staff**, businesses (incl. under construction), Empty spaces, shops; land value note.
- Bottom of panel, always visible: **Payday this month** (Income, Salaries) and **Cash now**, and the big **End month N →** button. When cash is below ¥0 the button turns red and repeats the payday warning; ending the month then = Bankrupt.

## 4. Block panel (side panel content when a block is selected; map dims except the selected tile)
- Tabs row stays (Property highlighted).
- Title "D2 · Empty space" + bonus badge "Bonus · next to the shrine · ×1.3 income" (when relevant).
- **1 · BUY THE SPACE:** price, gang members to guard it, **Buy** button → "Bought ✓".
- **2 · BUILD A BUSINESS:** five selectable rows — name, cost, "about ¥X a month", opening time, gang members needed, suspicion level.
- Big confirm button (64px): "Buy + build bar · ¥5,500" / "Build bar · ¥4,000". An extra hire shows on the button ("incl. 1 new gang member, ¥400": ¥300 recruit + first salary).
- **Your Empty space (no business):** BUILD rows ("2 gang members when it opens"; the stall "1 gang member"), plus **Sell · ¥X** with "Price ¥Y − 3% fee · land prices drop back one step after a sale" (bought this month: "Returns ¥X: price paid − 3%").
- **After a sale this month:** Buy buttons are disabled with "No buying land after a sale this month."
- **Your business:** what's there, **Staff** (when ready), **Convert to…** (five rows like BUILD, each with new cost + demolition fee and the new opening month; the current type is greyed out; confirm button "Convert to Bar · ¥4,125 · opens month 7"), and **Sell · ¥X (the business is lost)**. A business started this month shows "Can sell from next month."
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
