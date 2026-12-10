// Balls and game flow. One job: launch, save, drain, buy and multiball.

import { BALL_SAVE_SECONDS, BALLS_PER_GAME, ECONOMY } from './config.js';
import { createBall } from './ball.js';
import { resetForNewGame } from './state.js';
import { TABLE } from './table.js';
import { popup, flash } from './effects.js';

export function startGame(g) {
  const run = g.run;
  resetForNewGame(run);
  g.balls.length = 0;
  run.ballNumber = 1;
  run.ballSave = BALL_SAVE_SECONDS;
  spawnBall(g, { held: true });
  g.plungerCharge = 0;
  run.lastEvent = 'HOLD SPACE TO CHARGE · RELEASE TO FORGE THE BALL';
}

function spawnBall(g, options = {}) {
  const ball = createBall(TABLE.plunger.x, TABLE.plunger.y, options);
  g.balls.push(ball);
  return ball;
}

export function launch(g) {
  const run = g.run;
  if (run.phase !== 'play') return false;
  const held = g.balls.find((ball) => ball.held && !ball.onRail);
  if (!held) return false;
  held.held = false;
  // The plunger fires the ingot up the right chute; it enters high on the right and arcs inward.
  held.x = 982;
  held.y = 248;
  held.vx = -300 - 120 * Math.min(1, g.plungerCharge);
  held.vy = 40 + 60 * Math.min(1, g.plungerCharge);
  held.trail.length = 0;
  run.ballSave = BALL_SAVE_SECONDS;
  run.lastEvent = 'INGOT AWAY · FLIP WITH Z AND /';
  popup(g.effects, 982, 288, 'FORGED', '#ffd15c', 22, 'MOLTEN INGOT IN PLAY');
  g.audio.launch();
  flash(g.effects, '#ffb45e', 0.16);
  g.plungerCharge = 0;
  return true;
}

function respawn(g, auto = true) {
  spawnBall(g, { held: true });
  g.plungerCharge = auto ? 1 : 0;
  if (auto) {
    g.autoLaunch = 0.7;
  }
}

export function drain(g, ball) {
  const run = g.run;
  if (!ball.active) return;
  ball.active = false;
  ball.onRail = false;
  const index = g.balls.indexOf(ball);
  if (index >= 0) g.balls.splice(index, 1);
  if (run.phase !== 'play') return;
  const remaining = g.balls.filter((item) => item.active && !item.onRail).length;
  if (remaining > 0) {
    popup(g.effects, 580, 700, 'BALL LOST', '#ff9f3d', 20, `${remaining} STILL BURNING`);
    run.lastEvent = `BALL LOST · ${remaining} STILL BURNING`;
    g.effects.shake = Math.min(18, g.effects.shake + 5);
    g.audio.drain();
    return;
  }
  if (run.ballSave > 0) {
    run.ballSave = 0;
    popup(g.effects, 580, 690, 'BALL SAVED', '#8dff9e', 28, 'THE FORGE GIVES IT BACK');
    run.lastEvent = 'BALL SAVED · AUTOMATIC RELAUNCH';
    g.audio.forge();
    respawn(g, true);
    return;
  }
  g.balls.length = 0;
  if (run.ballsLeft > 1) {
    run.ballsLeft -= 1;
    run.ballNumber += 1;
    run.outlane.left = false;
    run.outlane.right = false;
    popup(g.effects, 580, 690, `BALL ${run.ballNumber}`, '#ffd15c', 26, `${run.ballsLeft} INGOTS LEFT`);
    run.lastEvent = `BALL ${run.ballNumber} · ${run.ballsLeft} REMAIN`;
    g.audio.drain();
    respawn(g, true);
    return;
  }
  run.ballsLeft = 0;
  run.phase = 'over';
  run.endedAt = performance.now();
  run.best = Math.max(run.best, run.score);
  popup(g.effects, 580, 400, 'THE FORGE COOLS', '#ffb45e', 40, 'PRESS ENTER TO RE-HEAT');
  run.lastEvent = 'GAME OVER · PRESS ENTER';
  g.audio.drain();
}

export function buyExtraBall(g) {
  const run = g.run;
  if (run.phase !== 'play') return false;
  if (run.ingots < ECONOMY.extraBall) {
    popup(g.effects, 980, 640, `NEED ${ECONOMY.extraBall} INGOTS`, '#ff9f3d', 18, `YOU HAVE ${run.ingots}`);
    return false;
  }
  run.ingots -= ECONOMY.extraBall;
  run.ballsLeft += 1;
  run.extraBalls += 1;
  run.lastEvent = `EXTRA BALL BOUGHT · ${ECONOMY.extraBall} INGOTS`;
  popup(g.effects, 980, 600, 'EXTRA BALL', '#8dff9e', 24, `−${ECONOMY.extraBall} INGOTS`);
  g.audio.buy();
  return true;
}

export function spawnExtraBalls(g) {
  const run = g.run;
  if (run.phase !== 'play') return;
  for (let i = 0; i < 2; i += 1) {
    const ball = createBall(560 + i * 44, 310 + i * 12, {
      vx: i === 0 ? -320 : 300,
      vy: 260,
      extra: true,
    });
    ball.trail.length = 0;
    g.balls.push(ball);
  }
  run.lastEvent = 'MULTIBALL · 3 INGOTS IN THE FORGE';
  popup(g.effects, 580, 380, 'MULTIBALL', '#fff0b8', 30, '3 BALLS · EVERY SHOT 5×');
  g.audio.wizard();
}

export function ballsInPlay(g) {
  return g.balls.filter((ball) => ball.active && !ball.held && !ball.onRail).length;
}

export { BALLS_PER_GAME };
