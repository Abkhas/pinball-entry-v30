// FORGEFIRE entry point. One job: boot the table, take real input, step the world, draw it.

import { STEP, BALLS_PER_GAME } from './config.js';
import { createRun } from './state.js';
import { createFlippers, updateFlippers } from './flippers.js';
import { createEffects, updateEffects, spark } from './effects.js';
import { createAudio } from './audio.js';
import { createRandom } from './rng.js';
import { buildStaticTable } from './table-art.js';
import { stepPhysics } from './physics.js';
import { drawScene } from './render.js';
import { startGame, launch, buyExtraBall, spawnExtraBalls } from './ballflow.js';
import { stepQuench, bankQuench, reheat } from './quench.js';
import { stepWizard } from './wizard.js';
import { buildLedger } from './ledger.js';
import { updateBallTrail } from './ball.js';
import { TABLE } from './table.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const staticCanvas = buildStaticTable();

const g = {
  run: createRun(),
  balls: [],
  flippers: createFlippers(),
  input: { left: false, right: false, space: false },
  effects: createEffects(),
  audio: createAudio(),
  random: createRandom(1969),
  plungerCharge: 0,
  autoLaunch: 0,
  ledgerOpen: false,
  clock: 0,
  steps: 0,
  fps: 0,
  spawnExtraBalls: null,
};
g.spawnExtraBalls = () => spawnExtraBalls(g);

function heldBall() {
  return g.balls.find((ball) => ball.active && ball.held && !ball.onRail);
}

function activeBalls() {
  return g.balls.filter((ball) => ball.active);
}

function beginRun() {
  startGame(g);
  g.ledgerOpen = false;
  g.autoLaunch = 0;
  g.run.lastEvent = 'HOLD SPACE TO CHARGE · RELEASE TO FORGE THE BALL';
}

function doLaunch(charge = 1) {
  if (g.ledgerOpen) return;
  if (g.run.phase !== 'play') return;
  if (!heldBall()) return;
  g.plungerCharge = charge;
  if (launch(g)) {
    g.plungerCharge = 0;
  }
}

function doQuench() {
  if (g.ledgerOpen) return;
  if (g.run.phase !== 'play') return;
  bankQuench(g);
}

function doReheat() {
  if (g.ledgerOpen) return;
  if (g.run.phase !== 'play') return;
  reheat(g);
}

function nudgeStuckBall(ball, dt) {
  if (ball.held || ball.onRail || !ball.active) {
    ball.slowFor = 0;
    return;
  }
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed < 45 && ball.y < 620) {
    ball.slowFor = (ball.slowFor ?? 0) + dt;
    if (ball.slowFor > 2.4) {
      ball.vx += (g.random() > 0.5 ? 1 : -1) * (120 + g.random() * 90);
      ball.vy = -260 - g.random() * 80;
      ball.slowFor = 0;
      spark(g.effects, ball.x, ball.y, 6, '#ffb45e', g.random, 0.7);
      g.run.lastEvent = 'THE FORGE NUDGES THE INGOT LOOSE';
    }
  } else {
    ball.slowFor = 0;
  }
}

function update(dt) {
  g.clock += dt;
  g.steps += 1;
  const run = g.run;
  updateEffects(g.effects, dt);
  updateFlippers(g.flippers, g.input, dt);
  if (run.phase !== 'play') return;

  if (g.ledgerOpen) return;

  if (run.ballSave > 0) run.ballSave = Math.max(0, run.ballSave - dt);
  if (run.quench.cooldown > 0) run.quench.cooldown = Math.max(0, run.quench.cooldown - dt);

  const held = heldBall();
  if (held) {
    if (g.input.space && g.autoLaunch <= 0) {
      g.plungerCharge = Math.min(1, g.plungerCharge + dt * 1.6);
    }
    if (g.autoLaunch > 0) {
      g.autoLaunch -= dt;
      g.plungerCharge = Math.min(1, g.plungerCharge + dt * 2.4);
      if (g.autoLaunch <= 0) doLaunch(1);
    }
  }

  stepPhysics(g, dt);
  stepQuench(g, dt);
  stepWizard(g, dt);

  for (const ball of g.balls) {
    updateBallTrail(ball, dt);
    nudgeStuckBall(ball, dt);
  }

  // Keep the arena warm: moving ingots cast the odd spark.
  for (const ball of activeBalls()) {
    if (ball.held || ball.onRail) continue;
    ball.sparkClock = (ball.sparkClock ?? 0) + dt;
    if (ball.sparkClock > 0.09 && Math.hypot(ball.vx, ball.vy) > 220) {
      ball.sparkClock = 0;
      spark(g.effects, ball.x, ball.y, 1, '#ffb45e', g.random, 0.32);
    }
  }
}

const keys = new Set();

function keyDown(event) {
  const key = event.key;
  if (key === ' ' || key === 'Spacebar' || key === 'Enter' || key === 'ArrowLeft' || key === 'ArrowRight') {
    event.preventDefault();
  }
  if (event.repeat) return;
  keys.add(key);

  if (key === 'Enter') {
    if (g.run.phase === 'title' || g.run.phase === 'over') {
      beginRun();
    } else if (heldBall()) {
      g.autoLaunch = 0;
      doLaunch(1);
    } else if (g.run.phase === 'play' && !g.ledgerOpen) {
      g.run.lastEvent = 'INGOT IN PLAY · FLIP WITH Z AND /';
    }
    return;
  }

  if (key === ' ') {
    g.input.space = true;
    if (g.run.phase === 'title' || g.run.phase === 'over') {
      event.preventDefault();
      beginRun();
      return;
    }
    if (heldBall()) {
      g.plungerCharge = 0.05;
      g.autoLaunch = 0;
    }
    return;
  }

  if (key === 'z' || key === 'Z' || key === 'ArrowLeft') {
    if (!g.input.left) g.audio.sling();
    g.input.left = true;
    return;
  }
  if (key === '?' || key === '/' || key === 'ArrowRight') {
    if (!g.input.right) g.audio.sling();
    g.input.right = true;
    return;
  }
  if (key === 'e' || key === 'E') {
    doQuench();
    return;
  }
  if (key === 'r' || key === 'R') {
    doReheat();
    return;
  }
  if (key === 'b' || key === 'B') {
    if (g.run.phase === 'play' && !g.ledgerOpen) buyExtraBall(g);
    return;
  }
  if (key === 'p' || key === 'P') {
    if (g.run.phase === 'play' || g.run.phase === 'over') {
      g.ledgerOpen = !g.ledgerOpen;
      if (g.ledgerOpen) {
        g.audio.bump();
        g.run.lastEvent = 'PROOF LEDGER OPEN · P TO RETURN';
      }
    }
    return;
  }
  if (key === 'm' || key === 'M') {
    const muted = g.audio.toggle();
    g.run.lastEvent = muted ? 'SOUND MUTED' : 'SOUND ON';
  }
}

function keyUp(event) {
  const key = event.key;
  keys.delete(key);
  if (key === ' ') {
    g.input.space = false;
    if (g.run.phase === 'play' && heldBall() && !g.ledgerOpen) {
      doLaunch(Math.max(0.2, g.plungerCharge));
    }
  }
  if (key === 'z' || key === 'Z' || key === 'ArrowLeft') g.input.left = false;
  if (key === '?' || key === '/' || key === 'ArrowRight') g.input.right = false;
}

function blur() {
  g.input.left = false;
  g.input.right = false;
  g.input.space = false;
}

window.addEventListener('keydown', keyDown);
window.addEventListener('keyup', keyUp);
window.addEventListener('blur', blur);
canvas.addEventListener('pointerdown', () => {
  canvas.focus();
});

let last = performance.now();
let accumulator = 0;
let statusClock = 0;

function frame(now) {
  const real = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  const dt = real || STEP;
  g.fps = g.fps * 0.94 + (1 / Math.max(0.0001, dt)) * 0.06;
  accumulator += dt;
  let guard = 0;
  while (accumulator >= STEP && guard < 12) {
    update(STEP);
    accumulator -= STEP;
    guard += 1;
  }
  if (guard >= 12) accumulator = 0;
  if (g.run.phase !== 'play') updateEffects(g.effects, dt);
  drawScene(ctx, g, staticCanvas, now / 1000);

  statusClock += dt;
  if (statusClock > 0.8) {
    statusClock = 0;
    const run = g.run;
    status.textContent = run.phase === 'title'
      ? 'FORGEFIRE title screen. Press Enter to forge.'
      : `Score ${run.score.toLocaleString('en-US')}. Heat ${run.heatIndex + 1}, ${run.alloyCollected.filter(Boolean).length} of 6 alloys. ${run.ballsLeft} balls left.`;
  }
  requestAnimationFrame(frame);
}

// A read-only snapshot for headless capture and for anyone inspecting the table.
// Nothing here can change the run.
window.__forgeRead = function forgeRead() {
  const run = g.run;
  const ledger = buildLedger(run);
  const ball = g.balls.find((item) => item.active && !item.held && !item.onRail)
    ?? g.balls.find((item) => item.active)
    ?? null;
  return {
    phase: run.phase,
    score: run.score,
    heat: run.heatIndex + 1,
    heatName: run.heatIndex >= 0 ? run.heatIndex : null,
    pressure: run.pressure,
    pressureNeed: run.pressureNeed,
    alloys: run.alloyCollected.slice(),
    alloyHits: run.alloyHits.slice(),
    ingots: run.ingots,
    smith: { ...run.smith },
    anvil: { ...run.anvil },
    quench: { ...run.quench },
    wizard: { ...run.wizard },
    ballNumber: run.ballNumber,
    ballsLeft: run.ballsLeft,
    ballSave: run.ballSave,
    balls: g.balls.filter((item) => item.active).map((item) => ({
      x: Math.round(item.x),
      y: Math.round(item.y),
      vx: Math.round(item.vx),
      vy: Math.round(item.vy),
      held: item.held,
      onRail: item.onRail,
    })),
    ball: ball ? { x: Math.round(ball.x), y: Math.round(ball.y) } : null,
    ledger: {
      lines: ledger.lines.map((line) => ({ label: line.label, amount: line.amount, detail: line.detail })),
      total: ledger.total,
      exact: ledger.exact,
    },
    lastEvent: run.lastEvent,
    lastShot: run.shotLog[0] ?? null,
    steps: g.steps,
    fps: Math.round(g.fps),
    ledgerOpen: g.ledgerOpen,
    plunge: g.plungerCharge,
    table: {
      gate: { ...TABLE.gate },
      rail: { ...TABLE.rail },
      drainY: TABLE.drain.y,
      ballsPerGame: BALLS_PER_GAME,
    },
    keys: [...keys],
  };
};

window.__forgeReady = true;
requestAnimationFrame(frame);
