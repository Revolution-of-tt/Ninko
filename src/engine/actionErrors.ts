// Every message a refused action can show, in one place so the wording is easy to change.

import { formatYen } from './format';

export const actionErrors = {
  gameOver: () => 'The game is over.',
  unknownBlock: (id: string) => `There is no block ${id}.`,
  alreadyYours: () => 'That block is already yours.',
  ownedByOther: (byRival: boolean) =>
    byRival ? 'That block belongs to the rival.' : 'That block belongs to the other family.',
  cantBuy: (zoneName: string) => `The ${zoneName} can't be bought.`,
  notYourBlock: () => 'You can only build on your own Empty space.',
  notEmptySpace: () => 'Businesses can only be built on Empty space.',
  alreadyBuilt: (businessName: string) => `There's already a ${businessName} here.`,
  unknownBusiness: (id: string) => `There is no business called "${id}".`,
  unknownFeeLevel: (id: string) => `There is no fee level "${id}".`,
  recruitAtLeastOne: () => 'Recruit at least 1 gang member.',
  alreadyBribed: () => "You've already bribed the police this month.",
  notEnoughCash: (endCash: number, canSpend: number) =>
    `Not enough cash: this would leave you at ${formatYen(endCash)} at month end. ` +
    `You can spend ${formatYen(Math.max(0, canSpend))} more this month.`,
  feeWouldBankrupt: (endCash: number) =>
    `Lowering fees now would leave you at ${formatYen(endCash)} at month end.`,
  notEnoughGangMembers: (needed: number, free: number) =>
    `Not enough free gang members: this needs ${needed} and you have ${free} free. Recruit more in the Gang tab.`,
};
