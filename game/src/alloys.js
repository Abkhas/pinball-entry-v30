// The six alloy bays. One job: pay the printed alloy value once, reforge after, feed the Smith.

import { ALLOYS, ECONOMY } from './config.js';
import { money } from './format.js';
import { isLocked, allAlloys } from './state.js';
import { award, addIngots } from './scoring.js';
import { addPatience } from './smith.js';
import { addHeatPressure } from './heats.js';
import { refreshStand } from './quench.js';
import { popup, ring, spark, flash } from './effects.js';
import { reforgePayoff } from './table.js';

export function hitAlloy(g, index, x, y) {
  const run = g.run;
  if (run.phase !== 'play') return;
  const alloy = ALLOYS[index];
  if (isLocked(run, alloy)) {
    popup(g.effects, x, y, `${alloy.id} LOCKED`, '#8ad7ff', 17, `REACH HEAT ${alloy.unlock} TO FORGE`);
    spark(g.effects, x, y, 5, '#8ad7ff', g.random, 0.5);
    g.audio.sling();
    return;
  }
  const first = !run.alloyCollected[index];
  run.alloyHits[index] += 1;
  run.counts.alloyHits += 1;
  if (first) {
    run.alloyCollected[index] = true;
    const gained = award(g, 'alloy', alloy.value, `${alloy.id} ALLOY · ${money(alloy.value)}`, x, y, { color: alloy.color });
    addIngots(g, ECONOMY.alloyIngots, `${alloy.id} COLLECTED`, x, y - 46);
    popup(g.effects, x, y - 22, `${alloy.id} FORGED`, alloy.color, 16, `${money(alloy.value)} · +${ECONOMY.alloyIngots} INGOTS`);
    if (allAlloys(run) && !run.anvil.complete) {
      run.anvil.lit = true;
      popup(g.effects, 232, 402, 'ANVIL LIT', '#fff0b8', 26, 'ALL 6 ALLOYS · STRIKE 3× EACH MASTERWORK');
      ring(g.effects, 232, 436, '#fff0b8', 46);
      flash(g.effects, '#ffd15c', 0.25);
      g.audio.forge();
    }
    void gained;
  } else {
    const value = reforgePayoff(run.heatIndex);
    award(g, 'alloy', value, `${alloy.id} REFORGE · ${money(value)}`, x, y, { color: alloy.color });
    popup(g.effects, x, y - 20, `REFORGE ${money(value)}`, alloy.color, 17, `${alloy.id} · SMITH +1`);
  }
  addPatience(g, 580, 196);
  addHeatPressure(g, 1, x, y);
  refreshStand(g);
}
