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
  locked: (businessName: string, month: number) => `${businessName}: available from month ${month}`,
  unknownFeeLevel: (id: string) => `There is no fee level "${id}".`,
  recruitAtLeastOne: () => 'Recruit at least 1 gang member.',
  alreadyBribed: () => "You've already bribed the police this month.",
  notEnoughCash: (cost: number, cash: number) =>
    `Not enough cash: this costs ${formatYen(cost)} and you have ${formatYen(cash)}.`,
  feeWouldBankrupt: (cash: number) => `Lowering fees now would leave you with ${formatYen(cash)}.`,
  dismissAtLeastOne: () => 'Dismiss at least 1 gang member.',
  notEnoughToDismiss: (free: number) =>
    `You can only dismiss free gang members, and you have ${free} free.`,
  sellingOff: () => 'Selling land is switched off.',
  convertingOff: () => 'Converting businesses is switched off.',
  onlySellEmptySpace: () => 'Only Empty spaces can be sold.',
  notYourSpace: () => 'You can only do that on your own block.',
  builtThisMonth: () => 'Can sell from next month.',
  soldLandThisMonth: () => 'No buying land after a sale this month.',
  noBusiness: () => "There's no business here.",
  sameBusiness: (name: string) => `This is already a ${name}.`,
  alreadyStaffed: () => 'This business already has its gang members.',
  notReadyToStaff: (month: number) => `This business isn't ready yet. It can be staffed from month ${month}.`,
  notEnoughGangMembers: (needed: number, free: number) =>
    `Not enough free gang members: this needs ${needed} and you have ${free} free. Recruit more in the Gang tab.`,
};
