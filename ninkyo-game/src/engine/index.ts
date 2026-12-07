// Pure game logic lives here: no React, no DOM, no Math.random().
export { clamp } from './clamp';
export { createRng, type Rng } from './random';
export { blockDistance, blockId, getBlock, makeTown, sharesSide } from './town';
export type { Block, BlockBusiness, Closure, Owner, Town } from './town';
export { countBonusSpaces, markSpaces, policeBoxWatches } from './townFlags';
export { generateTown, meetsGuarantees } from './generateTown';
export { demandMultiplier, rollDemand, type Demand, type DemandLevel } from './demand';
export { createGame, firstMoverCash } from './state';
export { landWorth, netWorth, salePrice, saleValue } from './landValue';
export type { FamilyState, GameState, Habits, LossReason, NewGameOptions, ThisMonth } from './state';
export { activeTownBlocks, blockPrice, businessSuspicion, isActiveTownBlock, isClosed, isOpen, isReady, isUnlocked, landBoomFactor, needsStaff, unlockMonth } from './blockRules';
export { availableGangMembers, freeGangMembers, workingGangMembers } from './gangMembers';
export { bribe, bribeCost, buyBlock, convertBusiness, recruit, sellBlock, setFeeLevel, staffBusiness, startBusiness } from './orders';
export { earningsEstimate, monthIncome, trustMultiplier, type IncomeBreakdown } from './income';
export { greyBonusFor, greyBonusesOn, greyMultiplier, type GreyBonus } from './greyBonus';
export { applyRaid, pickRaidTarget, type RaidResult } from './raid';
export { resolveMonth, type MonthReport } from './resolveMonth';
export { formatYen } from './format';
export { describeLogEntry, type LogEntry } from './actionLog';
export { actionErrors } from './actionErrors';
export {
  bribeAction,
  buildAction,
  buyAndBuildAction,
  buyBlockAction,
  dismissAction,
  recruitAction,
  setFeeLevelAction,
  previewMove,
  type ActionResult,
  type HireOption,
  type MovePreview,
} from './actions';
export { convertAction, sellAction, staffAction, staffAllAction } from './landActions';
export { forecast, type Forecast } from './forecast';
export { paydayDue } from './payday';
export { businessChoices, rivalReserve, ruleBasedTurn, rivalTurn } from './rival';
export { baseProfile, postureOf, profileFor, profileThisMonth, tierProfile, type FightProfile, type RivalProfile } from './rivalProfile';
export { endMonth, endMonthSteps, newGame, type EndMonthSteps } from './turnFlow';
export { checkInvariants, fullGameProblems, lockProblems } from './invariants';
export * from './fights';
export { gameResult, type GameOutcome, type GameResult } from './gameResult';
export type { SuspicionParts } from './resolveMonth';
export { policeRaidAhead, suspicionForecast, trustForecast, type MeterForecast, type MeterPart } from './meterForecast';
export { paybackMonths } from './payback';
export { clampTier, nextRank, tierCount } from './rank';
export { previewAction, previewNumbers, runMove, type ActionPreview, type MoveOptions, type PlayerMove, type PreviewNumbers } from './preview';
