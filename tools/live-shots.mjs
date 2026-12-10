// Record a live session: real key play, periodic 1280x800 JPEGs plus state snapshots (dev tool).

import { connect } from './cdp.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('shots/live', { recursive: true });
const cdp = await connect(9223);
await cdp.send('Runtime.enable');
await cdp.send('Log.enable');
await cdp.send('Page.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
await cdp.send('Page.navigate', { url: 'http://127.0.0.1:8123/' });
await cdp.wait(1500);
await cdp.evaluate(`document.getElementById('game').focus()`);

const read = () => cdp.evaluate('window.__forgeRead()');
const shot = async (name) => {
  const bytes = await cdp.shot(`shots/live/${name}.jpg`, 86);
  const s = await read();
  const state = {
    bytes,
    phase: s.phase,
    score: s.score,
    heat: s.heat,
    heatIndex: s.heatIndex,
    alloys: s.alloys,
    alloyHits: s.alloyHits,
    ingots: s.ingots,
    smith: s.smith,
    anvil: s.anvil,
    quench: s.quench,
    wizard: s.wizard,
    balls: s.ballsLeft,
    ball: s.ball,
    ledger: s.ledger,
    lastEvent: s.lastEvent,
    highs: s.highs,
  };
  writeFileSync(`shots/live/${name}.json`, JSON.stringify(state, null, 1));
  console.log(name, bytes, JSON.stringify({ score: s.score, heat: s.heat, alloys: s.alloys, smith: s.smith.patience, anvil: s.anvil, ball: s.ball, ledger: s.ledger.total, exact: s.ledger.exact }));
};

await cdp.tap('Enter', 80);
await cdp.wait(400);
await cdp.keyDown(' ');
await cdp.wait(650);
await cdp.keyUp(' ');
await cdp.wait(300);

const end = Date.now() + Number(process.argv[2] ?? 240) * 1000;
let n = 0;
let lastShot = 0;
while (Date.now() < end) {
  const s = await read();
  if (s.phase === 'over') {
    console.log('GAME OVER');
    break;
  }
  if (s.phase === 'play') {
    const ball = s.balls.find((b) => !b.onRail);
    if (ball && ball.held) {
      await cdp.keyDown(' ');
      await cdp.wait(520 + Math.random() * 380);
      await cdp.keyUp(' ');
      await cdp.wait(100);
    } else if (ball) {
      const falling = ball.vy > -40;
      if (ball.x > 330 && ball.x < 590 && ball.y > 575 && falling) {
        await cdp.keyDown('z');
        await cdp.wait(110);
        await cdp.keyUp('z');
      } else if (ball.x > 620 && ball.x < 880 && ball.y > 575 && falling) {
        await cdp.keyDown('/');
        await cdp.wait(110);
        await cdp.keyUp('/');
      }
    }
  }
  if (Date.now() - lastShot > 4000) {
    lastShot = Date.now();
    n += 1;
    await shot(`live-${String(n).padStart(2, '0')}`);
  }
  await cdp.wait(60);
}
await cdp.tap('p', 60);
await cdp.wait(300);
await shot('ledger');
console.log('errors', cdp.errors.length ? cdp.errors : 'none');
cdp.socket.close();
