import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnv } from './dom-shim.mjs';

const prefsKey = 'dsh-ui-motion.prefs';
const reducedMedia = '(prefers-reduced-motion: reduce)';

function preview(t, options = {}) {
  const env = createEnv(options);
  t.after(() => env.teardown());
  env.runPlugin();
  const { document } = env;
  const dial = document.querySelector('.dsh-ui-motion-dial');
  const open = () => dial.dispatchEvent(new env.Event('contextmenu'));
  const control = (selector) => {
    const element = document.querySelector('.dsh-ui-motion-popover ' + selector);
    assert.ok(element, 'expected control ' + selector);
    assert.ok(!element.closest('[hidden]'), 'hidden control ' + selector);
    return element;
  };
  const toggle = (name) => control('[data-pref="' + name + '"]');
  const choice = (group, value) => control('[data-pref-group="' + group + '"] [value="' + value + '"]');
  const key = (key, modifiers = {}) => document.activeElement.dispatchEvent(
    new env.Event('keydown', { key, ...modifiers }),
  );
  open();
  return { env, dial, control, toggle, choice, key };
}

test('tactile mode sounds on clicks only, immersive adds hover, muting releases audio', (t) => {
  const { env, toggle, choice } = preview(t);
  const item = env.document.createElement('button');
  item.className = 'sidebar_panelRow';
  env.document.body.appendChild(item);
  const sound = toggle('tactileSound');
  const count = () => env.audioLog.oscillators.length;
  item.click();
  assert.equal(count(), 0);

  sound.click();
  assert.equal(choice('soundMode', 'touch').getAttribute('aria-checked'), 'true');
  const enabled = count();
  item.dispatchEvent(new env.Event('pointerover'));
  assert.equal(count(), enabled);
  item.click();
  assert.ok(count() > enabled);

  choice('soundMode', 'immersive').click();
  env.advanceTimers(100);
  const immersive = count();
  item.dispatchEvent(new env.Event('pointerover'));
  assert.ok(count() > immersive);
  sound.click();
  assert.equal(env.audioLog.closed, 1);
  const muted = count();
  item.click();
  assert.equal(count(), muted);
});

test('an existing sound user keeps hover feedback, while corrupt settings fall back safely', (t) => {
  const stored = { tactileSound: true, speed: 'unknown', volume: 315, lessMotion: 'no', magnetic: 'false' };
  const storage = new Map([[prefsKey, JSON.stringify(stored)]]);
  const { control, toggle, choice } = preview(t, { storage });
  assert.equal(choice('soundMode', 'immersive').getAttribute('aria-checked'), 'true');
  assert.equal(choice('speed', 'standard').getAttribute('aria-checked'), 'true');
  assert.equal(toggle('lessMotion').getAttribute('aria-checked'), 'false');
  control('[data-advanced]').click();
  assert.equal(toggle('magnetic').getAttribute('aria-checked'), 'true');
  assert.equal(control('[data-volume]').value, '100');
});

test('user volume changes the actual audio envelope and survives a remount', (t) => {
  const { env, dial, control, toggle } = preview(t);
  toggle('tactileSound').click();
  control('[data-advanced]').click();
  const volume = control('[data-volume]');
  const gain = () => {
    dial.click();
    return env.audioLog.gains.at(-1).peak;
  };
  const full = gain();
  assert.ok(full > 0);
  volume.value = '40';
  volume.dispatchEvent(new env.Event('input'));
  assert.ok(Math.abs(gain() / full - 0.4) < 0.001);
  assert.equal(JSON.parse(env.storageMap.get(prefsKey)).volume, 40);
  env.teardown();
  env.runPlugin();
  env.document.querySelector('.dsh-ui-motion-dial').dispatchEvent(new env.Event('contextmenu'));
  control('[data-advanced]').click();
  assert.equal(control('[data-volume]').value, '40');
});

test('animation speed changes spring travel without changing the destination', (t) => {
  const positions = ['gentle', 'standard', 'quick'].map((speed) => {
    const { env, dial, choice } = preview(t);
    choice('speed', speed).click();
    const thumb = dial.querySelector('.dsh-ui-motion-dial__thumb');
    dial.click();
    env.flushRaf(7);
    const position = Number.parseFloat(thumb.style.transform.split('(')[1]);
    env.flushRaf(150);
    assert.equal(thumb.style.transform, 'translate3d(0.000px, 0, 0)');
    assert.equal(env.rafQueue.size, 0);
    return position;
  });
  const [gentle, standard, quick] = positions;
  assert.ok(gentle > standard && standard > quick, 'quick should be closest to the moon');
});

test('speed selection ignores shortcuts, wraps by arrow key and preserves Tab order', (t) => {
  const { env, choice, toggle, key } = preview(t);
  const current = choice('speed', 'standard');
  current.focus();
  key('ArrowRight', { altKey: true });
  assert.equal(current.getAttribute('aria-checked'), 'true');
  assert.equal(env.document.activeElement, current);
  key('ArrowRight');
  key('ArrowRight');
  assert.equal(env.document.activeElement, choice('speed', 'gentle'));
  assert.equal(JSON.parse(env.storageMap.get(prefsKey)).speed, 'gentle');
  key('Tab');
  assert.equal(env.document.activeElement, toggle('lessMotion'));
  key('Tab', { shiftKey: true });
  assert.equal(env.document.activeElement, choice('speed', 'gentle'));
});

test('reducing motion settles a moving dial and never overrides the system accessibility setting', (t) => {
  const { env, dial, toggle, choice } = preview(t);
  const reduce = toggle('lessMotion');
  const thumb = dial.querySelector('.dsh-ui-motion-dial__thumb');
  dial.click();
  env.flushRaf(5);
  assert.notEqual(thumb.style.transform, 'translate3d(0.000px, 0, 0)');
  reduce.click();
  assert.equal(thumb.style.transform, 'translate3d(0.000px, 0, 0)');
  assert.equal(choice('speed', 'standard').disabled, true);
  env.triggerMedia(reducedMedia, true);
  assert.equal(reduce.disabled, true);
  env.triggerMedia(reducedMedia, false);
  assert.equal(reduce.getAttribute('aria-checked'), 'true', 'preserve the manual choice');
  reduce.click();
  assert.equal(choice('speed', 'standard').disabled, false);
  env.triggerMedia(reducedMedia, true);
  assert.equal(reduce.getAttribute('aria-checked'), 'true');
  dial.click();
  assert.equal(thumb.style.transform, 'translate3d(36.480px, 0, 0)');
  env.triggerMedia(reducedMedia, false);
  assert.equal(reduce.getAttribute('aria-checked'), 'false');
});

test('advanced switches disable magnetic motion, proximity, ambient light and the streaming border independently', (t) => {
  const { env, control, toggle } = preview(t);
  const root = env.document.documentElement;
  const parent = env.document.createElement('nav');
  env.document.body.appendChild(parent);
  const rows = [0, 36].map((top) => {
    const row = env.document.createElement('button');
    row.className = 'sidebar_panelRow';
    row._rect = { left: 0, top, width: 120, height: 36, right: 120, bottom: top + 36 };
    parent.appendChild(row);
    return row;
  });
  const [first, second] = rows;
  const move = (target) => {
    target.dispatchEvent(new env.Event('pointermove', { clientX: 100, clientY: 30 }));
    env.flushRaf(2);
  };
  control('[data-advanced]').click();
  move(first);
  assert.equal(second.hasAttribute('data-dsh-ui-motion-prox'), true);
  toggle('nearbyLight').click();
  move(first);
  assert.equal(second.hasAttribute('data-dsh-ui-motion-prox'), false);

  const newSession = env.document.createElement('button');
  newSession.className = 'dsh_newSession';
  newSession._rect = first._rect;
  parent.appendChild(newSession);
  move(newSession);
  const pull = () => parseFloat(newSession.style.getPropertyValue('--dsh-ui-motion-mag-x'));
  assert.ok(pull() > 0);
  toggle('magnetic').click();
  move(newSession);
  assert.equal(pull(), 0);
  toggle('ambient').click();
  assert.equal(env.document.querySelector('.dsh-ui-motion-ambient').hidden, true);
  assert.equal(root.hasAttribute('data-dsh-ui-motion-no-stream'), false);
  toggle('streamBorder').click();
  assert.equal(root.hasAttribute('data-dsh-ui-motion-no-stream'), true);
  env.teardown();
  assert.equal(root.hasAttribute('data-dsh-ui-motion-no-stream'), false);
  assert.equal(root.hasAttribute('data-dsh-ui-motion-speed'), false);
});

test('advanced settings are keyboard accessible, reset can be cancelled and preserves the current theme', (t) => {
  const { env, control, toggle, choice, key, dial } = preview(t, { systemDark: true });
  const advanced = control('[data-advanced]');
  assert.equal(advanced.getAttribute('aria-expanded'), 'false');
  toggle('followSystem').click();
  choice('speed', 'quick').click();
  advanced.click();
  assert.equal(advanced.getAttribute('aria-expanded'), 'true');
  toggle('pageMotion').click();
  control('[data-reset]').click();
  control('[data-cancel-reset]').click();
  assert.equal(toggle('pageMotion').getAttribute('aria-checked'), 'false');
  control('[data-reset]').click();
  control('[data-confirm-reset]').click();
  assert.equal(toggle('pageMotion').getAttribute('aria-checked'), 'true');
  assert.equal(toggle('followSystem').getAttribute('aria-checked'), 'false');
  assert.equal(choice('speed', 'standard').getAttribute('aria-checked'), 'true');
  assert.equal(env.storageMap.get('dsh-ui-motion.theme'), 'dark');
  assert.equal(dial.dataset.mode, 'dark');
  advanced.click();
  advanced.focus();
  key('Tab');
  assert.equal(env.document.activeElement, control('[data-light-level="balanced"]'));
});

test('advanced controls and current settings survive a live language change with blocked storage', (t) => {
  const { env, choice, control } = preview(t, { storage: 'throw', dshLocale: 'zh' });
  assert.equal(choice('speed', 'quick').textContent, '轻快');
  choice('speed', 'quick').click();
  control('[data-advanced]').click();
  env.setDshLocale('en');
  assert.equal(choice('speed', 'quick').textContent, 'Quick');
  assert.equal(choice('speed', 'quick').getAttribute('aria-checked'), 'true');
  assert.equal(control('[data-advanced]').getAttribute('aria-expanded'), 'true');
  assert.match(control('[data-reset]').textContent, /Reset/);
});
