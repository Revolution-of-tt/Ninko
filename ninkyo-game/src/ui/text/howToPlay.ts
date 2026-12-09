// "How to play" text (GDD v2.4). Edit the wording freely; numbers come from the data file.

import type { GameData } from '../../data';
import { formatYen } from '../../engine';

/** S5a §2.5: "The short version", shown on top. The full rules sit under "Rules in full". */
export const shortVersion = (data: GameData): string[] => [
  'Buy Empty spaces and build businesses on them.',
  "Staff each business when it's ready, or it earns nothing.",
  'Low fees → Trust → more income. Risky businesses → Suspicion → police raids.',
  'Keep a few free gang members: they defend you.',
  `Richest family (Net Worth) after ${data.game.months} months wins.`,
];

const pct = (x: number) => `${Math.round(x * 100)}%`;

function demolition(months: number): string {
  if (months === 0) return 'The new one starts building at once and opens after its normal build time.';
  return `Demolition takes ${months} month${months === 1 ? '' : 's'}, then the new one is built as usual.`;
}

/** "Entertainment venues can be started from month 4, gambling dens from month 6." (data `unlock`). */
function lockedLine(data: GameData): string[] {
  const locked = data.businesses.filter((b) => (data.unlock[b.id] ?? 1) > 1);
  if (locked.length === 0) return [];
  const parts = locked.map((b, i) => `${b.name.toLowerCase()}s ${i === 0 ? 'can be started ' : ''}from month ${data.unlock[b.id]}`);
  const text = parts.join(', ');
  return [`${text.charAt(0).toUpperCase()}${text.slice(1)} (building or converting).`];
}

/** S5c: "Grey blocks favour one business each: bars by the Port, …" (data `greyBonus`). */
function greyLine(data: GameData): string[] {
  const g = data.greyBonus;
  if (!g) return [];
  const many = (id: string) => `${(data.businesses.find((b) => b.id === id)?.name ?? id).replace(/^Street /, '').toLowerCase()}s`;
  const place = (zone: string) => data.town.zones.find((z) => z.code === zone)?.name ?? zone;
  const parts = Object.entries(g).flatMap(([zone, list]) => Object.keys(list ?? {}).map((id) => `${many(id)} by the ${place(zone)}`));
  return parts.length ? [`Grey blocks favour one business each: ${parts.join(', ')}.`] : [];
}

export function howToPlay(data: GameData): string[] {
  const lot = data.town.zones.find((z) => z.code === 'LOT');
  const village = data.town.zones.find((z) => z.code === 'R');
  return [
    `You run a yakuza family in Hanabishi-chō for ${data.game.months} months. Finish richer (higher Net Worth) than the rival family, without making the townspeople suffer.`,
    `Each month starts with payday: income comes in and salaries go out. Read the Street Report (this month's demand), plan with the cash you have, then press End month. Trust and Suspicion are worked out at the end of the month.`,
    `Anything that earns this month pays the moment you get it: a Village or Shops block when you buy it, a business when you staff it.`,
    `Businesses are built without staff. When one is ready to open, staff it (Street Report or click its block), hiring the missing gang members if needed. Until then it earns nothing. A Street stall, a cheap start you can upgrade later, is staffed as you build it.`,
    `Buy any free block on the map: pay its price and post its guards (Empty spaces need none). Gang members cost ${formatYen(data.gangMembers.recruitCost)} to recruit and ${formatYen(data.gangMembers.salaryPerMonth)} a month each, working or free; the first salary is paid when hired. You can dismiss free gang members in the Gang tab: this month's salary comes back, the recruit cost doesn't.`,
    `Build businesses on your Empty spaces${lot ? ` (from ${formatYen(lot.price ?? 0)})` : ''}. Riskier businesses earn more but raise Suspicion and can hurt Trust. Spaces next to the Station or Shrine earn ×${data.bonusSpace.incomeMultiplier}.`,
    ...greyLine(data),
    ...lockedLine(data),
    `Spaces next to the Police box are ${pct(1 - data.watchedSpace.priceMultiplier)} cheaper, but businesses there get ×${data.watchedSpace.suspicionMultiplier} Suspicion.`,
    `Shops blocks pay ${formatYen(data.shops.rentPerMonth)} rent each month (halved while your Suspicion is over ${data.shops.unsafeAboveSuspicion}). Each Shops block you own also adds ${pct(data.blockEffects.shopsBusinessIncomeBonusPerBlock)} income to all your businesses.`,
    `Village blocks pay protection fees. Higher fees earn more but lower Trust. Trust changes all your income by up to ±${pct(data.trust.incomeEffectAtExtremes)}. Each Village block you own also lowers Suspicion by ${Math.abs(data.blockEffects.villageSuspicionPerBlockPerMonth)} a month.`,
    `Suspicion cools by ${data.suspicion.cooldownPerMonth} a month. At ${data.suspicion.raidAt} the police raid you and take your most suspicious business. Bribes and restaurants help.`,
    `Land boom: every block bought makes the remaining free Empty spaces ${pct(lot?.priceRisePerBlockSold ?? 0)} dearer and Village and Shops blocks ${pct(village?.priceRisePerBlockSold ?? 0)} dearer. Buy early, but keep enough cash.`,
    `You can sell an Empty space you own for today's price minus a ${pct(data.selling.agentFee)} agent fee. Each sale brings land prices back down one step, any business on it is lost, and you can't buy land again that month. Net Worth counts your Empty spaces at what they'd sell for.`,
    `You can convert a business into another type: pay the new build cost plus ${pct(data.converting.demolishFeeShareOfOldBuildCost)} of the old one. ${demolition(data.converting.demolishMonths)}`,
    `A coin flip decides who picks first every month. At rank 1, both families start with ${formatYen(data.start.cash)}. At higher ranks, the first mover starts with less.`,
    `The rival has a rank from 1 to ${data.rivalTiers.tiers.length}, kept between games: win and it plays one rank stronger next time, lose and it plays one rank weaker. Same rules for both families at every rank.`,
    `You can see the rival's blocks, gang members and Net Worth, but its cash is hidden.`,
    `You lose at once if your cash is below ¥0 at the end of a month, Trust reaches 0, or you lose your HQ.`,
  ];
}
