// The Masterwork Anvil. One job: three strikes per tier, DAGGER then SWORD then CROWN.

import { MASTERWORKS, ECONOMY, PAYOFFS } from './config.js';
import { money } from './format.js';
import { award, addIngots } from './scoring.js';
import { addHeatPressure } from './heats.js';
import { checkWizard } from './wizard.js';
import { popup, ring, spark, shake, flash } from './effects.js';

export function hitAnvil(g) {
  const run = g.run;
  if (run.phase !== 'play') return;
  const anvil = run.anvil;
  anvil.strikes += 1;
  run.counts.anvilStrikes += 1;
  award(g, 'anvil', PAYOFFS.anvil, 'ANVIL STRIKE · 5,000', 232, 410, { color: '#ffd15c' });
  if (!anvil.lit || anvil.complete) {
    popup(g.effects, 232, 458, anvil.complete ? 'MASTERWORKS COMPLETE' : 'ANVIL DARK', '#b9aca3', 16,
      anvil.complete ? 'THE SMITH BOWS' : 'LIGHT ALL 6 ALLOYS');
    spark(g.effects, 232, 436, 6, '#ffb45e', g.random, 0.6);
    addHeatPressure(g, 1, 232, 436);
    return;
  }
  anvil.progress += 1;
  const work = MASTERWORKS[anvil.tier];
  if (anvil.progress >= work.hits) {
    anvil.progress = 0;
    anvil.tier += 1;
    run.counts.masterworks += 1;
    award(g, 'anvil', work.value, `${work.name} FORGED · ${money(work.value)}`, 232, 420, { color: '#fff0b8' });
    addIngots(g, ECONOMY.masterworkIngots, `${work.name} FORGED`, 232, 380);
    popup(g.effects, 232, 388, `${work.name} FORGED`, '#fff0b8', 25, `${money(work.value)} · +${ECONOMY.masterworkIngots} INGOTS`);
    ring(g.effects, 232, 436, '#fff0b8', 52);
    shake(g.effects, 7);
    flash(g.effects, '#ffd15c', 0.35);
    g.audio.forge();
    if (anvil.tier >= MASTERWORKS.length) {
      anvil.complete = true;
      anvil.lit = false;
      popup(g.effects, 232, 340, '3/3 MASTERWORKS', '#fff0b8', 22, 'DAGGER · SWORD · CROWN COMPLETE');
      checkWizard(g);
    } else {
      popup(g.effects, 232, 340, `NEXT: ${MASTERWORKS[anvil.tier].name}`, '#ffd15c', 17, `${money(MASTERWORKS[anvil.tier].value)} · 3 STRIKES`);
    }
  } else {
    popup(g.effects, 232, 458, `${work.name} ${anvil.progress}/${work.hits}`, '#ffd15c', 17, `NEXT +${money(work.value)}`);
    spark(g.effects, 232, 436, 10, '#ffc247', g.random, 0.9);
  }
  addHeatPressure(g, 1, 232, 436);
}

export function currentWork(run) {
  if (run.anvil.complete) return null;
  return MASTERWORKS[run.anvil.tier];
}

export function anvilStatus(run) {
  const anvil = run.anvil;
  if (anvil.complete) return { text: '3/3 MASTERWORKS COMPLETE', pips: 13, next: 'ALL FORGED', value: 0 };
  const work = MASTERWORKS[anvil.tier];
  return {
    text: `${work.name} ${anvil.progress}/${work.hits} STRIKES`,
    pips: anvil.tier * 3 + anvil.progress,
    next: work.name,
    value: work.value,
    lit: anvil.lit,
    hint: anvil.lit ? 'STRIKE THE ANVIL' : 'COLLECT ALL 6 ALLOYS',
  };
}
