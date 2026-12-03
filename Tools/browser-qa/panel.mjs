import { createServer } from 'node:http';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const gameUrl = new URL('https://7633562-source.github.io/2d-game/?v=1007');
const viewport = { width: 960, height: 600 };
const allowedKeys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'a', 'd', 'w', 's', 'Space', 'Enter', 'Escape']);

const panel = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kinemaris browser QA</title>
<style>
body{max-width:60rem;margin:2rem auto;padding:0 1rem;background:#f4ede3;color:#24211c;font:1rem system-ui}
h1{font-size:1.6rem}button,select{font:inherit;padding:.4rem;margin:0 .35rem .5rem 0}
img{display:block;width:100%;aspect-ratio:8/5;background:#e8dccb;cursor:crosshair}
#status{min-height:1.5em}
</style>
<h1>Kinemaris browser QA</h1>
<p>Click the captured image to click the game. Choose a key to hold for one second.</p>
<button id="refresh">Capture frame</button>
<label>Key <select id="key">
<option value="ArrowLeft">Left arrow</option><option value="ArrowRight">Right arrow</option>
<option value="ArrowUp">Up arrow</option><option value="ArrowDown">Down arrow</option>
<option>a</option><option>d</option><option>w</option><option>s</option>
<option>Space</option><option>Enter</option><option>Escape</option></select></label>
<button id="hold">Hold key</button><button id="reset">Reload game</button>
<p id="status" role="status"></p><img id="frame" alt="Latest captured game frame">
<script>
const frame = document.getElementById('frame');
const status = document.getElementById('status');
const controls = document.querySelectorAll('button, select');
let busy = false;
let revision = 0;
async function run(command) {
  if (busy) return;
  busy = true;
  for (const control of controls) control.disabled = true;
  status.textContent = 'Waiting for Chromium…';
  try {
    const response = await fetch(command ? '/command' : '/frame', command ? {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(command)
    } : {});
    if (!response.ok) throw Error((await response.json()).error);
    const image = URL.createObjectURL(await response.blob());
    const previous = frame.src;
    frame.src = image;
    if (previous.startsWith('blob:')) URL.revokeObjectURL(previous);
    await frame.decode();
    status.textContent = 'Frame updated.';
    frame.dataset.revision = String(++revision);
  } catch (error) {
    status.textContent = error.message;
  } finally {
    busy = false;
    for (const control of controls) control.disabled = false;
  }
}
document.getElementById('refresh').onclick = () => run();
document.getElementById('hold').onclick = () => run({
  type: 'hold', key: document.getElementById('key').value
});
document.getElementById('reset').onclick = () => run({type: 'reload'});
frame.onclick = event => {
  if (!frame.naturalWidth) return;
  const bounds = frame.getBoundingClientRect();
  const x = Math.floor((event.clientX - bounds.left) * frame.naturalWidth / bounds.width);
  const y = Math.floor((event.clientY - bounds.top) * frame.naturalHeight / bounds.height);
  run({type: 'click', x, y});
};
run();
</script></html>`;

function validate(command) {
  if (command?.type === 'reload') return;
  if (command?.type === 'hold' && allowedKeys.has(command.key)) return;
  if (command?.type === 'click' && Number.isInteger(command.x) && Number.isInteger(command.y)
      && command.x >= 0 && command.x < viewport.width && command.y >= 0 && command.y < viewport.height) return;
  throw new Error('Unknown command or invalid key or coordinates.');
}

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await browser.newPage({ viewport, deviceScaleFactor: 1, acceptDownloads: false });
const diagnostics = { game: gameUrl.href, browser: browser.version(), errors: [], buildFiles: {} };
const outputs = process.env.KINEMARIS_QA_OUTPUT ?? 'browser-qa-results';
const buildPath = '/2d-game/Build/';

function recordError(message) {
  const line = message.split('\n', 1)[0];
  const previous = diagnostics.errors.find(entry => entry.message === line);
  if (previous) previous.count++;
  else if (diagnostics.errors.length < 40) diagnostics.errors.push({ message: line, count: 1 });
}

await page.route('**/*', route => {
  const url = new URL(route.request().url());
  const gameRequest = url.origin === gameUrl.origin &&
    (!route.request().isNavigationRequest() || url.pathname.startsWith('/2d-game/'));
  return gameRequest ? route.continue() : route.abort();
});
page.on('dialog', async dialog => {
  recordError(dialog.message());
  await dialog.dismiss().catch(() => {});
});
page.on('pageerror', error => recordError(error.message));
page.on('console', message => {
  if (message.type() === 'error') recordError(message.text());
});
page.on('response', response => {
  const url = new URL(response.url());
  if (!url.pathname.startsWith(buildPath)) return;
  diagnostics.buildFiles[url.pathname] = { status: response.status(), etag: response.headers().etag };
});

async function loadGame() {
  const response = await page.goto(gameUrl.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
  if (!response?.ok()) throw new Error('The published game returned HTTP ' + response?.status());
  await page.waitForFunction(() => {
    return window.hermesUnity || document.querySelector('#curtain-title')?.textContent === 'Игра не загрузилась';
  }, null, { timeout: 60000 });
  if (!await page.evaluate(() => Boolean(window.hermesUnity))) {
    throw new Error(await page.locator('#curtain-hint').textContent());
  }
  await page.waitForFunction(() => !document.querySelector('#curtain'), null, { timeout: 65000 });
}

async function runCommand(command) {
  if (command.type === 'reload') return loadGame();
  if (command.type === 'click') {
    await page.mouse.move(command.x, command.y);
    await page.mouse.down();
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
    } finally {
      await page.mouse.up();
    }
    await new Promise(resolve => setTimeout(resolve, 350));
    return;
  }
  await page.locator('#unity-canvas').focus();
  await page.keyboard.down(command.key);
  try {
    await new Promise(resolve => setTimeout(resolve, 1000));
  } finally {
    await page.keyboard.up(command.key);
  }
}

let pending = false;
const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Content-Security-Policy',
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob:; connect-src 'self'; frame-ancestors 'none'");
  const send = (status, data, type = 'application/json; charset=utf-8') => {
    response.writeHead(status, { 'Content-Type': type });
    response.end(type.startsWith('application/json') ? JSON.stringify(data) : data);
  };
  const expectedHost = '127.0.0.1:' + server.address().port;
  if (request.headers.host !== expectedHost) return send(403, { error: 'Local access only.' });
  if (request.method === 'GET' && request.url === '/') return send(200, panel, 'text/html; charset=utf-8');
  const capture = request.method === 'GET' && request.url === '/frame';
  const commandRequest = request.method === 'POST' && request.url === '/command';
  if (!capture && !commandRequest) return send(404, { error: 'Unknown route.' });
  if (commandRequest && (request.headers.origin !== 'http://' + expectedHost
      || request.headers['content-type'] !== 'application/json')) {
    return send(403, { error: 'Same-origin JSON required.' });
  }
  if (pending) return send(409, { error: 'A browser operation is already running.' });
  pending = true;
  try {
    if (commandRequest) {
      let body = '';
      request.setEncoding('utf8');
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 512) return send(413, { error: 'Command too large.' });
      }
      let command;
      try {
        command = JSON.parse(body);
        validate(command);
      } catch {
        return send(400, { error: 'Invalid command.' });
      }
      if (!page.url().startsWith(gameUrl.origin + '/2d-game/')) {
        return send(409, { error: 'The target game is not loaded.' });
      }
      await runCommand(command);
    }
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    return send(200, await page.screenshot({ timeout: 10000 }), 'image/png');
  } catch (error) {
    return send(500, { error: error.message });
  } finally {
    pending = false;
  }
});

const smoke = process.argv.includes('--smoke');
try {
  if (smoke) await mkdir(outputs, { recursive: true });
  await loadGame();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(smoke ? 0 : 4173, '127.0.0.1', resolve);
  });
  const address = 'http://127.0.0.1:' + server.address().port;
  console.log(address);
  if (smoke) {
    const panelPage = await browser.newPage({ viewport, acceptDownloads: false });
    const image = panelPage.locator('#frame');
    const status = panelPage.getByRole('status');
    const waitForImage = async revision => {
      await panelPage.locator('#frame[data-revision="' + revision + '"]').waitFor({ timeout: 15000 });
      if (await status.textContent() !== 'Frame updated.') throw new Error(await status.textContent());
    };
    await panelPage.goto(address);
    await waitForImage(1);
    await image.screenshot({ path: outputs + '/before.png' });
    await page.evaluate(() => {
      window.qaKeyEvents = [];
      window.qaPointerEvents = [];
      for (const type of ['pointerdown', 'pointerup']) {
        document.addEventListener(type, event => {
          if (event.target.id === 'unity-canvas') window.qaPointerEvents.push([type, event.clientX, event.clientY]);
        }, { capture: true });
      }
      for (const type of ['keydown', 'keyup']) {
        document.addEventListener(type, event => {
          if (event.target.id === 'unity-canvas') window.qaKeyEvents.push([type, event.key]);
        }, { capture: true });
      }
    });
    await panelPage.locator('#key').selectOption('ArrowRight');
    await panelPage.getByRole('button', { name: 'Hold key' }).click();
    await waitForImage(2);
    diagnostics.keyEvents = await page.evaluate(() => window.qaKeyEvents);
    if (JSON.stringify(diagnostics.keyEvents) !== JSON.stringify([['keydown', 'ArrowRight'], ['keyup', 'ArrowRight']])) {
      throw new Error('The Unity canvas did not receive the expected key press and release.');
    }
    await image.screenshot({ path: outputs + '/after-key.png' });
    const displayedFrame = await image.boundingBox();
    await image.click({ position: {
      x: 841 * displayedFrame.width / viewport.width,
      y: 112 * displayedFrame.height / viewport.height
    } });
    await waitForImage(3);
    diagnostics.pointerEvents = await page.evaluate(() => window.qaPointerEvents);
    if (diagnostics.pointerEvents.map(event => event[0]).join() !== 'pointerdown,pointerup') {
      throw new Error('The Unity canvas did not receive the expected click.');
    }
    await image.screenshot({ path: outputs + '/after-strength-click.png' });
    await image.click({ position: {
      x: 680 * displayedFrame.width / viewport.width,
      y: 127 * displayedFrame.height / viewport.height
    } });
    await waitForImage(4);
    await image.screenshot({ path: outputs + '/panel-strength-slider.png' });

    await page.bringToFront();
    await loadGame();
    await page.screenshot({ path: outputs + '/direct-before.png' });
    diagnostics.directInput = await page.evaluate(() => ({
      documentFocused: document.hasFocus(),
      visible: document.visibilityState,
      strengthHitTarget: document.elementFromPoint(840, 111)?.id,
      sliderHitTarget: document.elementFromPoint(680, 127)?.id
    }));
    await runCommand({ type: 'click', x: 840, y: 111 });
    await page.screenshot({ path: outputs + '/direct-minus.png' });
    await page.mouse.move(714, 117);
    await page.mouse.down();
    try {
      await page.mouse.move(680, 126, { steps: 20 });
      await new Promise(resolve => setTimeout(resolve, 250));
    } finally {
      await page.mouse.up();
    }
    await new Promise(resolve => setTimeout(resolve, 350));
    await page.screenshot({ path: outputs + '/direct-slider.png' });
    diagnostics.result = 'Captured the Strength button and slider via the panel and direct Chromium input. Compare the visible UI states separately from input delivery.';
  }
} catch (error) {
  diagnostics.failure = error.message;
  console.error(error);
  process.exitCode = 1;
} finally {
  if (smoke) {
    await page.screenshot({ path: outputs + '/final-game.png', timeout: 10000 }).catch(() => {});
    await writeFile(outputs + '/result.json', JSON.stringify(diagnostics, null, 2) + '\n');
  }
  if (smoke || process.exitCode) {
    server.close();
    await browser.close();
  } else {
    const close = async () => {
      server.close();
      await browser.close();
    };
    process.once('SIGINT', close);
    process.once('SIGTERM', close);
  }
}
