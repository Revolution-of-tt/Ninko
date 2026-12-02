// The guided first game and the one-time tips (S5a spec §2). EDIT THE WORDING FREELY.
//
// Each line is a small function so it can use numbers: `n` holds numbers from the data file
// (n.raidAt, n.response …) and from the game (the business you built, its staff …).
// Never type a game number into a line: use the `n.…` value instead, so the line stays right
// when data/game-data.json changes. One line, one idea, about 12 words at most.

/** Numbers and names a line can use. */
export interface GuideNumbers {
  /** "Shrine", "Station" … next to the space the guide points at ('' if none). */
  landmark: string;
  /** The business you built ("Bar"), or the suggested one before you build. */
  business: string;
  /** Gang members that business needs when it opens. */
  staff: number;
  /** How many more to recruit so 1 stays free after it opens. */
  recruit: number;
  /** data: suspicion.raidAt, suspicion.warnAt, fights.response, fights.closeMonths, game.months, trust.loseAt */
  raidAt: number;
  warnAt: number;
  response: number;
  closeMonths: number;
  months: number;
  trustLoseAt: number;
  /** "Entertainment venue" (the first type that unlocks after month 1). */
  biggerBusiness: string;
  /** S5d: what the bigger business costs on your chosen (or suggested) Empty space, land + build + hires ("¥9,761"). */
  biggerCost: string;
  /** S5c: what converting a stall costs on top of the new build cost (¥125 from the data). */
  stallUpgrade: string;
}

/** Guide settings (not game rules): when some tips trigger. Designer-tunable here, not in data/. */
export const guideSettings = {
  /** "Land is almost gone" when this many free Empty spaces (or fewer) are left. */
  emptySpacesLeftAt: 3,
  /** "The town is turning on you" the first time Trust drops below this. */
  lowTrustAt: 30,
  /** "The town is full" tip shows in this month. */
  townFullMonth: 13,
  /** The guide suggests this business in step 3 (any type counts as done). */
  suggestedBusiness: 'bar',
  /** S5c: "Stalls are a start, not an end" from this month, when you own this many stalls or more. */
  stallsTipFrom: 10,
  stallsTipCount: 2,
};

export const guideText = {
  speaker: 'The Old Boss',
  /** Portrait placeholder (Stage 3 replaces it with art). */
  portrait: '親',
  skip: 'Skip guide',
  gotIt: 'Got it',
  /** "Step 3 of 10" */
  stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
  titleCheckbox: 'Guide me (recommended for your first game)',
  resetPlayer: 'Reset guide and tips',

  steps: {
    payday: (_n: GuideNumbers) => 'Payday just came in. This is your cash for the month.',
    pickSpace: (n: GuideNumbers) =>
      n.landmark ? `Money comes from businesses. Pick this space by the ${n.landmark}.` : 'Money comes from businesses. Pick this Empty space.',
    build: (n: GuideNumbers) => `A ${n.business.toLowerCase()} is a good start. Buy the space and build it.`,
    recruit: (n: GuideNumbers) =>
      `Your ${n.business.toLowerCase()} will need ${n.staff} gang members. Recruit ${n.recruit} more to keep a guard at home.`,
    endMonth: (_n: GuideNumbers) => "That's the month. End it and watch the street.",
    staff: (n: GuideNumbers) => `Your ${n.business.toLowerCase()} is ready. Staff it to open it.`,
    fees: (_n: GuideNumbers) => 'Low fees make the town trust you. Trust raises all income.',
    suspicion: (n: GuideNumbers) => `Your ${n.business.toLowerCase()} draws the police. At ${n.raidAt} they raid you.`,
    defense: (n: GuideNumbers) =>
      `From now on, families can attack. Each free gang member makes you stronger: +${n.response} Defense.`,
    bigger: (_n: GuideNumbers) => 'Bigger businesses are open now. Bigger profit, more police.',
    farewell: (n: GuideNumbers) => `The district is yours. Beat the rival's Net Worth by month ${n.months}.`,
  },

  /** S5d: step 10 instead, when you can't afford the bigger business yet. */
  biggerSave: (n: GuideNumbers) => `Save up: an ${n.biggerBusiness} costs ${n.biggerCost}.`,

  /** S5c: optional extra line under step 3+ when you own another Empty space you can't build the suggested business on. */
  stallHint: (n: GuideNumbers) => `Put a stall here for now. Upgrade it later for +${n.stallUpgrade}.`,

  tips: {
    policeClose: (_n: GuideNumbers) => 'The police are close. Bribe (Police tab) or build a restaurant.',
    slowMonth: (_n: GuideNumbers) => 'Slow month: risky businesses earn less. Maybe wait to spend.',
    busyMonth: (_n: GuideNumbers) => 'Busy month: everyone earns more. Attack loot is bigger too.',
    readyClosed: (n: GuideNumbers) => `Your ${n.business.toLowerCase()} is ready but closed. Staff it first.`,
    noFree: (_n: GuideNumbers) => "No free gang members: you're an easy target.",
    rivalArming: (_n: GuideNumbers) => "Free men defend every block: the rival's and yours.", // S5b: says what the men do, no attack implied
    attacked: (n: GuideNumbers) =>
      `They closed your ${n.business.toLowerCase()} for ${n.closeMonths} months. Free men at home make you harder to hit.`,
    lowCash: (_n: GuideNumbers) => 'Careful: next payday may not cover salaries.',
    landGone: (_n: GuideNumbers) => 'Land is almost gone. Village and Shops blocks also help (see their ?).',
    townFull: (_n: GuideNumbers) => 'The town is full. Now: convert, staff, set fees, bribe, attack.',
    lowTrust: (n: GuideNumbers) => `The town is turning on you. At ${n.trustLoseAt} Trust you lose.`,
    stallsLate: (_n: GuideNumbers) => "Stalls are a start, not an end. Convert them while there's time.",
  },
};

export type GuideStepId = keyof typeof guideText.steps;
export type TipId = keyof typeof guideText.tips;
