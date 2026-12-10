// The Quench Rail. One job: a ball rides a cooling ingot while its printed value decays.

import { QUENCH, PAYOFFS } from './config.js';
import { money } from './format.js';
import { award } from './scoring.js';
import { popup, spark, ring, flash } from './effects.js';

export function quenchStart(run) {
  return run.heatIndex >= 4 ? QUENCH.sunforgeStart : QUENCH.start;
}

export function quenchFloor(run) {
  return run.heatIndex >= 3 ? QUENCH.magmaFloor : QUENCH.floor;
}

export function quenchStartValue(run) {
  return run.heatIndex >= 4 ? QUENCH.sunforgeStart : QUENCH.start;
}

export function valueAt(run, t) {
  const start = quenchStartValue(run);
  const floor = quenchFloor(run);
  const raw = start + (floor - start) * Math.min(1, t / QUENCH.seconds);
  return Math.max(floor, Math.round(raw / 100) * 100);
}

export function refreshStand(g) {
  const run = g.run;
  run.quench.stand = quenchStartValue(run);
  run.quench.standT = 0;
}

export function stepQuench(g, dt) {
  const run = g.run;
  const q = run.quench;
  if (q.cooldown > 0) q.cooldown = Math.max(0, q.cooldown - dt);
  if (q.mode === 'idle' || q.mode === 'cooled') {
    q.standT = Math.min(QUENCH.seconds, q.standT + dt);
    q.stand = valueAt(run, q.standT);
  }
  if (q.mode !== 'riding') return;
  q.t = Math.min(QUENCH.seconds, q.t + dt);
  q.value = valueAt(run, q.t);
  if (q.t >= QUENCH.seconds) {
    q.mode = 'cooled';
    q.value = quenchFloor(run);
    popup(g.effects, 1148, 470, 'INGOT COOLED', '#8ad7ff', 22, `E BANK ${money(q.value)} · R RE-HEAT 5 INGOTS`);
    g.audio.quench();
  }
}

export function captureBall(g, ball) {
  const run = g.run;
  const q = run.quench;
  if (run.phase !== 'play' || q.mode !== 'idle' || q.cooldown > 0) return false;
  ball.onRail = true;
  ball.vx = 0;
  ball.vy = 0;
  ball.trail.length = 0;
  q.mode = 'riding';
  q.t = 0;
  q.value = quenchStartValue(run);
  q.rides += 1;
  ball.x = 1148;
  ball.y = 320;
  run.lastEvent = `QUENCH RAIL · ${money(q.value)} RIDING`;
  popup(g.effects, 1148, 430, 'RAIL CAPTURE', '#6fd7ff', 20, `${money(q.value)} · DECAYING`);
  spark(g.effects, 1148, 505, 18, '#6fd7ff', g.random, 1.1);
  ring(g.effects, 1148, 505, '#6fd7ff', 26);
  flash(g.effects, '#6fd7ff', 0.18);
  g.audio.quench();
  return true;
}

function release(g, fromX = 1046) {
  const run = g.run;
  const ball = g.balls.find((item) => item.onRail);
  if (!ball) {
    run.quench.mode = 'idle';
    return;
  }
  ball.onRail = false;
  ball.active = true;
  ball.x = fromX;
  ball.y = 505;
  ball.vx = -240;
  ball.vy = 130;
  ball.trail.length = 0;
  run.quench.mode = 'idle';
  run.quench.cooldown = 1.4;
  run.quench.t = 0;
  refreshStand(g);
}

export function bankQuench(g) {
  const run = g.run;
  const q = run.quench;
  if (q.mode !== 'riding' && q.mode !== 'cooled') return false;
  const value = Math.max(quenchFloor(run), Math.round(q.value / 100) * 100);
  award(g, 'quench', value, q.mode === 'cooled' ? 'QUENCH RAIL · FLOOR BANK' : 'QUENCH RAIL · BANKED', 1148, 470, {
    color: '#6fd7ff',
    noSunforge: true,
  });
  run.counts.quenches += 1;
  q.banked += value;
  run.lastEvent = `QUENCHED ${money(value)} · RAIL EMPTY`;
  popup(g.effects, 1148, 400, 'QUENCHED', '#6fd7ff', 26, `${money(value)} BANKED`);
  flash(g.effects, '#6fd7ff', 0.32);
  release(g);
  return true;
}

export function reheat(g) {
  const run = g.run;
  const q = run.quench;
  if (q.mode !== 'riding' && q.mode !== 'cooled') {
    popup(g.effects, 1148, 440, 'RAIL EMPTY', '#b9aca3', 16, 'CAPTURE A BALL FIRST');
    return false;
  }
  if (run.ingots < QUENCH.reheatCost) {
    popup(g.effects, 1148, 440, `NEED ${QUENCH.reheatCost} INGOTS`, '#ff9f3d', 17, `YOU HAVE ${run.ingots}`);
    return false;
  }
  run.ingots -= QUENCH.reheatCost;
  run.counts.reheat += 1;
  q.mode = 'riding';
  q.t = 0;
  q.value = quenchStartValue(run);
  run.lastEvent = `RE-HEATED · ${money(q.value)} ON THE RAIL`;
  popup(g.effects, 1148, 430, 'RE-HEATED', '#ffd15c', 21, `−5 INGOTS · ${money(q.value)}`);
  spark(g.effects, 1148, 505, 20, '#ffb45e', g.random, 1.2);
  g.audio.forge();
  return true;
}

export function railOfferText(run) {
  const q = run.quench;
  if (q.mode === 'riding') return { label: 'RIDING · E QUENCH', value: q.value, color: '#6fd7ff' };
  if (q.mode === 'cooled') return { label: 'COOLED · E BANK · R REHEAT 5', value: q.value, color: '#8ad7ff' };
  return { label: 'STANDING OFFER · RIDE THE RAIL', value: q.stand, color: '#ffd15c' };
}

export function quenchPayouts(run) {
  return {
    start: money(quenchStart(run)),
    floor: money(quenchFloor(run)),
    seconds: QUENCH.seconds,
    reheatCost: QUENCH.reheatCost,
    wizard: PAYOFFS.wizardMultiplier,
  };
}
