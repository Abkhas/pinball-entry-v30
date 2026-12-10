// Minimal Chrome DevTools Protocol client for headless capture (dev tool, not shipped).
// One job: open a page, press real keys, read the game's read-only snapshot, save a screenshot.

import { writeFileSync } from 'node:fs';

export async function connect(port = 9223) {
  const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const page = targets.find((target) => target.type === 'page');
  if (!page) throw new Error('no page target');
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let nextId = 1;
  const pending = new Map();
  const events = [];
  const errors = [];
  socket.addEventListener('message', (message) => {
    const data = JSON.parse(message.data);
    if (data.id) {
      const waiter = pending.get(data.id);
      if (!waiter) return;
      pending.delete(data.id);
      if (data.error) waiter.reject(new Error(`${waiter.method}: ${data.error.message}`));
      else waiter.resolve(data.result);
      return;
    }
    events.push(data);
    if (data.method === 'Runtime.exceptionThrown') {
      errors.push(`EXCEPTION ${data.params.exceptionDetails.text} ${data.params.exceptionDetails.exception?.description ?? ''}`);
    }
    if (data.method === 'Runtime.consoleAPICalled' && data.params.type === 'error') {
      errors.push(`CONSOLE ${data.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' ')}`);
    }
    if (data.method === 'Log.entryAdded' && data.params.entry.level === 'error') {
      errors.push(`LOG ${data.params.entry.text}`);
    }
  });
  const send = (method, params = {}) => {
    const id = nextId;
    nextId += 1;
    const promise = new Promise((resolve, reject) => pending.set(id, { resolve, reject, method }));
    socket.send(JSON.stringify({ id, method, params }));
    return promise;
  };
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const KEYS = {
    Enter: { code: 'Enter', vk: 13 },
    ' ': { code: 'Space', vk: 32 },
    z: { code: 'KeyZ', vk: 90 },
    x: { code: 'KeyX', vk: 88 },
    '/': { code: 'Slash', vk: 191 },
    '?': { code: 'Slash', vk: 191, shift: true },
    e: { code: 'KeyE', vk: 69 },
    r: { code: 'KeyR', vk: 82 },
    b: { code: 'KeyB', vk: 66 },
    p: { code: 'KeyP', vk: 80 },
    m: { code: 'KeyM', vk: 77 },
  };
  const keyDown = async (key) => {
    const spec = KEYS[key];
    if (!spec) throw new Error(`unknown key ${key}`);
    await send('Input.dispatchKeyEvent', {
      type: 'rawKeyDown',
      key,
      code: spec.code,
      windowsVirtualKeyCode: spec.vk,
      nativeVirtualKeyCode: spec.vk,
      modifiers: spec.shift ? 8 : 0,
    });
  };
  const keyUp = async (key) => {
    const spec = KEYS[key];
    await send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key,
      code: spec.code,
      windowsVirtualKeyCode: spec.vk,
      nativeVirtualKeyCode: spec.vk,
      modifiers: spec.shift ? 8 : 0,
    });
  };
  const tap = async (key, hold = 40) => {
    await keyDown(key);
    await wait(hold);
    await keyUp(key);
  };
  const shot = async (path, quality = 88) => {
    const result = await send('Page.captureScreenshot', {
      format: 'jpeg',
      quality,
      fromSurface: true,
      captureBeyondViewport: false,
      clip: { x: 0, y: 0, width: 1280, height: 800, scale: 1 },
    });
    const bytes = Buffer.from(result.data, 'base64');
    writeFileSync(path, bytes);
    return bytes.length;
  };
  return { socket, send, wait, evaluate, keyDown, keyUp, tap, shot, errors, events };
}
