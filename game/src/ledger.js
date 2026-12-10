// Proof arithmetic. One job: turn the run ledger into lines that sum exactly to the score.

import { money } from './format.js';
import { ALLOYS, MASTERWORKS, HEATS } from './config.js';
import { HIGH_SCORES } from './config.js';

export const LEDGER_ROWS = [
  { key: 'bumper', label: 'POP BUMPERS', unit: 'POP' },
  { key: 'sling', label: 'SLINGSHOTS', unit: 'SLING' },
  { key: 'ramp', label: 'FORGE RAMPS', unit: 'RAMP' },
  { key: 'alloy', label: 'ALLOY BAYS', unit: 'ALLOY' },
  { key: 'heat', label: 'HEAT ADVANCES', unit: 'HEAT' },
  { key: 'anvil', label: 'MASTERWORK ANVIL', unit: 'ANVIL' },
  { key: 'smith', label: 'THE MASTER SMITH', unit: 'SMITH' },
  { key: 'quench', label: 'QUENCH RAIL', unit: 'BANK' },
  { key: 'sunforge', label: 'SUNFORGE BONUS', unit: 'HIT' },
];

export function arithmetic(bucket, total) {
  if (!bucket) return `= ${money(total)}`;
  const entries = Object.entries(bucket)
    .map(([value, count]) => ({ value: Number(value), count }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.value - a.value);
  if (!entries.length) return `= ${money(total)}`;
  const shown = entries.slice(0, 4);
  const hidden = entries.slice(4);
  const parts = shown.map((entry) => `${entry.count}×${money(entry.value)}`);
  let detail = parts.join(' + ');
  if (hidden.length) {
    const hiddenAmount = hidden.reduce((sum, entry) => sum + entry.value * entry.count, 0);
    const hiddenCount = hidden.reduce((sum, entry) => sum + entry.count, 0);
    detail += ` + ${hiddenCount} HITΣ ${money(hiddenAmount)}`;
  }
  const computed = entries.reduce((sum, entry) => sum + entry.value * entry.count, 0);
  const tail = computed === total ? `${detail} = ${money(total)}` : `${detail} = ${money(computed)} ≠ ${money(total)}`;
  return tail;
}

export function buildLedger(run) {
  const lines = LEDGER_ROWS.map((row) => ({
    ...row,
    amount: run.ledger[row.key] ?? 0,
    detail: arithmetic(run.buckets[row.key], run.ledger[row.key] ?? 0),
  }));
  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  return { lines, total, exact: total === run.score };
}

export function highScoreRows(run) {
  const rows = [...HIGH_SCORES.map((row) => ({ ...row, you: false }))];
  rows.push({ name: 'YOU', score: run.score, you: true });
  rows.sort((a, b) => b.score - a.score || (a.you ? -1 : 1));
  const youIndex = rows.findIndex((row) => row.you);
  return { rows, youIndex, chasing: rows[0]?.you ? null : rows[0] };
}

export function ladderSummary(run) {
  return {
    heats: HEATS.map((heat, index) => ({
      name: heat.name,
      done: index <= run.heatIndex,
      current: index === run.heatIndex,
      payoff: heat.payoff,
    })),
    alloys: ALLOYS.map((alloy, index) => ({
      name: alloy.id,
      done: run.alloyCollected[index],
      value: alloy.value,
    })),
    masterworks: MASTERWORKS.map((work, index) => ({
      name: work.name,
      done: index < run.anvil.tier,
      current: index === run.anvil.tier && !run.anvil.complete,
      value: work.value,
      progress: index === run.anvil.tier ? run.anvil.progress : 0,
    })),
  };
}
