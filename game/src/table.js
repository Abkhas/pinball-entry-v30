// The physical table. One job: where everything is and what a collision means.

import { HEATS } from './config.js';

const p = (x, y) => ({ x, y });

function polyline(points, kind, extra = {}) {
  const walls = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    walls.push({
      ax: points[i].x, ay: points[i].y,
      bx: points[i + 1].x, by: points[i + 1].y,
      kind, ...extra,
    });
  }
  return walls;
}

const outer = [
  ...polyline([
    p(64, 330), p(70, 262), p(96, 205), p(142, 158), p(205, 124), p(292, 103),
    p(400, 94), p(520, 91), p(650, 92), p(770, 96), p(872, 108), p(954, 132),
    p(1018, 168), p(1062, 218), p(1088, 282), p(1096, 340),
  ], 'wall', { e: 0.55, iron: true }),
  ...polyline([p(1096, 340), p(1096, 620), p(1040, 676), p(955, 705), p(858, 713)], 'wall', { e: 0.5, iron: true }),
  ...polyline([p(64, 620), p(120, 676), p(205, 705), p(300, 713)], 'wall', { e: 0.5, iron: true }),
  ...polyline([p(64, 330), p(64, 620)], 'wall', { e: 0.5, iron: true }),
  ...polyline([p(858, 713), p(740, 718)], 'wall', { e: 0.35 }),
  ...polyline([p(300, 713), p(420, 718)], 'wall', { e: 0.35 }),
];

// The two orbit lanes run up the walls; their inner rails end above the slingshots.
const lanes = [
  ...polyline([p(152, 272), p(152, 520), p(176, 552)], 'lane', { e: 0.45, iron: true }),
  ...polyline([p(1008, 272), p(1008, 520), p(984, 552)], 'lane', { e: 0.45, iron: true }),
];

const slingLeft = [p(330, 548), p(392, 646), p(300, 628)];
const slingRight = [p(830, 548), p(768, 646), p(860, 628)];
const slings = [
  ...polyline([slingLeft[0], slingLeft[1]], 'sling', { e: 0.92, side: 'left' }),
  ...polyline([slingLeft[1], slingLeft[2]], 'sling', { e: 0.9, side: 'left' }),
  ...polyline([slingLeft[2], slingLeft[0]], 'sling', { e: 0.9, side: 'left' }),
  ...polyline([slingRight[0], slingRight[1]], 'sling', { e: 0.92, side: 'right' }),
  ...polyline([slingRight[1], slingRight[2]], 'sling', { e: 0.9, side: 'right' }),
  ...polyline([slingRight[2], slingRight[0]], 'sling', { e: 0.9, side: 'right' }),
];

const plungerLane = [
  ...polyline([p(1188, 556), p(1188, 714)], 'metal', { e: 0.3, iron: true }),
  ...polyline([p(1236, 556), p(1236, 714)], 'metal', { e: 0.3, iron: true }),
  ...polyline([p(1188, 714), p(1236, 714)], 'metal', { e: 0.3, iron: true }),
  ...polyline([p(1236, 168), p(1188, 112), p(1100, 88)], 'metal', { e: 0.6, iron: true }),
];

export const TABLE = {
  outer,
  walls: [...outer, ...lanes, ...slings, ...plungerLane],
  slings,
  bumperDefs: [
    { x: 462, y: 366, r: 34, index: 0 },
    { x: 580, y: 334, r: 39, index: 1 },
    { x: 698, y: 366, r: 34, index: 2 },
  ],
  targetDefs: [
    { x: 320, y: 500, w: 50, h: 60, index: 0 },
    { x: 416, y: 481, w: 50, h: 60, index: 1 },
    { x: 512, y: 469, w: 50, h: 60, index: 2 },
    { x: 648, y: 469, w: 50, h: 60, index: 3 },
    { x: 744, y: 481, w: 50, h: 60, index: 4 },
    { x: 840, y: 500, w: 50, h: 60, index: 5 },
  ],
  anvil: { x: 232, y: 436, r: 42 },
  smith: { x: 580, y: 178, r: 84 },
  flippers: {
    left: { x: 430, y: 650, length: 112, radius: 12, rest: 0.38, up: -0.64, side: 'left' },
    right: { x: 730, y: 650, length: 112, radius: 12, rest: Math.PI - 0.38, up: Math.PI + 0.64, side: 'right' },
  },
  plunger: { x: 1212, y: 690, r: 12, top: 700, power: 0.62 },
  rail: { x: 1148, top: 236, bottom: 552, captureY: 505 },
  gate: { x: 1084, y: 505, r: 22 },
  ramps: [
    { x: 108, y: 330, r: 26, side: 'left' },
    { x: 1052, y: 330, r: 26, side: 'right' },
  ],
  outlanes: [
    { x: 126, y: 664, r: 22, side: 'left' },
    { x: 1034, y: 664, r: 22, side: 'right' },
  ],
  drain: { left: 496, right: 664, y: 722 },
  heatLamps: [
    { x: 424, y: 289 }, { x: 494, y: 280 }, { x: 564, y: 276 },
    { x: 634, y: 280 }, { x: 704, y: 289 },
  ],
  highScorePanel: { x: 700, y: 112, w: 196, h: 142 },
  wizardPanel: { x: 452, y: 604, w: 316, h: 42 },
};

export function bumperPayoff(heat) {
  return heat >= 2 ? 10000 : 8000;
}

export function slingPayoff(heat) {
  return heat >= 3 ? 9000 : 6000;
}

export function rampPayoff(heat) {
  return heat >= 4 ? 24000 : 18000;
}

export function reforgePayoff(heat) {
  return heat >= 3 ? 5000 : 2000;
}

export function heatName(index) {
  return HEATS[Math.min(index, HEATS.length - 1)].name;
}
