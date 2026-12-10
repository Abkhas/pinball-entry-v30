// Vector and collision helpers. One job: closest points and reflections.

export const clamp = (value, low, high) => (value < low ? low : value > high ? high : value);
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;

export function closestOnSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq === 0) return { x: ax, y: ay, t: 0 };
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0, 1);
  return { x: ax + dx * t, y: ay + dy * t, t };
}

/** Circle against a wall segment: the push-out normal and penetration depth, or null. */
export function circleSegment(x, y, radius, ax, ay, bx, by) {
  const point = closestOnSegment(x, y, ax, ay, bx, by);
  const dx = x - point.x;
  const dy = y - point.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= radius) return null;
  if (distance < 0.0001) {
    const nx = -(by - ay);
    const ny = bx - ax;
    const length = Math.hypot(nx, ny) || 1;
    return { nx: nx / length, ny: ny / length, depth: radius, x: point.x, y: point.y };
  }
  return { nx: dx / distance, ny: dy / distance, depth: radius - distance, x: point.x, y: point.y };
}

/** Circle against an axis-aligned rectangle, returning the contact side too. */
export function circleRect(x, y, radius, left, top, right, bottom) {
  const cx = clamp(x, left, right);
  const cy = clamp(y, top, bottom);
  let dx = x - cx;
  let dy = y - cy;
  const distance = Math.hypot(dx, dy);
  if (distance >= radius) return null;
  if (distance > 0.0001) {
    return { nx: dx / distance, ny: dy / distance, depth: radius - distance, x: cx, y: cy };
  }
  const overlaps = [x - left, right - x, y - top, bottom - y];
  const least = Math.min(...overlaps);
  if (least === overlaps[0]) return { nx: -1, ny: 0, depth: radius + least, x: left, y };
  if (least === overlaps[1]) return { nx: 1, ny: 0, depth: radius + least, x: right, y };
  if (least === overlaps[2]) return { nx: 0, ny: -1, depth: radius + least, x, y: top };
  return { nx: 0, ny: 1, depth: radius + least, x, y: bottom };
}

/** Reflect a velocity about a normal, with restitution, keeping a little tangential energy. */
export function reflect(vx, vy, nx, ny, restitution) {
  const along = vx * nx + vy * ny;
  const tx = vx - along * nx;
  const ty = vy - along * ny;
  return { vx: tx * 0.985 - along * restitution * nx, vy: ty * 0.985 - along * restitution * ny };
}

export function approach(value, target, delta) {
  if (value < target) return Math.min(value + delta, target);
  return Math.max(value - delta, target);
}
