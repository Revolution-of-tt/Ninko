// Every message a refused fight move can show (Stage 2), in one place.

export const fightErrors = {
  fightsOff: () => 'Fights are switched off.',
  tooEarly: (month: number) => `No fights before month ${month}.`,
  alreadyOrdered: (max: number) => (max === 1 ? "You've already ordered a fight this month." : `You can order ${max} fights a month.`),
  atLeastOne: () => 'Send at least 1 gang member.',
  notEnoughFree: (wanted: number, free: number) =>
    `Not enough free gang members: you want to send ${wanted} and have ${free} free. Hire the missing ones or send fewer.`,
  noOrder: () => 'There is no fight order to cancel this month.',
  unknownBlock: (id: string) => `There is no block ${id}.`,
  ownBlock: () => "You can't raid your own block.",
  nobodysBlock: () => 'Nobody owns that block: there is nothing to raid.',
  hq: () => "The HQ can't be raided.",
  emptySpace: () => 'An Empty space has nothing to raid.',
  notStaffed: () => 'This business is waiting for staff: nothing to steal yet.',
  notOpenYet: () => 'This business is still being built: nothing to steal yet.',
  closed: (until: number) => `Closed after a raid · until month ${until}.`,
  unguarded: () => 'Nobody guards this block: it earns nothing to raid.',
  noTownTargets: () => "Village and Shops blocks can't be raided.",
  notTownBlock: () => 'Only Village and Shops blocks need guards put back.',
  alreadyGuarded: () => 'This block is already guarded.',
  notYours: () => 'That block is not yours.',
};
