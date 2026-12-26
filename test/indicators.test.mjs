import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnv } from './dom-shim.mjs';

const tabs = {
  name: 'tab underline',
  selector: '.dsh-ui-motion-tab-ink',
  active: 'data-dsh-ui-motion-ink-active',
  axis: 'left',
  positions: ['0px', '100px'],
};
const sidebar = {
  name: 'sidebar indicator',
  selector: '.dsh-ui-motion-sidebar-pill',
  active: 'data-dsh-ui-motion-pill-active',
  axis: 'top',
  positions: ['6px', '46px'],
};

function createList(env, kind, position = '') {
  const host = env.document.createElement('div');
  host.style.position = position;
  if (kind === tabs) host.setAttribute('data-conversation-tabs', '');
  const items = [0, 1].map((index) => {
    const item = env.document.createElement(kind === tabs ? 'button' : 'div');
    item.setAttribute('role', kind === tabs ? 'tab' : 'treeitem');
    if (kind === sidebar) item.dataset.rowKey = `session:${index}`;
    item.setAttribute('aria-selected', String(index === 0));
    const left = kind === tabs ? index * 100 : 0;
    const top = kind === sidebar ? index * 40 : 0;
    item._rect = { left, top, width: 100, height: 40, right: left + 100, bottom: top + 40 };
    host.appendChild(item);
    return item;
  });
  env.document.body.appendChild(host);
  return { host, first: items[0], second: items[1] };
}

async function render(env) {
  // Flush the selection change, then mutations caused by adding/removing the bar.
  await Promise.resolve();
  env.flushRaf();
  await Promise.resolve();
  env.flushRaf();
}

function assertIndicator(host, kind, index) {
  const bars = host.querySelectorAll(kind.selector);
  assert.equal(bars.length, 1, `expected one ${kind.name}`);
  assert.equal(bars[0].style[kind.axis], kind.positions[index]);
  assert.ok(host.hasAttribute(kind.active));
}

for (const kind of [tabs, sidebar]) {
  test(`rapid navigation retargets a moving ${kind.name} from its visible position`, async (t) => {
    const env = createEnv();
    t.after(() => env.teardown());
    const { host, first, second } = createList(env, kind);
    env.runPlugin();
    first.click();
    await render(env);

    first.setAttribute('aria-selected', 'false');
    second.setAttribute('aria-selected', 'true');
    await render(env);
    const bar = host.querySelector(kind.selector);
    const outward = bar.animations.at(-1);
    // The shim has no compositor. Supply the box that the browser would measure in flight.
    bar._rect = kind === tabs
      ? { left: 40, top: 38, width: 100, height: 2 }
      : { left: 2, top: 22, width: 3, height: 28 };
    second.setAttribute('aria-selected', 'false');
    first.setAttribute('aria-selected', 'true');
    await render(env);

    const returning = bar.animations.at(-1);
    assert.equal(outward.cancelled, true, 'a second transition must retire the previous one');
    assert.equal(returning.options.duration, kind === tabs ? 240 : 220);
    const movement = returning.keyframes[0].transform.match(/^translate3d\(([^)]+)\)/);
    assert.ok(movement, 'the first frame should offset the indicator to its measured box');
    const [x, y] = movement[1].split(',').map(Number.parseFloat);
    assert.deepEqual([x, y], kind === tabs ? [40, 0] : [0, 16]);
    assertIndicator(host, kind, 0);
    env.teardown();
    assert.equal(returning.cancelled, true);
  });

  test(`${kind.name} follows programmatic selection after a frame without a selection`, async () => {
    const env = createEnv();
    const { host, first, second } = createList(env, kind);
    env.runPlugin();
    first.click();
    await render(env);
    assertIndicator(host, kind, 0);

    first.setAttribute('aria-selected', 'false');
    await render(env);
    assert.equal(host.querySelector(kind.selector), null);
    assert.equal(host.hasAttribute(kind.active), false);

    second.setAttribute('aria-selected', 'true');
    await render(env);
    assertIndicator(host, kind, 1);
    env.teardown();
    assert.equal(env.activeObservers.size, 0);
  });

  test(`${kind.name} leaves no changes after removal, resize, reinsertion and teardown`, async () => {
    const env = createEnv();
    const { host, first } = createList(env, kind, 'static');
    env.runPlugin();
    first.click();
    await render(env);
    assertIndicator(host, kind, 0);
    if (kind === sidebar) assert.equal(host.style.position, 'relative');

    host.remove();
    env.window.dispatchEvent(new env.Event('resize'));
    await render(env);
    env.document.body.appendChild(host);
    env.teardown();

    assert.equal(host.querySelector(kind.selector), null);
    assert.equal(host.hasAttribute(kind.active), false, 'active marker survived teardown');
    assert.equal(host.style.position, 'static');
    assert.equal(env.activeObservers.size, 0);
  });
}

test('a reinserted sidebar follows selection after a click and restores its implicit position', async () => {
  const env = createEnv();
  const { host, first, second } = createList(env, sidebar);
  env.runPlugin();
  first.click();
  await render(env);
  assertIndicator(host, sidebar, 0);

  host.remove();
  env.window.dispatchEvent(new env.Event('resize'));
  await render(env);
  env.document.body.appendChild(host);
  first.click();
  await render(env);
  first.setAttribute('aria-selected', 'false');
  second.setAttribute('aria-selected', 'true');
  await render(env);
  assertIndicator(host, sidebar, 1);

  env.teardown();
  assert.equal(host.style.position, '');
  assert.equal(host.hasAttribute(sidebar.active), false);
});

test('switching sidebars after an empty selection releases the old sidebar and preserves the new one', async () => {
  const env = createEnv();
  const previous = createList(env, sidebar);
  const current = createList(env, sidebar, 'absolute');
  env.runPlugin();
  previous.first.click();
  await render(env);
  assertIndicator(previous.host, sidebar, 0);

  previous.first.setAttribute('aria-selected', 'false');
  await render(env);
  current.first.click();
  await render(env);

  assertIndicator(current.host, sidebar, 0);
  assert.equal(previous.host.style.position, '');
  assert.equal(previous.host.querySelector(sidebar.selector), null);
  env.teardown();
  assert.equal(current.host.style.position, 'absolute');
  assert.equal(env.activeObservers.size, 0);
});
