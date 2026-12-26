import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createEnv } from './dom-shim.mjs';

const demoUrl = new URL('../demo/index.html', import.meta.url);
const html = readFileSync(demoUrl, 'utf8');
const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)[1];

function openDemo(options = {}) {
  const env = createEnv({ lang: 'en', ...options });
  const { document, window } = env;
  const scripts = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  document.body.innerHTML = body.replace(scripts, '');
  // Keep drawing calls local while exercising the demo's real telemetry and controls.
  document.querySelector('canvas').getContext = () => ({
    clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
  });

  const context = vm.createContext(window);
  for (const [, attributes, inline] of body.matchAll(scripts)) {
    const src = attributes.match(/\bsrc=["']([^"']+)["']/i)?.[1];
    const source = src ? readFileSync(new URL(src, demoUrl), 'utf8') : inline;
    vm.runInContext(source, context, { filename: src || 'demo/index.html' });
  }
  return env;
}

test('changing demo language preserves the disabled state and still localizes after enabling', () => {
  const { document } = openDemo();
  const toggle = document.getElementById('btn-toggle-plugin');
  const language = document.getElementById('btn-toggle-lang');
  const dials = () => document.querySelectorAll('.dsh-ui-motion-dial');
  assert.equal(dials().length, 1);
  toggle.click();
  assert.equal(dials().length, 0);

  for (const lang of ['zh-CN', 'en', 'zh-CN']) {
    language.click();
    assert.equal(document.documentElement.lang, lang);
    assert.equal(dials().length, 0, 'language change re-enabled the disabled plugin');
    assert.equal(toggle.textContent, lang === 'zh-CN' ? '启用插件' : 'Enable plugin');
  }

  toggle.click();
  assert.equal(toggle.textContent, '停用插件');
  assert.equal(dials().length, 1);
  assert.equal(dials()[0].getAttribute('aria-label'), '浅色外观');
  language.click();
  assert.equal(toggle.textContent, 'Disable plugin');
  assert.equal(dials().length, 1);
  assert.equal(dials()[0].getAttribute('aria-label'), 'Light appearance');
});

test('the scene switches the live dial and the toolbar opens its real preferences', () => {
  const { document } = openDemo();
  const scene = document.getElementById('switch-scene');
  scene.click();
  assert.equal(document.body.hasAttribute('data-ds-dark-theme'), true);
  assert.equal(document.querySelector('.dsh-ui-motion-dial').dataset.mode, 'dark');
  document.querySelector('.tools [data-preferences]').click();
  const panel = document.querySelector('.dsh-ui-motion-popover');
  assert.ok(panel);
  panel.querySelector('[data-light-level="strong"]').click();
  assert.equal(document.documentElement.getAttribute('data-dsh-ui-motion-light'), 'strong');
  document.getElementById('btn-toggle-plugin').click();
  assert.equal(scene.disabled, true);
  assert.equal(document.querySelector('.dsh-ui-motion-popover'), null);
  document.getElementById('btn-toggle-plugin').click();
  assert.equal(scene.disabled, false);
  assert.equal(document.body.hasAttribute('data-ds-dark-theme'), true);
});

test('a tab click and arrow keys update the content, selection and keyboard focus together', () => {
  const { document, Event } = openDemo();
  const diff = document.getElementById('diff-tab');
  diff.click();
  assert.equal(document.getElementById('chat').hidden, true);
  assert.equal(document.getElementById('diff').hidden, false);
  diff.dispatchEvent(new Event('keydown', { key: 'ArrowRight' }));
  assert.equal(document.getElementById('diff').hidden, true);
  assert.equal(document.getElementById('terminal').hidden, false);
  assert.equal(document.activeElement.id, 'terminal-tab');
  assert.equal(document.querySelector('[role="tab"][aria-selected="true"]').id, 'terminal-tab');
});

test('the drawer buttons switch panels and Escape restores focus to the opener', () => {
  const { document, Event } = openDemo({ innerWidth: 390 });
  const inspector = document.getElementById('show-inspector');
  const navigation = document.getElementById('show-nav');
  navigation.click();
  assert.equal(navigation.getAttribute('aria-expanded'), 'true');
  inspector.click();
  assert.equal(navigation.getAttribute('aria-expanded'), 'false');
  assert.equal(inspector.getAttribute('aria-expanded'), 'true');
  assert.equal(document.getElementById('main-panel').inert, true);
  document.body.dispatchEvent(new Event('keydown', { key: 'Escape' }));
  assert.equal(inspector.getAttribute('aria-expanded'), 'false');
  assert.equal(document.getElementById('main-panel').inert, false);
  assert.equal(document.activeElement, inspector);
});

test('the tablet inspector blocks keyboard access to both covered panels until dismissed', () => {
  const { document, Event } = openDemo({ innerWidth: 900 });
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('main-panel');
  const inspector = document.getElementById('show-inspector');
  inspector.click();
  assert.equal(main.inert, true);
  assert.equal(sidebar.inert, true);
  inspector.dispatchEvent(new Event('keydown', { key: 'Escape' }));
  assert.equal(main.inert, false);
  assert.equal(sidebar.inert, false);
  assert.equal(document.activeElement, inspector);
});

test('Alt+Left on a conversation tab leaves its selection intact on return', () => {
  const { document, Event } = openDemo();
  for (const id of ['chat', 'diff']) {
    const tab = document.getElementById(id + '-tab');
    tab.click();
    tab.dispatchEvent(new Event('keydown', { altKey: true, key: 'ArrowLeft' }));
    assert.equal(document.getElementById('view-plugins').hidden, false);
    document.querySelector('button[data-nav="session-a"]').click();
    assert.equal(tab.getAttribute('aria-selected'), 'true');
    assert.equal(document.getElementById(id).hidden, false);
  }
});

test('Alt+Left closes the composer menu so Escape dismisses the next drawer immediately', () => {
  const { document, Event } = openDemo({ innerWidth: 900 });
  const add = document.getElementById('btn-add');
  add.click();
  const item = document.querySelector('[role="menuitem"]');
  assert.equal(document.activeElement, item);
  item.dispatchEvent(new Event('keydown', { altKey: true, key: 'ArrowLeft' }));
  assert.equal(document.getElementById('view-plugins').hidden, false);
  assert.equal(add.getAttribute('aria-expanded'), 'false');
  assert.equal(document.querySelector('[role="menu"]'), null);
  const inspector = document.getElementById('show-inspector');
  inspector.click();
  inspector.dispatchEvent(new Event('keydown', { key: 'Escape' }));
  assert.equal(inspector.getAttribute('aria-expanded'), 'false');
});

test('switching languages during a local reply keeps the message and streaming state', () => {
  const { document, advanceTimers } = openDemo();
  const input = document.querySelector('#composer-card textarea');
  input.value = 'Try the dial';
  document.getElementById('btn-send').click();
  document.getElementById('btn-toggle-lang').click();
  assert.match(document.getElementById('stream-output').textContent, /Try the dial/);
  assert.equal(document.getElementById('composer-card').getAttribute('data-streaming'), 'true');
  assert.equal(document.getElementById('btn-send-label').textContent, '停止');
  const output = document.getElementById('stream-output');
  const lengthBefore = output.textContent.length;
  advanceTimers(200);
  assert.ok(output.textContent.length > lengthBefore, 'the local reply should continue');
  document.getElementById('btn-send').click();
  assert.equal(document.getElementById('btn-send-label').textContent, '发送');
  assert.equal(document.getElementById('composer-card').hasAttribute('data-streaming'), false);
});

// These controls use either an explicit label or plain button text with a decorative icon.
function controlName(control) {
  return control.getAttribute('aria-label') || control.textContent.trim();
}

test('the send button announces the visible action when a reply starts, changes language and ends', () => {
  const { document, advanceTimers } = openDemo();
  const language = document.getElementById('btn-toggle-lang');
  const send = document.getElementById('btn-send');
  language.click();
  assert.equal(controlName(send), '发送');
  send.click();
  assert.equal(controlName(send), '停止');
  language.click();
  assert.equal(controlName(send), 'Stop');
  language.click();
  assert.equal(controlName(send), '停止');
  // The fake clock runs only the timers already scheduled at each tick.
  for (let elapsed = 0; elapsed < 10000; elapsed += 200) advanceTimers(200);
  assert.equal(controlName(send), '发送');
});

test('screen reader names follow the demo language across the workspace', () => {
  const { document } = openDemo();
  const language = document.getElementById('btn-toggle-lang');
  const names = () => [
    'nav', '[role="tablist"]', '#composer-card textarea', '#hud-canvas',
  ].map((selector) => controlName(document.querySelector(selector)));
  language.click();
  assert.deepEqual(names(), ['工作区', '会话', '演示消息', '滑块和像素的弹簧响应']);
  language.click();
  assert.deepEqual(names(), ['Workspace', 'Session', 'Demo message', 'Thumb and pixel spring response']);
});

test('the plugin detail back button announces the full localized destination', () => {
  const { document } = openDemo();
  const language = document.getElementById('btn-toggle-lang');
  language.click();
  document.querySelector('button[data-nav="detail"]').click();
  const back = document.querySelector('#view-detail [data-nav="plugins"]');
  assert.equal(controlName(back), '返回插件列表');
  language.click();
  assert.equal(controlName(back), 'Back to plugins');
  back.click();
  assert.equal(document.getElementById('view-plugins').hidden, false);
});

test('leaving the focused conversation with Alt+Left restores the navigation', () => {
  const { document, Event } = openDemo();
  const focusMode = document.getElementById('focus-view');
  focusMode.click();
  assert.equal(document.body.classList.contains('focus'), true);
  document.body.dispatchEvent(new Event('keydown', { altKey: true, key: 'ArrowLeft' }));
  assert.equal(document.getElementById('view-plugins').hidden, false);
  assert.equal(document.body.classList.contains('focus'), false);
  assert.equal(focusMode.getAttribute('aria-pressed'), 'false');
  document.querySelector('button[data-nav="session-a"]').click();
  assert.equal(document.getElementById('view-session-a').hidden, false);
});

test('the inspector samples manual and system theme changes, even after re-enabling', async () => {
  const env = openDemo();
  const { document } = env;
  const status = document.getElementById('hud-fps');
  const log = document.getElementById('log');
  async function checkRecording(theme) {
    await Promise.resolve();
    env.flushRaf(2);
    assert.equal(document.querySelector('.dsh-ui-motion-dial').dataset.mode, theme);
    assert.equal(status.textContent, 'Live', 'every theme change should start a fresh recording');
    assert.ok(log.textContent.endsWith('Switch to ' + theme));
    env.flushRaf(120);
    assert.equal(status.textContent, 'Recorded');
  }

  document.getElementById('switch-scene').click();
  await checkRecording('dark');
  document.querySelector('.tools [data-preferences]').click();
  document.querySelector('[data-pref="followSystem"]').click();
  await checkRecording('light');

  const toggle = document.getElementById('btn-toggle-plugin');
  toggle.click();
  toggle.click();
  env.triggerMedia('(prefers-color-scheme: dark)', true);
  await checkRecording('dark');
  assert.equal(log.textContent.match(/Switch to dark/g).length, 2);
  toggle.click();
  assert.equal(env.activeObservers.size, 0);
});

for (const action of ['click', 'Enter']) {
  test('demo session navigation by ' + action + ' selects only the requested session and shows its title', () => {
    const env = openDemo();
    const rows = env.document.querySelectorAll('[role="treeitem"]');
    assert.equal(rows.length, 3);
    for (const row of [...rows].reverse()) {
      if (action === 'click') row.click();
      else row.dispatchEvent(new env.Event('keydown', { key: 'Enter' }));

      const selected = rows.filter((item) => item.getAttribute('aria-selected') === 'true');
      assert.deepEqual(selected.map((item) => item.textContent), [row.textContent]);
      const views = env.document.querySelectorAll('[data-conversation-content]')
        .filter((view) => !view.hidden && view.style.display !== 'none');
      assert.equal(views.length, 1);
      assert.equal(views[0].querySelector('h1').textContent, row.textContent);
    }
  });
}

test('the demo environment and expanded task list do not advertise static test scores', () => {
  const { document } = openDemo();
  document.getElementById('task-toggle').click();
  const sections = document.querySelectorAll('.details .fold_body');
  const environment = sections.find((section) => section.textContent.includes('Runtime'));
  const tasks = document.querySelectorAll('#task-box li');
  assert.ok(environment);
  assert.ok(tasks.length > 0);
  const descriptions = [environment, ...tasks].map((item) => item.textContent);
  const scores = descriptions.filter((text) => /tests?\b/i.test(text) && /\d+\s*\/\s*\d+/.test(text));
  assert.deepEqual(scores, [], 'use npm test for current results instead of embedded pass counts');
});
