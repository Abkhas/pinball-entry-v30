// The five heats. One job: pressure in, heat advances out, with their printed payoff.

import { HEATS, ECONOMY, PAYOFFS } from './config.js';
import { money } from './format.js';
import { addIngots, award } from './scoring.js';
import { ring, shake, flash } from './effects.js';
import { refreshStand } from './quench.js';
import { checkWizard } from './wizard.js';

export function addHeatPressure(g, amount, _x, _y) {
  const run = g.run;
  if (run.phase !== 'play' || run.heatIndex >= HEATS.length - 1) return;
  run.pressure += amount;
  while (run.pressure >= run.pressureNeed && run.heatIndex < HEATS.length - 1) {
    run.pressure -= run.pressureNeed;
    run.heatIndex += 1;
    run.heatReached = Math.max(run.heatReached, run.heatIndex);
    run.counts.heatAdvances += 1;
    addIngots(g, ECONOMY.heatIngots, 'HEAT ADVANCE', 760, 300);
    award(g, 'heat', PAYOFFS.heatStep, `HEAT ${run.heatIndex + 1} · ${HEATS[run.heatIndex].name}`, 580, 286, { color: HEATS[run.heatIndex].color, noSunforge: run.heatIndex < 4 });
    run.lastEvent = `HEAT ${run.heatIndex + 1} ${HEATS[run.heatIndex].name} · ${HEATS[run.heatIndex].payoff}`;
    ring(g.effects, 580, 270, HEATS[run.heatIndex].color, 40);
    flash(g.effects, HEATS[run.heatIndex].color, 0.28);
    shake(g.effects, 3);
    refreshStand(g);
    checkWizard(g);
  }
}

export function heatRule(heatIndex) {
  return HEATS[heatIndex].payoff;
}

export function heatPillText(run) {
  const heat = HEATS[run.heatIndex];
  return `HEAT ${run.heatIndex + 1}/5 · ${heat.name}`;
}

export function pressureText(run) {
  if (run.heatIndex >= HEATS.length - 1) return 'SUNFORGE · EVERY HIT +5,000';
  return `FORGE PRESSURE ${run.pressure}/${run.pressureNeed} · ${money(PAYOFFS.heatStep)} + 3 INGOTS`;
}
