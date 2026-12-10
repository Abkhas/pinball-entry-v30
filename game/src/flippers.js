// The two flippers. One job: swing on input and expose their moving capsules.

import { approach } from './geometry.js';
import { TABLE } from './table.js';

export function createFlippers() {
  const make = (config) => ({
    ...config,
    angle: config.rest,
    omega: 0,
    energy: 0,
  });
  return {
    left: make(TABLE.flippers.left),
    right: make(TABLE.flippers.right),
  };
}

export function updateFlippers(flippers, input, dt) {
  for (const side of ['left', 'right']) {
    const flipper = flippers[side];
    const pressed = side === 'left' ? input.left : input.right;
    const target = pressed ? flipper.up : flipper.rest;
    const speed = pressed ? 15.5 : 8.5;
    const previous = flipper.angle;
    flipper.angle = approach(flipper.angle, target, speed * dt);
    flipper.omega = (flipper.angle - previous) / dt;
    flipper.energy = pressed ? Math.min(1, flipper.energy + dt * 8) : Math.max(0, flipper.energy - dt * 6);
  }
}

export function flipperTip(flipper) {
  return {
    x: flipper.x + Math.cos(flipper.angle) * flipper.length,
    y: flipper.y + Math.sin(flipper.angle) * flipper.length,
  };
}
