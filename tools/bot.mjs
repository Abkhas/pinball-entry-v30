// Adaptive live-play harness: real key events only, snapshot every few seconds (dev tool).

import { connect } from './cdp.mjs';

const cdp = await connect(9223);
await cdp.send('Runtime.enable');
await cdp.send('Log.enable');
await cdp.send('Page.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
await cdp.send('Page.navigate', { url: 'http://127.0.0.1:8123/' });
await cdp.wait(1600);
await cdp.evaluate(`document.getElementById('game').focus()`);

const read = () => cdp.evaluate('window.__forgeRead()');
const press = async (key, ms) => {
  await cdp.keyDown(key);
  await cdp.wait(ms);
  await cdp.keyUp(key);
};

await cdp.tap('Enter', 80);
await cdp.wait(400);
await cdp.keyDown(' ');
await cdp.wait(650);
await cdp.keyUp(' ');

let heldFor = { z: 0, '/': 0 };
const end = Date.now() + Number(process.argv[2] ?? 180) * 1000;
let lastLog = 0;
while (Date.now() < end) {
  const s = await read();
  if (s.phase === 'over') {
    console.log('GAME OVER', JSON.stringify(s.score));
    break;
  }
  if (s.phase === 'play') {
    const ball = s.balls.find((b) => !b.onRail);
    if (ball && ball.held) {
      await cdp.keyDown(' ');
      await cdp.wait(500 + Math.random() * 350);
      await cdp.keyUp(' ');
      await cdp.wait(120);
      continue;
    }
    if (ball) {
      const falling = ball.vy > -40;
      const leftReady = ball.x > 330 && ball.x < 590 && ball.y > 575 && falling;
      const rightReady = ball.x > 620 && ball.x < 880 && ball.y > 575 && falling;
      if (leftReady) {
        await cdp.keyDown('z');
        await cdp.wait(110);
        await cdp.keyUp('z');
      } else if (rightReady) {
        await cdp.keyDown('/');
        await cdp.wait(110);
        await cdp.keyUp('/');
      }
    }
  }
  const now = Date.now();
  if (now - lastLog > 10000) {
    lastLog = now;
    const s2 = await read();
    console.log('t', Math.round((end - now) / 1000), JSON.stringify({
      phase: s2.phase, score: s2.score, heat: s2.heat, alloys: s2.alloys, ingots: s2.ingots,
      smith: s2.smith, anvil: s2.anvil, balls: s2.ballsLeft, exact: s2.ledger.exact,
      x: s2.balls[0]?.x, y: s2.balls[0]?.y, lastEvent: s2.lastEvent,
    }));
  }
  await cdp.wait(70);
}
const s = await read();
console.log('FINAL', JSON.stringify({
  phase: s.phase, score: s.score, heat: s.heat, alloys: s.alloys, alloyHits: s.alloyHits,
  ingots: s.ingots, smith: s.smith, anvil: s.anvil, quench: s.quench, wizard: s.wizard,
  ballsLeft: s.ballsLeft, ledger: s.ledger.total, exact: s.ledger.exact,
}));
console.log('errors', cdp.errors.length ? cdp.errors : 'none');
cdp.socket.close();
