// Ball physics. One job: move the ingot and decide what it struck.

import { TABLE, bumperPayoff, slingPayoff, rampPayoff } from './table.js';
import { circleSegment, circleRect, reflect, closestOnSegment, clamp } from './geometry.js';
import { award } from './scoring.js';
import { hitAlloy } from './alloys.js';
import { hitAnvil } from './masterworks.js';
import { addHeatPressure } from './heats.js';
import { captureBall, refreshStand } from './quench.js';
import { drain } from './ballflow.js';
import { popup, spark, ring, shake } from './effects.js';
import { MAX_BALL_SPEED } from './config.js';
import { money } from './format.js';

const GRAVITY = 1820;
const SUBSTEPS = 3;

function bump(g, ball, nx, ny, restitution, minimum) {
  const along = ball.vx * nx + ball.vy * ny;
  if (along < 0) {
    const bounced = reflect(ball.vx, ball.vy, nx, ny, restitution);
    ball.vx = bounced.vx;
    ball.vy = bounced.vy;
  }
  const outward = ball.vx * nx + ball.vy * ny;
  if (outward < minimum) {
    ball.vx += nx * (minimum - outward);
    ball.vy += ny * (minimum - outward);
  }
}

function walls(g, ball) {
  for (const wall of TABLE.walls) {
    const hit = circleSegment(ball.x, ball.y, ball.r + 0.5, wall.ax, wall.ay, wall.bx, wall.by);
    if (!hit) continue;
    ball.x += hit.nx * hit.depth;
    ball.y += hit.ny * hit.depth;
    let restitution = wall.e ?? 0.5;
    if (wall.kind === 'sling') restitution = 0.98;
    bump(g, ball, hit.nx, hit.ny, restitution, wall.kind === 'sling' ? 520 : 0);
    if (wall.kind === 'sling' && ball.cdSling <= 0) {
      const payoff = slingPayoff(g.run.heatIndex);
      award(g, 'sling', payoff, `${wall.side === 'left' ? 'LEFT' : 'RIGHT'} SLING · ${money(payoff)}`, hit.x, hit.y - 8, { color: '#ff9f3d' });
      spark(g.effects, hit.x, hit.y, 9, '#ffb45e', g.random, 1.1);
      ball.cdSling = 0.14;
      addHeatPressure(g, 1, hit.x, hit.y);
    }
  }
}

function bumpers(g, ball) {
  for (const bumper of TABLE.bumperDefs) {
    const dx = ball.x - bumper.x;
    const dy = ball.y - bumper.y;
    const distance = Math.hypot(dx, dy);
    const reach = bumper.r + ball.r;
    if (distance >= reach) continue;
    const nx = distance > 0.001 ? dx / distance : 0;
    const ny = distance > 0.001 ? dy / distance : -1;
    ball.x = bumper.x + nx * (reach + 0.4);
    ball.y = bumper.y + ny * (reach + 0.4);
    bump(g, ball, nx, ny, 0.55, 690);
    if (ball.cdBumper[bumper.index] <= 0) {
      const payoff = bumperPayoff(g.run.heatIndex);
      award(g, 'bumper', payoff, `POP ${bumper.index + 1} · ${money(payoff)}`, bumper.x, bumper.y - 30, { color: '#ffb45e' });
      ring(g.effects, bumper.x, bumper.y, '#ffb45e', bumper.r);
      ball.cdBumper[bumper.index] = 0.16;
      addHeatPressure(g, 1, bumper.x, bumper.y);
    }
  }
}

function targets(g, ball) {
  for (const target of TABLE.targetDefs) {
    const left = target.x - target.w / 2;
    const top = target.y - target.h / 2;
    const hit = circleRect(ball.x, ball.y, ball.r, left, top, left + target.w, top + target.h);
    if (!hit) continue;
    ball.x += hit.nx * (hit.depth + 0.5);
    ball.y += hit.ny * (hit.depth + 0.5);
    // A bay is a standup face, not a pocket: kick the ingot clear so it cannot farm one card.
    bump(g, ball, hit.nx, hit.ny, 0.55, 420);
    if (ball.cdTarget <= 0) {
      hitAlloy(g, target.index, target.x, top - 4);
      ball.cdTarget = 0.55;
    }
  }
}

function anvil(g, ball) {
  const anvilDef = TABLE.anvil;
  const dx = ball.x - anvilDef.x;
  const dy = ball.y - anvilDef.y;
  const distance = Math.hypot(dx, dy);
  const reach = anvilDef.r + ball.r;
  if (distance >= reach) return;
  const nx = distance > 0.001 ? dx / distance : 0;
  const ny = distance > 0.001 ? dy / distance : -1;
  ball.x = anvilDef.x + nx * (reach + 0.5);
  ball.y = anvilDef.y + ny * (reach + 0.5);
  bump(g, ball, nx, ny, 0.62, 330);
  if (ball.cdAnvil <= 0) {
    hitAnvil(g);
    ball.cdAnvil = 0.38;
    shake(g.effects, 2);
  }
}

function flippers(g, ball) {
  for (const side of ['left', 'right']) {
    const flipper = g.flippers[side];
    const tipX = flipper.x + Math.cos(flipper.angle) * flipper.length;
    const tipY = flipper.y + Math.sin(flipper.angle) * flipper.length;
    const point = closestOnSegment(ball.x, ball.y, flipper.x, flipper.y, tipX, tipY);
    const dx = ball.x - point.x;
    const dy = ball.y - point.y;
    const distance = Math.hypot(dx, dy);
    const reach = ball.r + flipper.radius;
    if (distance >= reach) continue;
    const nx = distance > 0.001 ? dx / distance : 0;
    const ny = distance > 0.001 ? dy / distance : -1;
    ball.x += nx * (reach - distance + 0.4);
    ball.y += ny * (reach - distance + 0.4);
    const rx = point.x - flipper.x;
    const ry = point.y - flipper.y;
    const surfaceVx = -flipper.omega * ry;
    const surfaceVy = flipper.omega * rx;
    const relativeVx = ball.vx - surfaceVx;
    const relativeVy = ball.vy - surfaceVy;
    const along = relativeVx * nx + relativeVy * ny;
    const pressed = side === 'left' ? g.input.left : g.input.right;
    if (along < 0) {
      const restitution = pressed ? 0.42 : 0.22;
      ball.vx -= (1 + restitution) * along * nx;
      ball.vy -= (1 + restitution) * along * ny;
    }
    if (pressed) {
      const push = clamp(Math.abs(flipper.omega) * 18, 0, 240);
      ball.vx += nx * push;
      ball.vy += ny * push;
      spark(g.effects, point.x, point.y, 2, '#ffd15c', g.random, 0.5);
    }
  }
}

function sensors(g, ball) {
  const run = g.run;
  // Orbit ramp rollovers.
  for (const ramp of TABLE.ramps) {
    if (ball.cdRamp > 0) break;
    const dx = ball.x - ramp.x;
    const dy = ball.y - ramp.y;
    if (Math.hypot(dx, dy) > ramp.r + ball.r || ball.vy > -90) continue;
    const payoff = rampPayoff(run.heatIndex);
    award(g, 'ramp', payoff, `${ramp.side === 'left' ? 'LEFT' : 'RIGHT'} FORGE RAMP · ${money(payoff)}`, ramp.x, ramp.y, { color: '#ffd15c' });
    popup(g.effects, ramp.x, ramp.y - 26, 'FORGE RAMP', '#ffe9c4', 16, `${money(payoff)} · PRESSURE +2`);
    addHeatPressure(g, 2, ramp.x, ramp.y);
    refreshStand(g);
    ball.cdRamp = 0.9;
    ball.vy -= 60;
    g.audio.ramp();
  }
  // Quench rail intake.
  if (ball.cdGate <= 0 && ball.x > 1036 && ball.y > 468 && ball.y < 540) {
    const dx = ball.x - TABLE.gate.x;
    const dy = ball.y - TABLE.gate.y;
    if (Math.hypot(dx, dy) < TABLE.gate.r + ball.r) {
      if (captureBall(g, ball)) {
        ball.cdGate = 1;
      }
    }
  }
  // Outlane kickbacks, once per side per ball.
  for (const lane of TABLE.outlanes) {
    if (run.outlane[lane.side]) continue;
    const dx = ball.x - lane.x;
    const dy = ball.y - lane.y;
    if (Math.hypot(dx, dy) > lane.r + ball.r) continue;
    run.outlane[lane.side] = true;
    ball.vy = -1500;
    ball.vx = lane.side === 'left' ? 420 : -420;
    popup(g.effects, lane.x, lane.y - 30, 'KICKBACK', '#8dff9e', 20, `${lane.side.toUpperCase()} OUTLANE SAVED`);
    ring(g.effects, lane.x, lane.y, '#8dff9e', 22);
    run.lastEvent = `${lane.side.toUpperCase()} OUTLANE KICKBACK USED`;
    g.audio.forge();
  }
}

export function stepPhysics(g, dt) {
  const run = g.run;
  if (run.phase !== 'play') return;
  const h = dt / SUBSTEPS;
  for (const ball of g.balls) {
    if (!ball.active || ball.held || ball.onRail) continue;
    ball.cdBumper = ball.cdBumper.map((value) => Math.max(0, value - dt));
    ball.cdTarget = Math.max(0, ball.cdTarget - dt);
    ball.cdAnvil = Math.max(0, ball.cdAnvil - dt);
    ball.cdSling = Math.max(0, ball.cdSling - dt);
    ball.cdRamp = Math.max(0, ball.cdRamp - dt);
    ball.cdGate = Math.max(0, ball.cdGate - dt);
    for (let step = 0; step < SUBSTEPS; step += 1) {
      ball.vy += GRAVITY * h;
      ball.vx *= 0.9993;
      ball.x += ball.vx * h;
      ball.y += ball.vy * h;
      walls(g, ball);
      bumpers(g, ball);
      targets(g, ball);
      anvil(g, ball);
      flippers(g, ball);
      sensors(g, ball);
      if (ball.onRail || !ball.active) break;
      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > MAX_BALL_SPEED) {
        ball.vx = (ball.vx / speed) * MAX_BALL_SPEED;
        ball.vy = (ball.vy / speed) * MAX_BALL_SPEED;
      }
      if (ball.y > TABLE.drain.y || ball.x < 26 || ball.x > 1254) {
        drain(g, ball);
        break;
      }
    }
  }
  g.balls = g.balls.filter((ball) => ball.active || ball.onRail);
}

export function createBallExtras(ball) {
  ball.cdBumper = [0, 0, 0];
  ball.cdTarget = 0;
  ball.cdAnvil = 0;
  ball.cdSling = 0;
  ball.cdRamp = 0;
  ball.cdGate = 0;
  return ball;
}
