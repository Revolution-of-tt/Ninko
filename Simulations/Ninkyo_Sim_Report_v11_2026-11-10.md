# Ninkyō 任俠 — Sim Report v11: Fights (Raid v1)
*Nov 10, 2026 · engine copy `Simulations/v11_sim` (new `src/engine/fights.ts`) · data v12 + a `fights` section · rules from `Design/Ninkyo_Stage2_Rule_Decisions_2026-11-10.md`*

## 1. Summary
- **Gate passed:** with fights off, the engine gives exactly the v12 results (first mover 48.9%, 2,000 games; 36 plan checks at 0.000%).
- **The rules as written make fights constant, not rare.** The rival raids about 9 times a game in a mirror match and 6.5 times against a player who never fights. A family with 0 free gang members is always open to a raid, and a raid wins ~70% of the time.
- **A war chest was too expensive to deter.** A free gang member only counted 0.75, so deterring took 3+ idle men from month 3, and that cost (~¥1,200 at the tightest moment, compounding) lost more than the raids it stopped: Guarded won 12–36%.
- **Recommended set (§3):** free gang members defend at **1.5** (not 0.75), a **4-month cooldown** after starting a fight, and a calmer rival (always ≥ 1 free member, raids only big targets). Results:

| Check (target) | Result |
|---|---|
| First mover, mirror, varied habits, 2,000 games (47–53%) | **48.8%** ✅ (no head-start change needed) |
| Fights per game (rare but big, ~1–2) | **2.4 per game** (1.2 per family); 88% of games have at least one ⚠️ slightly above |
| A won raid is a big moment | gap swing **~¥17,300**, loot ~¥6,400, ~4.7 gang members lost per fight ✅ |
| No style dominates (vs the rival, 1,000 games each) | best = Adaptive **52.5%**, worst = Raider with no free men 40.7% ✅ |
| Fights fill months 13–18 | **41%** of fights happen in months 13–18 (~1 per game) ✅ |
| Police raids not constant (≤ +0.3 vs 0.55) | **0.41** per family (fewer than without fights: raided businesses close) ✅ |
| Bankruptcies | **0.0%** ✅ |
| Rival war-chest exploit (hire, rival matches, dismiss) | "Hold 5 free to bait" loses: **39%** ✅ closed |

## 2. What was tested
Bots play the normal economy (the rival's rules with varied habits), plus a fight style:
- **Peaceful:** never fights, 0 free gang members.
- **Guarded:** keeps 2 free, never attacks.
- **Raider:** raids whenever the expected gain beats the cost (≥ 55% win chance), with 0 or with 2 free gang members.
- **Town raider:** a Raider that may also hit Villages and Shops.
- **Adaptive:** matches the rival's free gang members (up to 5), and raids when the rival has ≤ 1 free or hit it last month.
- **Rival:** the rival's fight rules (§3).

Run sizes: 300–600 games per sweep; 2,000 (mirror) + 1,000 per style for the final set.

### 2.1 Key sweeps (mirror = rival vs rival)
| Change (on top of the rules as written) | Fights/game | First mover | Peaceful | Guarded | Raider | Adaptive |
|---|---|---|---|---|---|---|
| Rules as written | 9.2 | 49.5% | 51% | 37% | 50% | 57% |
| Rival raids only big targets (≥ ¥8,000 swing, gain ≥ 1.5× cost) | 4.9 | **65%** ❌ | 34% | 35% | 53% | 62% |
| + cooldown 3 | 4.4 | **67%** ❌ | 40% | 35% | 56% | 61% |
| + rival keeps ≥ 1 free, response 0.75 | 3.7 | 58% ❌ | 41% | 46% | 62% | 61% |
| + response 1.0 | 3.5 | 58% ❌ | 41% | 46% | 61% | 60% |
| **+ response 1.5** | **2.7** | **49.7%** | 41% | 45% | 46% | 49% |
| + response 2.0 | 2.0 | 46.5% | 41% | 45% | 40% | 44% (raids stop paying) |

*(Guarded and Raider columns here kept 2 free gang members. The first-mover problem came from the opening: the second mover's extra ¥850 buys an entertainment venue in month 1, which becomes the first mover's favourite target. With response 1.5 and the rival's 1 free member it disappears.)*

### 2.2 Other levers (response 1.5, cooldown 3)
| Lever | Result | Choice |
|---|---|---|
| Village raid Trust −6 / −10 / −15 | Bots **never** raid a Village or Shops at any level: a Village fee (~¥400) is worth too little | **−10** (clear message, no balance effect) |
| Near-a-Village Trust 0 / −2 / −5 | Fights 3.1 / 2.7 / 2.4 per game; balance unchanged | **−2** |
| Loot = Normal-demand amount instead of this month's payday | Same balance; slightly smaller swings | Keep **D5 (payday)** |
| Close 1 month instead of 2 | Raids stop paying (Peaceful wins 54%), 0.8 fights | Keep **2 months** |
| Losses 10% / 30% instead of 20% / 50% | More fights (3.2), Adaptive 55% | Keep **20% / 50%** |
| Cooldown 3 vs 4 | 2.8 vs 2.4 fights; same balance | **4** |

### 2.3 Final set: style circle vs the rival (1,000 games each)
| Player style | Player wins | Fights/game (player · rival) | Police raids (player/rival) |
|---|---|---|---|
| Peaceful (0 free) | 43.3% | 0 · 1.9 | 0.17 / 0.68 |
| Guarded (2 free) | 46.9% | 0 · 0 | 0.38 / 0.45 |
| Raider (0 free) | 40.7% | 2.2 · 2.0 | 0.29 / 0.50 |
| Raider + 2 free | 48.1% | 1.9 · 0.1 | 0.58 / 0.22 |
| Adaptive | **52.5%** | 2.0 · 1.0 | 0.45 / 0.31 |
| Town raider + 2 free | 47.2% | 1.9 · 0.1 | 0.57 / 0.21 |
| Bait: hold 5 free | 39.3% | 0 · 0 | 0.23 / 0.33 |

Reading it: having **no free gang members invites raids** (Peaceful, plain Raider). **Raiding pays only if you also defend** (Raider + 2 free ≈ Guarded). **Reading the rival** is best, but only by 2.5 points. The **police punish raiders** (Raider + 2 free gets raided by the police 0.58 times vs 0.22).

## 3. Recommended rule set (changes vs the Decision record in **bold**)
**Game rules**
- Defense = staff/guards + **1.5** × the defender's free gang members *(was 0.75)*. Win chance A² ÷ (A² + (1.35 × D)²).
- **Cooldown: after starting a fight (won or lost), a family must wait 4 months before ordering the next** *(new rule)*. Cancelled fights don't count.
- Everything else as decided: first fight month 3; 1 per month; ¥200 per fighter; Suspicion +20 / +5; Trust −4 for the attacker, −10 more for a Village raid, −2 more if the target is next to a Village; losses 20% / 50% (win) and 50% / 20% (loss), permanent, free gang members first; closed for 2 paydays; loot = this month's payday line; orders secret; cancelled = no cost.

**Rival fight rules**
1. Strike back if hit last month (needs a ≥ 50% win chance).
2. Raid when you have ≤ 1 free gang member, only if it can reach ≥ 60%, **only targets worth at least ¥8,000 to the gap** (in practice an entertainment venue or gambling den), and **only if the expected gain is at least 1.5× the cost** (fighters, hires, losses, Trust). It may hire fighters if its 2-month reserve holds.
3. War chest: match your lowest free count over the last 2 months, up to 5, **and never below 1 from month 3**. It dismisses free gang members above that.
- The rival **never raids Villages or Shops** *(D1 still lets you)*, won't let Trust fall below 40, and won't attack with Suspicion above 70.

**Why 1.5:** free gang members are the ones who rush to help, so they're worth more in a fight than staff serving customers. It makes **deterrence affordable**: 1 free member (¥100 a month) adds 1.5 Defense. That's what lets "a visible pile of free gang members deters raids" (GDD §12) actually work.

## 4. Risks and open points
1. **A first-time player who ignores fights** (0 free gang members) gets raided about twice a game and wins 43% instead of ~48%. That's the lesson ("keep at least one man free"), but it may feel harsh in a first game. Levers if the playtest says so: the rival only raids from month 6, or an Easy mode that turns rival rule 2 off.
2. **Fights per game is 2.4,** slightly above "1–2". Cooldown 5 or a higher rival target value would lower it; playtest first.
3. **Village/Shops raids are almost never worth it.** That fits the pillar ("you can, but it's a bad deal"), but it also means a whole target type is rarely used. Keeping it costs little (same rule), so I'd keep it and watch the playtest.
4. **Bots aren't humans.** A human can time raids better: in Busy months, right after the rival opens a den, or before its cooldown ends. The cooldown and the rival's war chest limit that, but check it in the playtest.
5. **The rival is a bit stronger with fights:** every fixed style is 39–48%, Adaptive 52.5%. Stage 1 was ~48–50%. That's acceptable for a smart human; Hard/Easy modes remain possible later.
6. **Not tested:** pulling guards to fight (D7: out), Takeover (D9: out), the alert bonus after being raided (built as a switch, off; not needed).

## 5. Files
- `Simulations/v11_sim/` (copy of v10_sim + fights). New: `src/engine/fights.ts`, `scripts/flib.ts`, `f1.ts` (first look), `f2.ts` (sweeps), `f3.ts` (first-mover split), `f4.ts` (final check), `frules.ts` (rule checks: 1,205 fights, 0 problems), `trace.ts` (one game month by month). Changed: `town.ts`, `blockRules.ts`, `income.ts`, `resolveMonth.ts`, `gangMembers.ts`, `state.ts`, `actions.ts`, `turnFlow.ts`, `rival.ts`, `scripts/lib.ts`. v10_sim is unchanged.
- Re-run the final check: `npx tsx scripts/f4.ts '{"response":1.5,"cooldownMonths":4,"villageRaidTrust":10,"nearVillageTrust":2,"rival":{"minSwing":8000,"minEdge":1.5,"baseChest":1}}'`

## 6. Next (needs Tata's OK)
1. Approve or change §3 (especially response 1.5, cooldown 4 and the calmer rival).
2. Numbers v13 (new `Fights` section) → export with a `fights` section → re-run `checkexport` + `plancheck` + `f4` on the export.
3. GDD v3.0 (§11 rewritten, Pillar 3 wording, rival §10) → Stage 2 Definition of Done + build plan → Claude Code prompts S1 (fight engine + tests), S2 (rival fights + balance), S3 (screens).
