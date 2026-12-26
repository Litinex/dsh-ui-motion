import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate as flush } from 'node:timers/promises';
import { createEnv } from './dom-shim.mjs';

const center = { clientX: 1094, clientY: 20 };

function setup(t, initial = 'light') {
  // Chromium has committed the palette, but has not presented the new snapshot yet.
  let finishCapture;
  let captures = 0;
  const env = createEnv({
    dark: initial === 'dark',
    startViewTransition(update) {
      captures++;
      const finished = new Promise(resolve => { finishCapture = resolve; });
      const ready = Promise.resolve().then(update).then(() => finished);
      return { ready, finished, skipTransition: finishCapture };
    },
  });
  t.after(() => env.teardown());
  env.runPlugin();
  const dial = env.document.querySelector('.dsh-ui-motion-dial');
  dial._rect = { left: 1056, top: 1, width: 76, height: 38, right: 1132, bottom: 39 };
  const root = env.document.documentElement;

  async function click(target, point = center, detail = 1) {
    const before = captures;
    for (const type of ['pointerdown', 'pointerup', 'click']) {
      const event = new env.Event(type, point);
      if (type === 'click') event.detail = detail;
      target.dispatchEvent(event);
    }
    await flush();
    return captures - before;
  }

  async function finish() {
    finishCapture();
    await flush();
    env.flushRaf(100);
    assert.equal(root.hasAttribute('data-dsh-ui-motion-radial'), false);
    assert.equal(root.hasAttribute('data-dsh-ui-motion-theme-switching'), false);
  }

  function verify(mode) {
    assert.equal(dial.dataset.mode, mode, 'visible dial mode');
    assert.equal(dial.getAttribute('aria-checked'), String(mode === 'light'), 'accessible switch');
    assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), mode === 'dark', 'host palette');
    assert.equal(env.storageMap.get('dsh-ui-motion.theme'), mode, 'stored theme');
  }

  return { env, dial, root, click, finish, verify };
}

for (const initial of ['light', 'dark']) {
  test('a third click at the dial center during snapshot capture counts once from ' + initial, async t => {
    const { dial, root, click, finish, verify } = setup(t, initial);
    const other = initial === 'light' ? 'dark' : 'light';
    assert.equal(await click(dial), 1);
    verify(other);
    assert.equal(await click(dial, center, 2), 1);
    verify(initial);
    assert.equal(root.hasAttribute('data-dsh-ui-motion-radial'), true);

    // Real input trace: all three events landed on HTML at the same dial coordinates.
    const switches = await click(root, center, 3);
    await finish();
    verify(other);
    assert.equal(switches, 1, 'one physical click starts exactly one transition');
  });

  test('a second click on the curved end of the dial reverses the switch from ' + initial, async t => {
    const { dial, root, click, finish, verify } = setup(t, initial);
    const point = { clientX: initial === 'dark' ? 1061 : 1127, clientY: 24 };
    assert.equal(await click(dial, point), 1);
    const switches = await click(root, point, 2);
    await finish();
    verify(initial);
    assert.equal(switches, 1);
  });
}

test('a capture-time Alt+click on the dial opens settings without a second toggle', async t => {
  const { env, dial, root, click, verify } = setup(t);
  assert.equal(await click(dial), 1);
  assert.equal(await click(root, { ...center, altKey: true }, 2), 0);
  assert.ok(env.document.querySelector('.dsh-ui-motion-popover'));
  verify('dark');
});

test('the title bar, clipped corners and other controls never become extra dial targets', async t => {
  const { env, dial, root, click, verify, finish } = setup(t);
  assert.equal(await click(root), 0);
  assert.equal(dial.dataset.mode, 'light', 'no transition');
  assert.equal(await click(dial), 1);
  const hostButton = env.document.createElement('button');
  env.document.body.appendChild(hostButton);

  for (const point of [
    { clientX: 1135, clientY: 20 },
    { clientX: 1057, clientY: 2 },
    { ...center, button: 2 },
  ]) {
    assert.equal(await click(root, point), 0);
    verify('dark');
  }
  assert.equal(await click(hostButton), 0);
  verify('dark');
  await finish();
  assert.equal(await click(root), 0);
  verify('dark');
});
