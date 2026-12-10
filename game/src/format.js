// Formatting helpers. One job: how numbers appear on the table and in the ledger.

export function money(value) {
  const rounded = Math.round(value);
  return rounded.toLocaleString('en-US');
}

export function compact(value) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(value % 1000000 === 0 ? 0 : 2)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return `${value}`;
}

export function percent(value, total) {
  return `${Math.round((value / Math.max(1, total)) * 100)}%`;
}

export function ordinal(n) {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}
