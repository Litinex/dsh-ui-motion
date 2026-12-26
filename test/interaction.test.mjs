import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createEnv } from './dom-shim.mjs';

const prefsKey = 'dsh-ui-motion.prefs';

function openPreferences(t, options = {}) {
  const env = createEnv(options);
  t.after(() => env.teardown());
  env.runPlugin();
  const dial = env.document.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  const panel = env.document.querySelector('.dsh-ui-motion-popover');
  const press = (key, modifiers = {}) => {
    const event = new env.Event('keydown', { key, ...modifiers });
    env.document.activeElement.dispatchEvent(event);
    return event;
  };
  return { env, dial, panel, press };
}

for (const [modifier, key] of [
  ['altKey', 'ArrowLeft'], ['ctrlKey', 'ArrowRight'],
  ['metaKey', 'ArrowDown'], ['shiftKey', 'ArrowUp'],
]) {
  test(`preferences leave ${modifier} + ${key} to the host without saving a light change`, (t) => {
    const { env, panel, press } = openPreferences(t);
    const current = panel.querySelector('[data-light-level="balanced"]');
    assert.equal(env.document.activeElement, current);
    const before = env.storageMap.get(prefsKey);

    const event = press(key, { [modifier]: true });

    assert.equal(env.document.documentElement.getAttribute('data-dsh-ui-motion-light'), 'balanced');
    assert.equal(env.storageMap.get(prefsKey), before);
    assert.equal(current.getAttribute('aria-checked'), 'true');
    assert.equal(env.document.activeElement, current);
    assert.equal(event.defaultPrevented, false);
  });
}

test('Tab exits the light group in one step and returns to its current selection', (t) => {
  const { env, panel, press, dial } = openPreferences(t);
  const sound = panel.querySelector('[data-pref="tactileSound"]');
  for (const level of ['balanced', 'strong', 'weak']) {
    const selected = panel.querySelector(`[data-light-level="${level}"]`);
    assert.equal(env.document.activeElement, selected);
    assert.equal(selected.getAttribute('aria-checked'), 'true');
    press('Tab');
    assert.ok(env.document.activeElement === sound, `Tab from ${level} should reach sound`);
    press('Tab', { shiftKey: true });
    assert.equal(env.document.activeElement, selected);
    press('ArrowRight');
  }
  assert.equal(JSON.parse(env.storageMap.get(prefsKey)).lightLevel, 'balanced');
  press('Escape');
  assert.equal(env.document.activeElement, dial);
});

for (const [lang, action, preference, warning] of [
  ['zh', /右键/, /偏好|设置/, /手动.*(关闭|停止|取消).*跟随/],
  ['en', /right.click/i, /preferences|settings/i, /manual.*(turns? off|stops?|disables?).*follow/i],
]) {
  test(`${lang} plugin listing explains how to open dial settings`, () => {
    const url = new URL(`../locale/${lang}.json`, import.meta.url);
    const description = JSON.parse(readFileSync(url, 'utf8')).meta.description;
    assert.match(description, action);
    assert.match(description, preference);
  });

  test(`${lang} preferences explain manual theme switching before leaving system mode`, (t) => {
    const { panel } = openPreferences(t, { lang });
    const row = panel.querySelector('[data-pref="followSystem"]');
    row.click();
    assert.equal(row.getAttribute('aria-checked'), 'true');
    assert.match(panel.textContent, warning);
  });
}
