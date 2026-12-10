// Every point goes through award(). One job: add points to the score and the ledger together,
// so the proof screen always sums exactly to the total.

import { PAYOFFS } from './config.js';
import { money } from './format.js';
import { popup, spark, ring, shake } from './effects.js';

const SOUNDS = {
  bumper: 'bump',
  sling: 'sling',
  ramp: 'ramp',
  alloy: 'target',
  heat: 'heat',
  anvil: 'anvil',
  smith: 'smith',
  quench: 'quench',
  sunforge: 'target',
};

export function award(g, category, base, label, x, y, options = {}) {
  const run = g.run;
  if (run.phase !== 'play' || base <= 0) return 0;
  const multiplier = run.wizard.active ? PAYOFFS.wizardMultiplier : 1;
  const amount = Math.round(base * multiplier);
  run.score += amount;
  run.ledger[category] = (run.ledger[category] ?? 0) + amount;
  if (run.buckets[category]) {
    run.buckets[category][amount] = (run.buckets[category][amount] ?? 0) + 1;
  }
  let sunforge = 0;
  if (run.heatIndex >= 4 && category !== 'sunforge' && !options.noSunforge) {
    sunforge = PAYOFFS.sunforge;
    run.score += sunforge;
    run.ledger.sunforge += sunforge;
    if (run.buckets.sunforge) {
      run.buckets.sunforge[sunforge] = (run.buckets.sunforge[sunforge] ?? 0) + 1;
    }
  }
  const total = amount + sunforge;
  run.receipt.unshift({ label, amount: total, score: run.score, category });
  if (run.receipt.length > 6) run.receipt.pop();
  run.shotLog.unshift({
    label,
    amount: total,
    multiplier,
    score: run.score,
    time: performance.now(),
  });
  if (run.shotLog.length > 40) run.shotLog.pop();
  const size = total >= 100000 ? 30 : total >= 25000 ? 24 : 18;
  popup(g.effects, x, y, `+${money(total)}`, options.color ?? '#ffe9c4', size, label);
  spark(g.effects, x, y, total >= 100000 ? 16 : 7, options.color ?? '#ffc247', g.random, total >= 100000 ? 1.4 : 0.8);
  ring(g.effects, x, y, options.color ?? '#ffc247', 14);
  if (total >= 250000) shake(g.effects, 6);
  g.audio[SOUNDS[category] ?? 'target']();
  return total;
}

export function addIngots(g, amount, reason, x, y) {
  const run = g.run;
  run.ingots += amount;
  if (reason) popup(g.effects, x, y, `+${amount} INGOT${amount === 1 ? '' : 'S'}`, '#ffd15c', 17, reason);
}
