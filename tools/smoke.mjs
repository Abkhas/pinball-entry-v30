// Boot the table in headless Chrome, collect console errors, save one live screenshot.

import { connect } from './cdp.mjs';

const port = Number(process.argv[2] ?? 9223);
const url = process.argv[3] ?? 'http://127.0.0.1:8099/';
const out = process.argv[4] ?? 'shots/smoke.jpg';

const cdp = await connect(port);
await cdp.send('Runtime.enable');
await cdp.send('Log.enable');
await cdp.send('Page.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
await cdp.send('Page.navigate', { url });
await cdp.wait(2500);

const ready = await cdp.evaluate('window.__forgeReady === true');
const read = await cdp.evaluate('window.__forgeRead ? window.__forgeRead() : null');
console.log('ready:', ready);
console.log('read:', JSON.stringify(read, null, 2).slice(0, 3000));
const size = await cdp.shot(out);
console.log('saved', out, size, 'bytes');
console.log('errors:', cdp.errors.length ? cdp.errors : 'none');
cdp.socket.close();
process.exit(cdp.errors.length ? 1 : 0);
