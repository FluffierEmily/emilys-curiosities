// Scripted playtest in headless Microsoft Edge over the DevTools protocol.
// It sends real key, mouse, and multi-touch events and reads the game state from `window.__xmasGame`.
// Start the dev server first. Usage: node process/tools/playtest-cdp.mjs <absolute output folder>
// The result is printed as JSON, and the screenshots go to the output folder.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const outDir = process.argv[2];
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9377;
const URL_GAME = 'http://localhost:5173/xmas-game/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = spawn(EDGE, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${outDir}/edge-profile`,
  '--no-first-run',
  '--window-size=1280,720',
  'about:blank',
]);

let ws;
let nextId = 1;
const pending = new Map();
const consoleErrors = [];
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500));
  return r.result.value;
};
const key = (type, code, k, vk) =>
  send('Input.dispatchKeyEvent', { type, code, key: k, windowsVirtualKeyCode: vk });
const touch = (type, points) => send('Input.dispatchTouchEvent', { type, touchPoints: points });
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.data, 'base64'));
};
const state = () => ev('window.__xmasGame ? window.__xmasGame.state() : null');
const input = () => ev('window.__xmasGame ? window.__xmasGame.input() : null');
const raf = () =>
  ev(`new Promise((res) => { let n = 0; const t0 = performance.now();
    const f = () => { n++; performance.now() - t0 < 2000 ? requestAnimationFrame(f) : res(Math.round(n / 2)); };
    requestAnimationFrame(f); })`);
const metrics = (width, height, dpr, mobile) =>
  send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile });
const canvasFill = () =>
  ev(`(() => { const c = document.querySelector('canvas').getBoundingClientRect();
    return { canvas: [c.left, c.top, c.width, c.height], win: [innerWidth, innerHeight], dpr: devicePixelRatio,
      scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight] }; })()`);
const tap = async (x, y, id) => {
  await touch('touchStart', [{ x, y, id }]);
  await sleep(60);
  await touch('touchEnd', []);
};
const moved = (a, b) => Math.round(Math.hypot(b.playerX - a.playerX, b.playerY - a.playerY));
// The dash is a double tap on the left half. A single tap and two slow taps must not dash.
const dashChecks = async (x, y) => {
  const r = {};
  let a = await state();
  await tap(x, y, 21);
  await sleep(600);
  let b = await state();
  r.singleTap = { charges: [a.dashCharges, b.dashCharges], moved: moved(a, b) };
  a = b;
  await tap(x, y, 22);
  await sleep(500);
  await tap(x, y, 23);
  await sleep(600);
  b = await state();
  r.slowTaps = { charges: [a.dashCharges, b.dashCharges], moved: moved(a, b) };
  await sleep(400);
  a = await state();
  await tap(x, y, 24);
  await sleep(100);
  await tap(x, y, 25);
  await sleep(350);
  b = await state();
  r.doubleTap = { charges: [a.dashCharges, b.dashCharges], moved: moved(a, b) };
  await sleep(3200);
  return r;
};
const play = async () => {
  await ev(`document.querySelector('button').click()`);
  await sleep(1200);
};

const out = {};
try {
  let target;
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(250);
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      target = list.find((t) => t.type === 'page');
    } catch {
      // Browser not up yet.
    }
  }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
      else p.resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description ?? ''));
    } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
      consoleErrors.push(msg.params.type + ': ' + msg.params.args.map((a) => a.value ?? a.description).join(' '));
    }
  });
  await send('Runtime.enable');
  await send('Page.enable');

  // ---- Desktop, 1280 by 720 ----
  await metrics(1280, 720, 1, false);
  await send('Page.navigate', { url: URL_GAME });
  await sleep(2500);
  await play();
  out.desktop = { visibility: await ev('document.visibilityState'), rafFps: await raf(), view: await canvasFill() };
  const d0 = await state();
  await key('keyDown', 'KeyD', 'd', 68);
  await sleep(1000);
  const d1 = await state();
  out.desktop.moveRight = { x0: d0.playerX, x1: d1.playerX, input: await input() };
  await key('keyDown', 'Space', ' ', 32);
  await sleep(40);
  await key('keyUp', 'Space', ' ', 32);
  await sleep(300);
  const d2 = await state();
  out.desktop.dash = { chargesBefore: d1.dashCharges, chargesAfter: d2.dashCharges, dx: d2.playerX - d1.playerX, walkWouldBe: 60 * 0.34 };
  await key('keyUp', 'KeyD', 'd', 68);
  await sleep(200);
  const c0 = await state();
  await key('keyDown', 'ShiftLeft', 'Shift', 16);
  await sleep(1500);
  const c1 = await state();
  await key('keyUp', 'ShiftLeft', 'Shift', 16);
  await sleep(100);
  const c2 = await state();
  out.desktop.curl = { before: c0.curled, held: c1.curled, charge: c1.curlCharge, after: c2.curled, burstTimer: c2.burstTimer };
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 640, y: 200 });
  await sleep(60);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 640, y: 210 });
  await sleep(300);
  const aimNow = await input();
  await sleep(2200);
  const aimLater = await input();
  out.desktop.mouseAim = { now: [aimNow.aimX, aimNow.aimY], after2s: [aimLater.aimX, aimLater.aimY] };
  // A curl that starts in the middle of a dash waits for the dash to end.
  await sleep(3200);
  await key('keyDown', 'KeyD', 'd', 68);
  await sleep(300);
  await key('keyDown', 'Space', ' ', 32);
  await sleep(50);
  await key('keyDown', 'ShiftLeft', 'Shift', 16);
  await sleep(30);
  const m1 = await state();
  await sleep(400);
  const m2 = await state();
  await key('keyUp', 'Space', ' ', 32);
  await key('keyUp', 'ShiftLeft', 'Shift', 16);
  out.desktop.curlDuringDash = { curledAt80ms: m1.curled, chargesAt80ms: m1.dashCharges, curledAt480ms: m2.curled };
  await ev('window.__xmasGame.stress(150)');
  await sleep(4000);
  out.desktop.stress = { fps: await ev('window.__xmasGame.fps()'), frame: await ev('window.__xmasGame.frame()'), rafFps: await raf(), enemies: (await state()).enemies };
  await key('keyUp', 'KeyD', 'd', 68);
  await shot('desktop-stress');

  // ---- Phone, 390 by 844 at 3 device pixels per CSS pixel, real touch events ----
  await metrics(390, 844, 3, true);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.navigate', { url: URL_GAME });
  await sleep(2500);
  await shot('phone-portrait-title');
  await touch('touchStart', [{ x: 195, y: 422, id: 9 }]);
  await touch('touchEnd', []);
  await sleep(300);
  if (!(await state())) await play();
  await sleep(800);
  const p = { view: await canvasFill(), state0: await state() };
  p.dashPortrait = await dashChecks(100, 600);
  await touch('touchStart', [{ x: 100, y: 700, id: 1 }]);
  await touch('touchMove', [{ x: 140, y: 700, id: 1 }]);
  await touch('touchStart', [{ x: 140, y: 700, id: 1 }, { x: 300, y: 700, id: 2 }]);
  await touch('touchMove', [{ x: 140, y: 700, id: 1 }, { x: 300, y: 660, id: 2 }]);
  await sleep(500);
  p.both = await input();
  p.sticks = await ev('window.__xmasGame.sticks()');
  await shot('phone-portrait-two-thumbs');
  await touch('touchMove', [{ x: 140, y: 700, id: 1 }, { x: 260, y: 700, id: 2 }]);
  await sleep(200);
  p.aimMovedOnly = await input();
  await touch('touchEnd', [{ x: 260, y: 700, id: 2 }]);
  await sleep(200);
  p.moveEndedOnly = await input();
  await touch('touchStart', [{ x: 260, y: 700, id: 2 }, { x: 100, y: 600, id: 3 }]);
  await touch('touchMove', [{ x: 260, y: 700, id: 2 }, { x: 100, y: 560, id: 3 }]);
  await sleep(300);
  p.newMoveWhileAim = await input();
  // Third touch on the curl button, found from the debug handle's view scale.
  await touch('touchStart', [{ x: 260, y: 700, id: 2 }, { x: 100, y: 560, id: 3 }, { x: 30, y: 54, id: 4 }]);
  await sleep(400);
  p.threeTouches = await input();
  p.curledWithThree = (await state()).curled;
  await touch('touchEnd', [{ x: 260, y: 700, id: 2 }, { x: 100, y: 560, id: 3 }]);
  await sleep(200);
  p.afterCurlEnds = await input();
  const t0 = await state();
  // Turn the phone with both thumbs still down.
  await metrics(844, 390, 3, true);
  await sleep(1200);
  const t1 = await state();
  p.turn = { phase: t1.phase, time: [t0.time, t1.time], view: [t1.viewWidth, t1.viewHeight], fill: await canvasFill(), inputAfterTurn: await input() };
  await touch('touchCancel', []);
  await sleep(200);
  p.afterCancel = await input();
  await touch('touchStart', [{ x: 120, y: 300, id: 5 }]);
  await touch('touchMove', [{ x: 160, y: 300, id: 5 }]);
  await touch('touchStart', [{ x: 160, y: 300, id: 5 }, { x: 720, y: 300, id: 6 }]);
  await touch('touchMove', [{ x: 160, y: 300, id: 5 }, { x: 720, y: 260, id: 6 }]);
  await sleep(500);
  p.landscapeBoth = await input();
  await shot('phone-landscape-two-thumbs');
  await touch('touchEnd', [{ x: 720, y: 260, id: 6 }]);
  await sleep(200);
  p.landscapeMoveEnded = await input();
  await touch('touchEnd', []);
  await sleep(200);
  p.dashLandscape = await dashChecks(150, 250);
  p.rafFpsLandscape = await raf();
  await ev('window.__xmasGame.stress(150)');
  await sleep(3500);
  p.stressLandscape = { fps: await ev('window.__xmasGame.fps()'), frame: await ev('window.__xmasGame.frame()'), enemies: (await state()).enemies };
  await shot('phone-landscape-stress');
  out.phone = p;
} catch (e) {
  out.error = String(e.stack ?? e);
} finally {
  out.consoleErrors = consoleErrors;
  console.log(JSON.stringify(out, null, 1));
  try {
    await send('Browser.close');
  } catch {
    // Already closed.
  }
  browser.kill();
  process.exit(0);
}
