// The molten ingot ball. One job: hold its position, velocity and short trail.

export const BALL_RADIUS = 13;

export function createBall(x, y, options = {}) {
  return {
    x, y,
    vx: options.vx ?? 0,
    vy: options.vy ?? 0,
    r: BALL_RADIUS,
    held: options.held ?? false,
    onRail: false,
    active: true,
    extra: options.extra ?? false,
    turn: 0,
    trail: [],
    trailClock: 0,
    spin: 0,
    sparkClock: 0,
    cdBumper: [0, 0, 0],
    cdTarget: 0,
    cdAnvil: 0,
    cdSling: 0,
    cdRamp: 0,
    cdGate: 0,
  };
}

export function updateBallTrail(ball, dt) {
  ball.turn += (Math.hypot(ball.vx, ball.vy) / 260) * dt;
  ball.trailClock += dt;
  if (ball.onRail) return;
  if (ball.trailClock >= 0.012) {
    ball.trailClock = 0;
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 18) ball.trail.shift();
  } else if (ball.trail.length) {
    const last = ball.trail[ball.trail.length - 1];
    last.x += (ball.x - last.x) * 0.2;
    last.y += (ball.y - last.y) * 0.2;
  }
}
