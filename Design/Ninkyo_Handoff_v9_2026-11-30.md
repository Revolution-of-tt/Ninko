# Ninkyō 任俠 — Handoff Note v9 (S5a–S5c built → playtest → Step 5)
*Nov 30, 2026 · read this first · replaces v8/v8.1 (kept as history)*

## A. Where we are
- **Game (`ninkyo-game/`, git):** S5c done, last commit `6ed7511`. Data **v16**, GDD **v3.3**, `npm run balance` matches `docs/balance-targets-v16.1.json` on all six tiers.
- **Built since S4:**
  - **S5a:** guided first game (Old Boss bubble, steps done by game state) + one-time tips, colour code, −29% words, result preview on every confirm, rival moves replayed.
  - **S5b:** rival tiers 4–6 buy Shops from month 8, attack whenever it's worth it, late push from month 13; chip "Rival hired N men · its Defense +X".
  - **S5c:** grey-block bonus (Port bar ×1.2, Offices restaurant ×1.2, Factory stall ×1.5); every rival tier picks business + space by real income; stall shown as a stepping stone ("upgrade later +¥125").
- **Not played yet by anyone:** S5a, S5b, S5c. **A playtest comes next, before any new rule.**

## B. Where things are (`Desktop/Game design project 4/`)
| Folder | Current |
|---|---|
| `Design/` | **GDD v3.3** (not in the claude.ai project; read it from here), prompts S5a/S5b/S5c, Handoffs |
| `Numbers/` | **Ninkyo_Numbers_v16_2026-11-28.xlsx** + `export_v16/` |
| `Simulations/` | **`v14_sim/`** (current engine; `HOW_TO_RUN.md`), Checkpoints **6** (Tata-style bot), **7** (rival fixes), **8** (stall + grey blocks), sheet/export scripts v16 |

## C. Key findings to remember
- **Tata v2 bot** (`v14_sim/results/tata_v2.json`, `tata_v2S.json` = buys Shops from month 8) plays like the designer. Its win rate at tier 6 went from 54% (v14) to 41% (v15). Expect the designer's rank to settle at **4–5**.
- **A big war chest deters attacks** (1.5 Defense per free man on every block). A bolder rival only loses more. **More fights need a rule change** (Step 5), not habits.
- **Keeping free men early is what costs**; building the war chest late (~month 11) works.
- **Stall:** good players use it as a placeholder, then convert. Every buff tested helped the tier-1 rival and hurt first-timers, so it isn't buffed.
- **Sim fixes** (switches; `FIX=1` in the scripts): `simFixAttackerIncome`, `simFixPostureNW`. With them on, sim = game.

## D. Next steps
1. **Playtest:**
   - **2 new first-timers, no explaining.** Do they get through months 1–4 alone? Do they open a business by month 2? Can they explain Recruit, Staff, Suspicion and Trust afterwards?
   - **Tata, 3–4 games.** Where does the rank settle? Does the rival compete for Shops and attack late? Do stalls get used as stepping stones? Are the grey badges noticed?
2. **Step 5** (design chat, sims first):
   - **Takeover:** win an attack and take the business (testers asked for it). Watch out for snowballing.
   - **Hidden free gang members:** show a range ("about 4–8") instead of exact numbers, for both families.
   - **Late-game opportunities:** big ¥ chances in months 12–18, which give a reason to sell and something to decide at the end.
   - Also on the list: more fights against a big war chest; police raids too easy for skilled players.
3. **Stage 3:** art, walking customers, sound, story intro.
- **Open:** tier 3 → 4 cliff; the head start is sensitive (±¥50 ≈ ±4 points).

## E. How Tata works (unchanged)
- Show a plan and wait for OK before multi-step work. Challenge ideas and flag risks.
- Never overwrite: make new versions.
- Numbers flow: sheet → export → `designer-inbox/<milestone>/` + README → Claude Code → `npm run balance`. Simulate before rules.
- Claude Code prompts are paste-ready and saved in `Design/`.
- Match Tata's language (English/Thai mix). Plain and short. Keep the game simple (no extra rules unless needed).

## F. First message for the next design chat
```text
We're continuing Ninkyō after S5a–S5c. Read claude/Ninkyo_Handoff_v9_2026-11-30.md from the project first; GDD v3.3 is in my folder "Game design project 4"/Design (not in the project). The sim engine is Simulations/v14_sim (read its HOW_TO_RUN.md). Playtest notes: [notes, or "none yet"]. Next is Step 5 (Takeover, hidden free gang members, late-game opportunities). Start by confirming where we are, then show me your plan and wait for my OK.
```
