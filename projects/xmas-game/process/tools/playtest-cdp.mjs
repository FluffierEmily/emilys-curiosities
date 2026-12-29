// Smoke test in headless Microsoft Edge over the DevTools protocol.
// It shows that the build starts and runs in a browser. It does not prove a mechanic:
// each mechanic has an integration test in `src/tests/integration/`.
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
  // A new profile signs in with the account of Windows, gets its extensions, and opens their welcome
  // page in front. The game is then hidden, and it pauses.
  '--disable-sync',
  '--disable-extensions',
  '--disable-features=msImplicitSignin',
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
const state = () => ev('window.__xmasGame ? window.__xmasGame.state() : null');
const metrics = (width, height) =>
  send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 3, mobile: true });
/** True when the canvas covers the window and the page does not scroll. */
const fills = () =>
  ev(`(() => { const c = document.querySelector('canvas').getBoundingClientRect();
    const d = document.documentElement;
    return c.width >= innerWidth && c.height >= innerHeight && d.scrollWidth <= innerWidth && d.scrollHeight <= innerHeight; })()`);

const click = (label) => ev(`document.querySelector('button[aria-label="${label}"]').click()`);
const shows = (label) => ev(`!!document.querySelector('[role="dialog"][aria-label="${label}"]')`);
const snap = async (name) => {
  const picture = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${outDir}/${name}.png`, Buffer.from(picture.data, 'base64'));
};
const escape = async () => {
  const key = { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 };
  await send('Input.dispatchKeyEvent', { type: 'keyDown', ...key });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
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
      // The browser is not up yet.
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
      consoleErrors.push(msg.params.exceptionDetails.text);
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
    }
  });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

  // 1. The page loads, and a run starts.
  await metrics(390, 844);
  await send('Page.navigate', { url: URL_GAME });
  await sleep(2500);
  await snap('note');
  await metrics(844, 390);
  await sleep(300);
  await snap('note-landscape');
  await metrics(390, 844);
  await sleep(300);
  await ev(`document.querySelector('button').click()`);
  // The first run ever waits under the controls.
  await sleep(600);
  await snap('controls');
  await click('Start');
  await sleep(1200);
  const start = await state();
  out.runStarts = start?.phase === 'playing';

  // 2. One touch moves her.
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 100, y: 700, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 140, y: 700, id: 1 }] });
  await sleep(600);
  const moved = await state();
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  out.touchMovesHer = moved.playerX > start.playerX + 10;

  // 3. A turn of the screen in the middle of the run keeps the run, in portrait and in landscape.
  out.portraitFills = await fills();
  await metrics(844, 390);
  await sleep(1000);
  const turned = await state();
  out.turnKeepsRun = turned.phase === 'playing' && turned.time > moved.time && turned.viewWidth > turned.viewHeight;
  out.landscapeFills = await fills();

  // 4. The frame rate and the work time of each frame with 150 snowmen.
  await ev('window.__xmasGame.stress(150)');
  await sleep(3500);
  out.fps = await ev('window.__xmasGame.fps()');
  out.frame = await ev('window.__xmasGame.frame()');
  out.snowmen = (await state()).enemies;
  // 4b. The same crowd on a processor slowed 4 times, on the lake with broken ice in view.
  // The limit of 12 ms of work per frame on average is a record, not a failure.
  await ev(`window.__xmasGame.visit('lake', 1000, 620)`);
  await ev(`window.__xmasGame.showcase('ice')`);
  await sleep(10500);
  await send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await ev('window.__xmasGame.stress(150)');
  await sleep(3500);
  const slowFps = await ev('window.__xmasGame.fps()');
  const slowFrame = await ev('window.__xmasGame.frame()');
  await send('Emulation.setCPUThrottlingRate', { rate: 1 });
  out.throttled = { rate: 4, biome: (await state()).biome, fps: slowFps, frame: slowFrame };
  out.throttledOk = slowFrame.avgMs < 12;
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${outDir}/landscape.png`, Buffer.from(shot.data, 'base64'));

  // 6. A picture of the staged scene in each orientation, for the review of the drawings.
  await send('Page.navigate', { url: URL_GAME });
  await sleep(2500);
  await ev(`document.querySelector('button').click()`);
  await sleep(800);
  out.scene = await ev(`typeof window.__xmasGame.scene === 'function'`);
  if (out.scene) {
    for (const [side, width, height] of [
      ['landscape', 844, 390],
      ['portrait', 390, 844],
    ]) {
      await metrics(width, height);
      await sleep(600);
      // Each call builds the scene of one biome from a clean field.
      for (const biome of ['forest', 'lake', 'dresden', 'sandyHook', 'suburb']) {
        await ev(`window.__xmasGame.scene('${biome}')`);
        await sleep(500);
        const picture = await send('Page.captureScreenshot', { format: 'png' });
        writeFileSync(`${outDir}/scene-${biome}-${side}.png`, Buffer.from(picture.data, 'base64'));
      }
    }
  }

  // 6b. One picture of each level at a place with something to see, in portrait: the cabin and
  // the river of the forest, the hut camp of the lake, the market of Dresden with the
  // Kreuzkirche, the fort of Sandy Hook, and the gas station of the suburb.
  if (await ev(`typeof window.__xmasGame.visit === 'function'`)) {
    await metrics(390, 844);
    await sleep(600);
    for (const [biome, x, y] of [
      ['forest', 570, 215],
      ['lake', 950, 250],
      ['dresden', 880, 640],
      ['sandyHook', 560, 420],
      ['suburb', 380, 690],
    ]) {
      await ev(`window.__xmasGame.visit('${biome}', ${x}, ${y})`);
      await sleep(500);
      const picture = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(`${outDir}/level-${biome}.png`, Buffer.from(picture.data, 'base64'));
    }
  }

  // 6c. The drawings of the level's dangers, staged near her: every code of the thin ice side by
  // side on the lake, a tram beside her in Dresden, and a pump's blast in mid-flash with a car
  // that warns along a bend of the road in the suburb.
  if (await ev(`typeof window.__xmasGame.showcase === 'function'`)) {
    await metrics(390, 844);
    await sleep(600);
    for (const [kind, biome, x, y] of [
      ['ice', 'lake', 1000, 620],
      ['tram', 'dresden', 300, 880],
      ['blast', 'suburb', 412, 640],
    ]) {
      await ev(`window.__xmasGame.visit('${biome}', ${x}, ${y})`);
      await ev(`window.__xmasGame.showcase('${kind}')`);
      await sleep(500);
      const picture = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(`${outDir}/showcase-${kind}.png`, Buffer.from(picture.data, 'base64'));
    }
  }

  // 6d. Real play on the lake at speed 4: the held scene ends after 10 seconds, her 10 game
  // seconds of protection pass in 2.5 more, and 2 game seconds of draining ice follow. Cracks show under her.
  await send('Page.navigate', { url: `${URL_GAME}?speed=4` });
  await sleep(2500);
  await ev(`document.querySelector('button').click()`);
  await sleep(500);
  await ev(`window.__xmasGame.visit('lake', 1000, 620)`);
  await sleep(13500);
  out.realIceBiome = (await state()).biome;
  await snap('real-ice');

  // 7. The speed factor of the address: at 4, the game clock runs about 4 times as fast.
  await metrics(390, 844);
  await send('Page.navigate', { url: `${URL_GAME}?speed=4` });
  await sleep(2500);
  await ev(`document.querySelector('button').click()`);
  await sleep(500);
  const fastFrom = await state();
  await sleep(2000);
  const fastTo = await state();
  out.speed4 = Number(((fastTo.time - fastFrom.time) / 2).toFixed(2));
  const fast = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${outDir}/speed-4.png`, Buffer.from(fast.data, 'base64'));

  // 8. The menus over a run, which need a real browser: the pause menu, the Escape key,
  // and the cutscene, which is a second PixiJS canvas over the run.
  await ev(`localStorage.setItem('xmas-game:save', JSON.stringify({ version: 1, noteSeen: true, controlsSeen: true,
    items: ['mocha', 'necklace', 'rickyBlue', 'tostones'], best: { time: 754, lap: 2, defeated: 812 }, cabin: true }))`);
  await send('Page.navigate', { url: URL_GAME });
  await sleep(2500);
  await snap('title');
  await click('Play');
  await sleep(800);
  await ev('window.__xmasGame.pause()');
  await sleep(300);
  const paused = await state();
  await sleep(700);
  out.pauseHolds = (await state()).time === paused.time && (await shows('Paused'));
  await snap('pause-portrait');
  await escape();
  await sleep(600);
  out.escapeResumesOnce = (await state()).time > paused.time && !(await shows('Paused'));
  await escape();
  await sleep(300);
  out.escapePauses = await shows('Paused');
  await metrics(844, 390);
  await sleep(400);
  await snap('pause-landscape');
  await metrics(390, 844);
  await sleep(400);
  await click('Resume');
  await sleep(300);
  await ev('window.__xmasGame.lapOne()');
  await sleep(2500);
  out.cutsceneCanvases = await ev(`document.querySelectorAll('canvas').length`);
  await snap('cutscene-walk-portrait');
  await sleep(4500);
  await snap('cutscene-cabin-portrait');
  await metrics(844, 390);
  await sleep(800);
  await snap('cutscene-cabin-landscape');
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 400, y: 200, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(5000);
  out.tapJumpsToGreeting = await ev(`!!document.querySelector('.cabin-greeting')`);
  await snap('greeting-landscape');
  await metrics(390, 844);
  await sleep(8000);
  await snap('greeting-portrait');
  const held = await state();
  await click('Play next lap');
  await sleep(700);
  out.nextLapResumes = (await state()).time > held.time;
  await ev('window.__xmasGame.pause()');
  await sleep(300);
  await click('End run');
  await sleep(500);
  await metrics(390, 844);
  await sleep(300);
  await snap('end');
  await click('Album');
  await sleep(300);
  await snap('album');
} catch (e) {
  out.error = String(e.stack ?? e);
} finally {
  // 5. No console errors.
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
