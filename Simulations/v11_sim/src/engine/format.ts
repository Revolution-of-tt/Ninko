// Money as players see it: ¥ with thousands separators, rounded to whole yen.

export function formatYen(amount: number): string {
  const rounded = Math.round(amount);
  const text = Math.abs(rounded).toLocaleString('en-US');
  return rounded < 0 ? `−¥${text}` : `¥${text}`;
}
