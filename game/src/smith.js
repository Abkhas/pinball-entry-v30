// The Master Smith. One job: patience climbs on every alloy hit, and 12/12 pays the grand prize.

import { PAYOFFS, SMITH, ECONOMY } from './config.js';
import { award, addIngots } from './scoring.js';
import { popup, ring, shake, flash } from './effects.js';
import { checkWizard } from './wizard.js';

export function addPatience(g, _x, _y) {
  const run = g.run;
  run.smith.patience += 1;
  const stage = SMITH.stages.reduce((best, item) => (run.smith.patience >= item.at ? item : best), SMITH.stages[0]);
  run.smith.stage = SMITH.stages.indexOf(stage);
  if (run.smith.patience >= SMITH.patience) {
    run.smith.patience = 0;
    run.smith.forges += 1;
    run.counts.smithForges += 1;
    addIngots(g, ECONOMY.smithIngots, 'SMITH SATISFIED', 580, 180);
    award(g, 'smith', PAYOFFS.smithGrand, 'THE MASTER SMITH · GRAND MASTERWORK', 580, 190, { color: '#fff0b8' });
    popup(g.effects, 580, 236, 'GRAND MASTERWORK', '#fff0b8', 26, 'PATIENCE 12/12');
    ring(g.effects, 580, 178, '#fff0b8', 60);
    shake(g.effects, 12);
    flash(g.effects, '#ffd15c', 0.5);
    checkWizard(g);
  } else {
    popup(g.effects, 580, 240, `SMITH ${run.smith.patience}/12`, '#ffd15c', 15, '+1 PATIENCE');
  }
}

export function smithFace(run) {
  const patience = run.smith.patience;
  if (patience >= 11) return 'FURIOUS';
  if (patience >= 8) return 'GRIN';
  if (patience >= 4) return 'STERN';
  return 'CALM';
}
