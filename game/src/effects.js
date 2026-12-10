// Cosmetic feedback. One job: sparks, popups, rings and shake, updated and expired here.

import { range } from './rng.js';

export function createEffects() {
  return { particles: [], popups: [], rings: [], shake: 0, flash: 0, flashColor: '#ffb45e' };
}

export function spark(effects, x, y, count, color, random, power = 1) {
  for (let i = 0; i < count; i += 1) {
    const angle = range(random, 0, Math.PI * 2);
    const speed = range(random, 60, 380) * power;
    effects.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40 * power,
      life: range(random, 0.25, 0.75),
      max: 0.75,
      size: range(random, 1.6, 4.4),
      color,
      streak: range(random, 2, 5),
    });
  }
  if (effects.particles.length > 360) effects.particles.splice(0, effects.particles.length - 360);
}

export function popup(effects, x, y, text, color = '#ffe9c4', size = 22, sub = '') {
  effects.popups.push({ x, y, text, sub, color, size, life: 1.25, max: 1.25 });
  if (effects.popups.length > 24) effects.popups.shift();
}

export function ring(effects, x, y, color, radius = 20) {
  effects.rings.push({ x, y, radius, color, life: 0.5, max: 0.5 });
  if (effects.rings.length > 20) effects.rings.shift();
}

export function shake(effects, amount) {
  effects.shake = Math.min(18, effects.shake + amount);
}

export function flash(effects, color, amount = 0.35) {
  effects.flash = Math.max(effects.flash, amount);
  effects.flashColor = color;
}

export function updateEffects(effects, dt) {
  for (let i = effects.particles.length - 1; i >= 0; i -= 1) {
    const particle = effects.particles[i];
    particle.life -= dt;
    if (particle.life <= 0) {
      effects.particles.splice(i, 1);
      continue;
    }
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 520 * dt;
    particle.vx *= 0.985;
  }
  for (let i = effects.popups.length - 1; i >= 0; i -= 1) {
    const item = effects.popups[i];
    item.life -= dt;
    item.y -= 34 * dt;
    if (item.life <= 0) effects.popups.splice(i, 1);
  }
  for (let i = effects.rings.length - 1; i >= 0; i -= 1) {
    const item = effects.rings[i];
    item.life -= dt;
    item.radius += 220 * dt;
    if (item.life <= 0) effects.rings.splice(i, 1);
  }
  effects.shake = Math.max(0, effects.shake - dt * 40);
  effects.flash = Math.max(0, effects.flash - dt * 1.6);
}

export function combo(effects, x, y, random) {
  spark(effects, x, y, 8, '#ffd15c', random, 0.8);
  ring(effects, x, y, '#ffc247', 18);
}
