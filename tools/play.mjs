// Play the table with real key events and dump the live snapshot (dev tool).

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

const read = async (tag) => {
  const state = await cdp.evaluate('window.__forgeRead()');
  console.log(tag, JSON.stringify({
    phase: state.phase,
    score: state.score,
    heat: state.heat,
    alloys: state.alloys,
    ingots: state.ingots,
    smith: state.smith.patience,
    anvil: state.anvil,
    quench: state.quench,
    balls: state.balls,
    ballSave: state.ballSave,
    lastEvent: state.lastEvent,
    ballsLeft: state.ballsLeft,
    fps: state.fps,
    ledger: { total: state.ledger.total, exact: state.ledger.exact },
  }));
  return state;
};

await read('title');
await cdp.tap('Enter', 80);
await cdp.wait(500);
await read('started');
await cdp.keyDown(' ');
await cdp.wait(700);
await cdp.keyUp(' ');
await cdp.wait(2500);
await read('launched');

for (let i = 0; i < 10; i += 1) {
  await cdp.tap(i % 2 ? '/' : 'z', 90);
  await cdp.wait(450);
}
await read('flipped');
await cdp.wait(4000);
await read('later');
const bytes = await cdp.shot('shots/play.jpg');
console.log('shot', bytes);
console.log('errors', cdp.errors.length ? cdp.errors : 'none');
cdp.socket.close();
