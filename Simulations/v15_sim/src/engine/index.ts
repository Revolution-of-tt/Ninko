// Pure game logic lives here: no React, no DOM, no Math.random().
export { clamp } from './clamp';
export { createRng, type Rng } from './random';
export { blockDistance, blockId, getBlock, makeTown, sharesSide } from './town';
export type { Block, BlockBusiness, Owner, Town } from './town';
export { countBonusSpaces, markSpaces } from './townFlags';
export { generateTown, meetsGuarantees } from './generateTown';
export { demandMultiplier, rollDemand, type Demand, type DemandLevel } from './demand';
export { createGame, netWorth } from './state';
export type { FamilyState, GameState, LossReason, NewGameOptions, ThisMonth } from './state';
export { blockPrice, businessSuspicion, isOpen, landBoomFactor } from './blockRules';
export { freeGangMembers, workingGangMembers } from './gangMembers';
export { bribe, bribeCost, buyBlock, recruit, setFeeLevel, startBusiness } from './orders';
export { earningsEstimate, monthIncome, trustMultiplier, type IncomeBreakdown } from './income';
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
export { forecast, type Forecast } from './forecast';
export { paydayDue } from './payday';
export { ruleBasedTurn, rivalTurn } from './rival';
export { endMonth, endMonthSteps, newGame, type EndMonthSteps } from './turnFlow';
export { checkInvariants } from './invariants';
export { gameResult, type GameOutcome, type GameResult } from './gameResult';
export type { SuspicionParts } from './resolveMonth';
