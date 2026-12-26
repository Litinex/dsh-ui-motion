import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate as flushMicrotasks } from 'node:timers/promises';
import { createEnv } from './dom-shim.mjs';

const reducedMedia = '(prefers-reduced-motion: reduce)';

function mount(env) {
  env.runPlugin();
  const dials = env.document.querySelectorAll('.dsh-ui-motion-dial');
  assert.equal(dials.length, 1);
  return dials[0];
}

function assertUnmounted(env) {
  const { document } = env;
  assert.equal(document.querySelectorAll('.dsh-ui-motion-dial, .dsh-ui-motion-popover, .dsh-ui-motion-ambient').length, 0);
  assert.equal(document.head.querySelector('style[data-dsh-ui-motion]'), null);
  assert.equal(document.documentElement.hasAttribute('data-dsh-ui-motion-theme-switching'), false);
  assert.equal(document.documentElement.hasAttribute('data-dsh-ui-motion-reduced'), false);
  assert.equal(env.activeObservers.size, 0, 'observers');
  assert.equal(env.windowEmitter._listenerCount(), 0, 'window listeners');
  assert.equal(env.documentEmitter._listenerCount(), 0, 'document listeners');
  assert.equal(document.documentElement._emitter._listenerCount(), 0, 'root element listeners');
  assert.equal(env.timers.size, 0, 'timeouts');
  assert.equal(env.rafQueue.size, 0, 'pending animation frames');
}

for (const reducedMotion of [false, true]) {
  test(`100 rapid theme changes coalesce pending work (reduced motion ${reducedMotion})`, (t) => {
    const env = createEnv({ reducedMotion, dark: true });
    t.after(() => env.teardown());
    const dial = mount(env);
    const html = env.document.documentElement;
    const pending = [];
    for (let index = 0; index < 100; index++) {
      dial.click();
      pending.push(env.rafQueue.size);
      if (index % 10 === 9) env.flushRaf(1);
    }
    env.flushRaf(160);
    assert.equal(dial.dataset.mode, 'dark');
    assert.equal(dial.getAttribute('aria-checked'), 'false');
    assert.equal(env.storageMap.get('dsh-ui-motion.theme'), 'dark');
    assert.equal(html.hasAttribute('data-dsh-ui-motion-theme-switching'), false);
    assert.equal(env.rafQueue.size, 0);
    const limit = reducedMotion ? 1 : 2; // One theme cleanup and, at most, one spring frame.
    assert.ok(Math.max(...pending) <= limit, `peak queued frames: ${Math.max(...pending)}`);
  });
}

test('50 enable/disable cycles release pending work even between theme frames', (t) => {
  const env = createEnv({ dshLocale: 'zh' });
  t.after(() => env.teardown());
  let maxPending = 0;
  for (let cycle = 0; cycle < 50; cycle++) {
    const dial = mount(env);
    dial.dispatchEvent(new env.Event('contextmenu'));
    assert.ok(env.document.querySelector('.dsh-ui-motion-popover'));
    dial.click();
    if (cycle % 2) env.flushRaf();
    env.teardown();
    assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), false);
    maxPending = Math.max(maxPending, env.rafQueue.size);
  }
  assert.equal(maxPending, 0, 'a disabled plugin must leave no scheduled frame');
  assertUnmounted(env);
});

function taskPanel(t, expanded = true) {
  const env = createEnv();
  t.after(() => env.teardown());
  const { document } = env;
  const header = document.createElement('button');
  header.className = 'task_header';
  header.setAttribute('aria-expanded', String(expanded));
  const progress = document.createElement('span');
  progress.className = 'task_progress';
  header.appendChild(progress);
  const list = document.createElement('ul');
  list.className = 'task_list';
  list._rect = { top: 20, left: 0, width: 180, height: 78, right: 180, bottom: 98 };
  list.style.overflowY = 'auto';
  document.body.appendChild(header);
  document.body.appendChild(list);

  let clicks = 0;
  header.addEventListener('click', () => {
    clicks++;
    header.setAttribute('aria-expanded', String(header.getAttribute('aria-expanded') !== 'true'));
  });
  const dial = mount(env);
  return { env, dial, header, list, hostClicks: () => clicks };
}

function expandedTask(t) {
  const task = taskPanel(t);
  const { header, list } = task;
  const closing = header.click();
  assert.equal(closing.defaultPrevented, true);
  assert.equal(task.hostClicks(), 0);
  assert.equal(list.animations.length, 1);
  assert.equal(list.style.overflowY, 'hidden');
  return { ...task, animation: list.animations[0] };
}

function assertTaskRestored(list) {
  assert.equal(list.style.overflowY, 'auto', 'restore the original inline overflow setting');
  assert.equal(list.classList.contains('dsh-ui-motion-closing'), false);
}

for (const interruption of ['disable', 'reduce']) {
  test(`interrupting task expansion restores the host list on ${interruption}`, async (t) => {
    const { env, list, header, hostClicks } = taskPanel(t, false);
    header.click();
    await flushMicrotasks();
    assert.equal(hostClicks(), 1);
    assert.equal(list.animations.length, 1);
    const opening = list.animations[0];
    assert.equal(opening.options.duration, 280);
    if (interruption === 'disable') env.teardown();
    else env.triggerMedia(reducedMedia, true);
    await flushMicrotasks();
    assert.equal(opening.cancelled, true);
    assertTaskRestored(list);
    assert.equal(hostClicks(), 1);
    assert.equal(header.getAttribute('aria-expanded'), 'true');
  });
}

test('disabling during collapse never sends a late click to the host', async (t) => {
  const { env, list, animation, hostClicks } = expandedTask(t);
  env.teardown();
  animation.finish();
  await flushMicrotasks();
  assert.equal(hostClicks(), 0, 'disabled plugins cannot change a host task');
  assert.equal(animation.cancelled, true);
  assertTaskRestored(list);
  assertUnmounted(env);
});

test('an uninterrupted collapse delivers one click and restores styles on a retained list', async (t) => {
  const { header, list, animation, hostClicks } = expandedTask(t);
  animation.finish();
  await flushMicrotasks();
  assert.equal(hostClicks(), 1);
  assert.equal(header.getAttribute('aria-expanded'), 'false');
  assertTaskRestored(list);
});

test('a host that has already collapsed the task does not get toggled back open', async (t) => {
  const { header, list, animation, hostClicks } = expandedTask(t);
  header.setAttribute('aria-expanded', 'false');
  animation.finish();
  await flushMicrotasks();
  assert.equal(hostClicks(), 0);
  assert.equal(header.getAttribute('aria-expanded'), 'false');
  assertTaskRestored(list);
});

for (const reduction of ['system', 'manual']) {
  test(`switching to ${reduction} reduced motion settles collapse without an extra click`, async (t) => {
    const { env, dial, list, animation, hostClicks } = expandedTask(t);
    if (reduction === 'system') env.triggerMedia(reducedMedia, true);
    else {
      dial.dispatchEvent(new env.Event('contextmenu'));
      env.document.querySelector('[data-pref="lessMotion"]').click();
    }
    await flushMicrotasks();
    assert.equal(animation.cancelled, true);
    assert.equal(hostClicks(), 1);
    assertTaskRestored(list);
    animation.finish();
    await flushMicrotasks();
    assert.equal(hostClicks(), 1, 'the original animation cannot replay the click again');
  });
}
