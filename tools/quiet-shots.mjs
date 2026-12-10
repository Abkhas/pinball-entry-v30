// Capture a few quiet late-game frames in the still-live session (dev tool).

import { connect } from './cdp.mjs';

const cdp = await connect(9223);
await cdp.send('Runtime.enable');
await cdp.send('Log.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
await cdp.evaluate(`document.getElementById('game').focus()`);

await cdp.tap('p', 60);
await cdp.wait(1300);

for (let i = 1; i <= 4; i += 1) {
  const s = await cdp.evaluate('window.__forgeRead()');
  if (s.phase === 'over') break;
  const ball = s.balls.find((b) => !b.onRail);
  if (ball?.held) {
    await cdp.keyDown(' ');
    await cdp.wait(650);
    await cdp.keyUp(' ');
  }
  await cdp.wait(1200);
  const bytes = await cdp.shot(`shots/live/quiet-${i}.jpg`, 86);
  const t = await cdp.evaluate('window.__forgeRead()');
  console.log(i, bytes, JSON.stringify({ score: t.score, heat: t.heat, alloys: t.alloys, smith: t.smith, anvil: t.anvil, ball: t.ball, phase: t.phase }));
}
console.log('errors', cdp.errors.length ? cdp.errors : 'none');
cdp.socket.close();
