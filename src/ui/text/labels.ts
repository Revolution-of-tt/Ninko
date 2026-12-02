// Short labels in front of result numbers (S5d). EDIT THE WORDING FREELY.
// Never type a game number here: every number comes from the engine and is passed in.

export const labels = {
  /** Recruit popover, Gang tab Recruit / Dismiss: "Cash ¥7,984 → ¥7,584". */
  cash: (before: string, after: string) => `Cash ${before} → ${after}`,
  /** "Free gang members 3 → 4" */
  free: (before: number, after: number) => `Free gang members ${before} → ${after}`,
  /** "Salaries +¥400/mo" (signed money already formatted). */
  salaries: (change: string) => `Salaries ${change}/mo`,

  /** Fees tab: each card's second line, "¥250/block · Trust +1" (the Trust part is gold). */
  feeCardFee: (fee: string) => `${fee}/block`,
  feeCardTrust: (trust: string) => `Trust ${trust}`,
  /** Fees tab result line parts: "Income −¥300/mo", "Cash ¥5,954 → ¥5,654", "Trust +2/mo". */
  feeIncome: (change: string) => `Income ${change}/mo`,
  feeCash: (before: string, after: string) => `Cash ${before} → ${after}`,
  feeTrust: (change: string) => `Trust ${change}/mo`,
  /** The level you have now. */
  feeNoChange: 'No change',
};
