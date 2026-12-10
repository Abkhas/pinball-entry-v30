// The Grand Forge Wizard. One job: all 5 heats + 6 alloys + 3 masterworks starts 60s of 5x multiball.

import { PAYOFFS } from './config.js';
import { allAlloys } from './state.js';
import { popup, ring, flash, shake } from './effects.js';

export function wizardRequirements(run) {
  return {
    heats: run.heatReached >= 4,
    alloys: allAlloys(run),
    masterworks: run.anvil.complete,
  };
}

export function checkWizard(g) {
  const run = g.run;
  if (run.wizard.started || run.phase !== 'play') return false;
  const need = wizardRequirements(run);
  if (!need.heats || !need.alloys || !need.masterworks) return false;
  run.wizard.started = true;
  run.wizard.active = true;
  run.wizard.t = PAYOFFS.wizardSeconds;
  run.lastEvent = 'GRAND FORGE · 60 SECONDS · EVERY SHOT 5×';
  popup(g.effects, 580, 330, 'GRAND FORGE', '#fff0b8', 42, '60 SECONDS · EVERY SHOT PAYS 5×');
  ring(g.effects, 580, 340, '#fff0b8', 70);
  flash(g.effects, '#ffd15c', 0.6);
  shake(g.effects, 14);
  g.audio.wizard();
  g.spawnExtraBalls?.();
  return true;
}

export function stepWizard(g, dt) {
  const run = g.run;
  if (!run.wizard.active) return;
  run.wizard.t = Math.max(0, run.wizard.t - dt);
  if (run.wizard.t <= 0) {
    run.wizard.active = false;
    run.lastEvent = 'GRAND FORGE ENDED · MULTIBALL STILL LIVE';
    popup(g.effects, 580, 330, 'GRAND FORGE ENDED', '#ffb45e', 26, 'SCORE IT WHILE THE BALLS LAST');
    g.audio.heat();
  }
}
