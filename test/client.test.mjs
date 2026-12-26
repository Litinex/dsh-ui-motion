import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnv } from './dom-shim.mjs';

test('mounts stylesheet and 21-pixel dial, settles springs, and tears down cleanly', () => {
  const env = createEnv({ dark: false, lang: 'en-US' });
  env.runPlugin();

  const style = env.document.head.querySelector('style[data-dsh-ui-motion]');
  assert.ok(style, 'stylesheet should be mounted');
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  assert.ok(dial, 'Pixel Dial should be mounted');
  assert.equal(dial.getAttribute('role'), 'switch');
  assert.equal(dial.getAttribute('aria-checked'), 'true');
  assert.equal(dial.dataset.mode, 'light');

  const pixels = dial.querySelectorAll('.dsh-ui-motion-dial__pixels rect');
  assert.equal(pixels.length, 21, '9x9 lattice should generate 21 SVG pixel blocks');

  const thumb = dial.querySelector('.dsh-ui-motion-dial__thumb');
  assert.equal(thumb.style.transform, 'translate3d(36.480px, 0, 0)');

  // Click to switch to dark and let springs settle
  dial.click();
  assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), true);
  env.flushRaf(200, 16);
  assert.equal(thumb.style.transform, 'translate3d(0.000px, 0, 0)');
  assert.equal(env.rafQueue.size, 0, 'spring loop stops at rest');

  // Reduced motion settles immediately with 0 spring frames
  env.triggerMedia('(prefers-reduced-motion: reduce)', true);
  env.resetRafTotal();
  dial.click();
  assert.equal(thumb.style.transform, 'translate3d(36.480px, 0, 0)');
  assert.equal(env.rafQueue.size, 1, 'only the outer transition-fence rAF should be queued (0 spring frames)');
  env.flushRaf(5, 16);

  // Teardown restores everything cleanly
  env.teardown();
  assert.equal(env.document.head.querySelector('style[data-dsh-ui-motion]'), null);
  assert.equal(env.document.body.querySelector('.dsh-ui-motion-dial'), null);
  assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), false);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-theme-switching'), false);
  assert.equal(env.activeObservers.size, 0, 'all observers disconnected');
  assert.equal(env.windowEmitter._listenerCount(), 0, 'all window listeners removed');
  assert.equal(env.documentEmitter._listenerCount(), 0, 'all document listeners removed');
});

test('fixes right/center menu transform-origin, removes duplicate aria-current hover and unused dial-position var', () => {
  const env = createEnv({ lang: 'en-US' });
  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;

  assert.match(css, /DSH UI Motion 0\.15/);
  assert.match(
    css,
    /\[role="menu"\]\[data-anchor-side="right"\]\[data-anchor-align="center"\]\s*\{\s*--dsh-ui-motion-menu-origin:\s*left center;\s*\}/,
  );
  const hoverMatches = css.match(/li\[data-files-entry\] > div:first-child:has\(> button\[aria-current\](?::not\(\[aria-current="false"\]\))?\):hover/g) ?? [];
  assert.equal(hoverMatches.length, 1, 'duplicate aria-current hover rule should be removed');
  assert.equal(css.includes('--dsh-ui-motion-dial-position'), false, 'unused CSS variable should be removed');
  assert.match(css, /right:\s*var\(--dsh-ui-motion-dial-right,\s*148px\);/);

  env.teardown();
});

test('auto-localizes Pixel Dial aria-label for en-US and zh-CN without hover text tooltips', () => {
  const enEnv = createEnv({ lang: 'en-US', dark: false });
  enEnv.runPlugin();
  const enDial = enEnv.document.body.querySelector('.dsh-ui-motion-dial');
  assert.equal(enDial.getAttribute('aria-label'), 'Light appearance');
  assert.equal(enDial.querySelector('.dsh-ui-motion-dial__tip'), null, 'dial must not render a hover text tooltip');
  assert.equal(enDial.getAttribute('title'), null, 'dial must not set native title tooltip');
  assert.equal(enDial.title || '', '');
  enEnv.teardown();

  const zhEnv = createEnv({ lang: 'zh-CN', dark: false });
  zhEnv.runPlugin();
  const zhDial = zhEnv.document.body.querySelector('.dsh-ui-motion-dial');
  assert.equal(zhDial.getAttribute('aria-label'), '浅色外观');
  assert.equal(zhDial.querySelector('.dsh-ui-motion-dial__tip'), null);
  assert.equal(zhDial.getAttribute('title'), null);
  assert.equal(zhDial.title || '', '');
  zhEnv.teardown();
});

test('adapts dial right offset for Windows (148px), macOS (16px), and windowControlsOverlay rects', () => {
  // Windows default
  const winEnv = createEnv({ platform: 'Win32' });
  winEnv.runPlugin();
  const winDial = winEnv.document.body.querySelector('.dsh-ui-motion-dial');
  assert.equal(winDial.style.getPropertyValue('--dsh-ui-motion-dial-right'), '148px');
  winEnv.teardown();

  // macOS default (traffic lights on top-left)
  const macEnv = createEnv({ platform: 'MacIntel' });
  macEnv.runPlugin();
  const macDial = macEnv.document.body.querySelector('.dsh-ui-motion-dial');
  assert.equal(macDial.style.getPropertyValue('--dsh-ui-motion-dial-right'), '16px');
  macEnv.teardown();

  // WCO controls on right (e.g., Windows with 138px right inset -> 138 + 12 = 150px)
  const wcoRight = createEnv({
    platform: 'Win32',
    innerWidth: 1200,
    wco: { visible: true, rect: { x: 0, y: 0, width: 1062, height: 38 } },
  });
  wcoRight.runPlugin();
  const wcoDial = wcoRight.document.body.querySelector('.dsh-ui-motion-dial');
  assert.equal(wcoDial.style.getPropertyValue('--dsh-ui-motion-dial-right'), '150px');

  // Geometry change updates right offset dynamically (e.g., controls on left)
  wcoRight.navigator.windowControlsOverlay._setState({
    visible: true,
    rect: { x: 78, y: 0, width: 1122, height: 38 },
  });
  wcoRight.flushRaf(2, 16);
  assert.equal(wcoDial.style.getPropertyValue('--dsh-ui-motion-dial-right'), '16px');

  // Resize updates offset
  wcoRight.window.innerWidth = 1400;
  wcoRight.navigator.windowControlsOverlay._setState({
    visible: true,
    rect: { x: 0, y: 0, width: 1240, height: 38 },
  });
  wcoRight.flushRaf(2, 16);
  assert.equal(wcoDial.style.getPropertyValue('--dsh-ui-motion-dial-right'), '172px');

  wcoRight.teardown();
  assert.equal(wcoRight.navigator.windowControlsOverlay._listenerCount(), 0, 'WCO listener removed on teardown');
});

test('loads/persists prefs safely and recovers from corrupt or throwing localStorage', () => {
  // Corrupt JSON
  const corruptStorage = new Map([['dsh-ui-motion.prefs', '{not-valid-json']]);
  const env1 = createEnv({ storage: corruptStorage, lang: 'en-US' });
  env1.runPlugin();
  assert.equal(env1.document.documentElement.hasAttribute('data-dsh-ui-motion-preset'), false);
  env1.teardown();

  // Legacy preset / feature-off keys are ignored; only tactileSound & followSystem persist
  const legacyStorage = new Map([['dsh-ui-motion.prefs', JSON.stringify({ preset: 'dial-only', pointerLight: false, pageTransitions: false, radialReveal: false, tactileSound: true })]]);
  const env2 = createEnv({ storage: legacyStorage, lang: 'en-US' });
  env2.runPlugin();
  assert.equal(env2.document.documentElement.hasAttribute('data-dsh-ui-motion-preset'), false);
  env2.document.body.querySelector('.dsh-ui-motion-dial').dispatchEvent(new env2.Event('contextmenu'));
  const sw = env2.document.body.querySelector('[role="switch"][data-pref="tactileSound"]');
  assert.equal(sw.getAttribute('aria-checked'), 'true');
  env2.teardown();

  // Throwing localStorage does not crash mount or toggling
  const env3 = createEnv({ storage: 'throw', dark: false, lang: 'en-US' });
  env3.runPlugin();
  const dial = env3.document.body.querySelector('.dsh-ui-motion-dial');
  dial.click();
  assert.equal(env3.document.body.hasAttribute('data-ds-dark-theme'), true);
  env3.teardown();
});

test('opens/closes preferences popover via contextmenu, Alt+Click, ContextMenu key, Escape, and outside click', () => {
  const env = createEnv({ dark: false, lang: 'en-US' });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');

  // Right-click opens popover and prevents native menu
  const ctxEvt = new env.Event('contextmenu');
  dial.dispatchEvent(ctxEvt);
  assert.equal(ctxEvt.defaultPrevented, true);
  let popover = env.document.body.querySelector('.dsh-ui-motion-popover[role="dialog"]');
  assert.ok(popover, 'popover should open on contextmenu');

  // Escape closes popover and returns focus to dial
  const escEvt = new env.Event('keydown', { key: 'Escape' });
  env.document.body.dispatchEvent(escEvt);
  assert.equal(env.document.body.querySelector('.dsh-ui-motion-popover'), null);
  assert.equal(env.document.activeElement, dial);

  // Alt+Click opens popover without toggling theme
  dial.click({ altKey: true });
  assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), false, 'Alt+Click must not toggle theme');
  popover = env.document.body.querySelector('.dsh-ui-motion-popover[role="dialog"]');
  assert.ok(popover, 'popover should open on Alt+Click');

  // Outside click closes popover
  const outside = env.document.createElement('div');
  env.document.body.appendChild(outside);
  outside.dispatchEvent(new env.Event('pointerdown'));
  assert.equal(env.document.body.querySelector('.dsh-ui-motion-popover'), null);

  // Shift+F10 opens popover, window blur closes it
  dial.dispatchEvent(new env.Event('keydown', { key: 'F10', shiftKey: true }));
  assert.ok(env.document.body.querySelector('.dsh-ui-motion-popover[role="dialog"]'));
  env.window.dispatchEvent(new env.Event('blur', { bubbles: false }));
  assert.equal(env.document.body.querySelector('.dsh-ui-motion-popover'), null);

  env.teardown();
});

test('exposes lightLevel radiogroup directly alongside tactileSound and followSystem switches without a motionTheme toggle', () => {
  const env = createEnv({ lang: 'en-US' });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  const popover = env.document.body.querySelector('.dsh-ui-motion-popover');

  assert.equal(popover.querySelector('[role="radiogroup"][data-pref-group="motionTheme"]'), null, 'motionTheme toggle must be removed');
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-theme'), false);
  assert.equal(env.document.documentElement.getAttribute('data-dsh-ui-motion-light'), 'balanced');

  const lightSection = popover.querySelector('[data-light-section]');
  assert.ok(lightSection, 'light intensity section should exist');
  assert.equal(lightSection.hidden, false);
  const levelGroup = lightSection.querySelector('[role="radiogroup"][data-pref-group="lightLevel"]');
  const levelRadios = levelGroup.querySelectorAll('[role="radio"][data-light-level]');
  assert.deepEqual(levelRadios.map((r) => r.dataset.lightLevel), ['weak', 'balanced', 'strong']);
  assert.equal(levelRadios[1].getAttribute('aria-checked'), 'true');

  // ArrowRight inside lightLevel radiogroup cycles balanced -> strong -> weak with focus movement
  levelRadios[1].focus();
  levelRadios[1].dispatchEvent(new env.Event('keydown', { key: 'ArrowRight' }));
  assert.equal(levelRadios[2].getAttribute('aria-checked'), 'true');
  assert.equal(env.document.activeElement, levelRadios[2]);
  assert.equal(env.document.documentElement.getAttribute('data-dsh-ui-motion-light'), 'strong');

  levelRadios[2].dispatchEvent(new env.Event('keydown', { key: 'ArrowRight' }));
  assert.equal(levelRadios[0].getAttribute('aria-checked'), 'true');
  assert.equal(env.document.activeElement, levelRadios[0]);
  assert.equal(env.document.documentElement.getAttribute('data-dsh-ui-motion-light'), 'weak');

  const switches = popover.querySelectorAll('[role="switch"][data-pref]').filter((s) => !s.closest('[hidden]'));
  assert.deepEqual(switches.map((s) => s.dataset.pref), ['tactileSound', 'followSystem', 'lessMotion']);
  switches[0].click();
  assert.deepEqual(JSON.parse(env.storageMap.get('dsh-ui-motion.prefs')), {
    lightLevel: 'weak',
    tactileSound: true,
    followSystem: false,
    soundMode: 'touch',
    volume: 100,
    speed: 'standard',
    lessMotion: false,
    magnetic: true,
    nearbyLight: true,
    streamBorder: true,
    pageMotion: true,
    ambient: true,
  });

  env.teardown();
});

test('followSystem syncs with prefers-color-scheme, manual dial click turns it off, and external DSH mutations preserve followSystem', async () => {
  let viewTransitionCalls = 0;
  const env = createEnv({
    dark: false,
    systemDark: true,
    lang: 'en-US',
    startViewTransition(cb) {
      viewTransitionCalls += 1;
      cb();
      return { ready: Promise.resolve(), finished: Promise.resolve(), skipTransition() {} };
    },
  });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  const followSwitch = env.document.body.querySelector('[role="switch"][data-pref="followSystem"]');
  assert.ok(followSwitch);

  // Turning followSystem ON syncs immediately to systemDark=true WITHOUT radial View Transition
  followSwitch.click();
  assert.equal(followSwitch.getAttribute('aria-checked'), 'true');
  assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), true);
  assert.equal(viewTransitionCalls, 0, 'followSystem toggle must not fire radial View Transition');

  // OS switches to light -> plugin follows
  env.triggerMedia('(prefers-color-scheme: dark)', false);
  assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), false);
  assert.equal(dial.dataset.mode, 'light');

  // External DSH mutation while followSystem is ON syncs dial visually but keeps followSystem=true and does not write manual theme key
  env.storageMap.delete('dsh-ui-motion.theme');
  env.document.body.setAttribute('data-ds-dark-theme', '');
  await Promise.resolve();
  assert.equal(dial.dataset.mode, 'dark');
  assert.equal(JSON.parse(env.storageMap.get('dsh-ui-motion.prefs')).followSystem, true);
  assert.equal(env.storageMap.has('dsh-ui-motion.theme'), false);

  // Clicking the Pixel Dial directly turns followSystem OFF and persists manual choice
  dial.click();
  assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), false);
  assert.equal(JSON.parse(env.storageMap.get('dsh-ui-motion.prefs')).followSystem, false);
  assert.equal(env.storageMap.get('dsh-ui-motion.theme'), 'light');

  env.teardown();
});

for (const systemDark of [true, false]) {
  const theme = systemDark ? 'dark' : 'light';
  test(`disabling Follow system keeps the visible ${theme} theme across reloads`, () => {
    const storage = new Map();
    const env = createEnv({ storage, dark: systemDark, systemDark });
    env.runPlugin();
    const dial = env.document.querySelector('.dsh-ui-motion-dial');
    dial.click();
    assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), !systemDark);

    dial.dispatchEvent(new env.Event('contextmenu'));
    const follow = env.document.querySelector('[data-pref="followSystem"]');
    follow.click();
    assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), systemDark);
    follow.click();
    assert.equal(follow.getAttribute('aria-checked'), 'false');
    env.triggerMedia('(prefers-color-scheme: dark)', !systemDark);
    assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), systemDark);
    env.teardown();

    const reloaded = createEnv({ storage, dark: !systemDark, systemDark: !systemDark });
    reloaded.runPlugin();
    assert.equal(reloaded.document.body.hasAttribute('data-ds-dark-theme'), systemDark,
      'reloading should retain the theme displayed when follow was disabled');
    assert.equal(reloaded.document.querySelector('.dsh-ui-motion-dial').dataset.mode, theme);
    reloaded.teardown();
  });
}

test('teardown removes open popover and restores all listeners cleanly', () => {
  const env = createEnv({ lang: 'zh-CN' });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  assert.ok(env.document.body.querySelector('.dsh-ui-motion-popover'));

  env.teardown();
  assert.equal(env.document.body.querySelector('.dsh-ui-motion-popover'), null);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-preset'), false);
  assert.equal(env.windowEmitter._listenerCount(), 0);
  assert.equal(env.documentEmitter._listenerCount(), 0);
});

test('uses View Transitions radial clip-path centered on Pixel Dial when enabled and supported', async () => {
  let resolveReady;
  let resolveFinished;
  let calls = 0;
  const env = createEnv({
    dark: false,
    innerWidth: 1280,
    innerHeight: 800,
    lang: 'en-US',
    startViewTransition(cb) {
      calls += 1;
      cb();
      return {
        ready: new Promise((r) => { resolveReady = r; }),
        finished: new Promise((r) => { resolveFinished = r; }),
        skipTransition() { resolveFinished(); },
      };
    },
  });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial._rect = { left: 1056, top: 1, width: 76, height: 38, right: 1132, bottom: 39 };

  dial.click();
  assert.equal(calls, 1);
  assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), true);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-radial'), true);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-theme-switching'), true);

  resolveReady();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(env.document.documentElement.animations.length, 1);
  const anim = env.document.documentElement.animations[0];
  assert.equal(anim.options.pseudoElement, '::view-transition-new(root)');
  assert.equal(anim.options.duration, 560);
  assert.equal(anim.keyframes.clipPath[0], 'circle(0px at 1094px 20px)');
  assert.match(anim.keyframes.clipPath[1], /^circle\(\d+(?:\.\d+)?px at 1094px 20px\)$/);
  assert.equal(anim.keyframes.clipPath[1].includes('NaN'), false);

  resolveFinished();
  await Promise.resolve();
  await Promise.resolve();
  env.flushRaf(4, 16);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-radial'), false);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-theme-switching'), false);

  env.teardown();
});

test('falls back cleanly when startViewTransition is unavailable or throws, and keeps radial reveal forced on', async () => {
  // Missing startViewTransition
  const env1 = createEnv({ dark: false, lang: 'en-US' });
  env1.runPlugin();
  env1.document.body.querySelector('.dsh-ui-motion-dial').click();
  assert.equal(env1.document.body.hasAttribute('data-ds-dark-theme'), true);
  assert.equal(env1.document.documentElement.hasAttribute('data-dsh-ui-motion-radial'), false);
  env1.flushRaf(4, 16);
  assert.equal(env1.document.documentElement.hasAttribute('data-dsh-ui-motion-theme-switching'), false);
  env1.teardown();

  // Even with legacy radialReveal: false in storage, radial reveal stays forced on
  let called = 0;
  const legacyStorage = new Map([['dsh-ui-motion.prefs', JSON.stringify({ radialReveal: false })]]);
  const env2 = createEnv({
    dark: false,
    lang: 'en-US',
    storage: legacyStorage,
    startViewTransition(cb) { called += 1; cb(); return { ready: Promise.resolve(), finished: Promise.resolve(), skipTransition() {} }; },
  });
  env2.runPlugin();
  env2.document.body.querySelector('.dsh-ui-motion-dial').click();
  assert.equal(called, 1, 'radial reveal must stay forced on regardless of legacy storage');
  assert.equal(env2.document.body.hasAttribute('data-ds-dark-theme'), true);
  env2.teardown();

  // Throwing startViewTransition
  const env3 = createEnv({
    dark: false,
    lang: 'en-US',
    startViewTransition() { throw new Error('ViewTransition unavailable'); },
  });
  env3.runPlugin();
  env3.document.body.querySelector('.dsh-ui-motion-dial').click();
  assert.equal(env3.document.body.hasAttribute('data-ds-dark-theme'), true);
  assert.equal(env3.document.documentElement.hasAttribute('data-dsh-ui-motion-radial'), false);
  env3.flushRaf(4, 16);
  assert.equal(env3.document.documentElement.hasAttribute('data-dsh-ui-motion-theme-switching'), false);
  env3.teardown();
});

test('rapid double-click skips active View Transition and never leaves radial/switching attributes stuck', async () => {
  const transitions = [];
  const env = createEnv({
    dark: false,
    lang: 'en-US',
    startViewTransition(cb) {
      let resolveReady;
      let resolveFinished;
      const entry = {
        skipped: false,
        ready: new Promise((r) => { resolveReady = r; }),
        finished: new Promise((r) => { resolveFinished = r; }),
        skipTransition() {
          entry.skipped = true;
          resolveFinished();
        },
        _resolveReady() { resolveReady(); },
        _resolveFinished() { resolveFinished(); },
      };
      transitions.push(entry);
      cb();
      return entry;
    },
  });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');

  dial.click();
  dial.click();
  assert.equal(transitions.length, 2);
  assert.equal(transitions[0].skipped, true, 'first transition must be skipped on rapid second click');
  assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), false);

  transitions[1]._resolveReady();
  transitions[1]._resolveFinished();
  await Promise.resolve();
  await Promise.resolve();
  env.flushRaf(5, 16);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-radial'), false);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-theme-switching'), false);
  env.teardown();
});

test('handles zero-sized Pixel Dial rect safely and cancels mid-flight View Transition on teardown', async () => {
  let skipped = false;
  let resolveReady;
  const env = createEnv({
    dark: false,
    innerWidth: 1200,
    innerHeight: 800,
    lang: 'en-US',
    startViewTransition(cb) {
      cb();
      return {
        ready: new Promise((r) => { resolveReady = r; }),
        finished: new Promise(() => {}),
        skipTransition() { skipped = true; },
      };
    },
  });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial._rect = { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };

  dial.click();
  resolveReady();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(env.document.documentElement.animations.length, 1);
  const anim = env.document.documentElement.animations[0];
  assert.equal(anim.keyframes.clipPath[0].includes('NaN'), false);
  assert.equal(anim.keyframes.clipPath[1].includes('NaN'), false);

  env.teardown();
  assert.equal(skipped, true, 'teardown must skip active View Transition');
  assert.equal(anim.cancelled, true, 'teardown must cancel active clipPath animation');
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-radial'), false);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-theme-switching'), false);
});

function mountMockPages(env) {
  const panel = env.document.createElement('main');
  panel.className = 'app_mainPanel';
  const convA = env.document.createElement('div');
  convA.setAttribute('data-conversation-content', '');
  convA.setAttribute('data-conversation-session', 'sess-a');
  const convB = env.document.createElement('div');
  convB.setAttribute('data-conversation-content', '');
  convB.setAttribute('data-conversation-session', 'sess-b');
  convB.hidden = true;
  panel.appendChild(convA);
  panel.appendChild(convB);
  env.document.body.appendChild(panel);
  return { panel, convA, convB };
}

test('does not poll rAFs on idle clicks or trigger page transitions on streaming mutations without user intent', async () => {
  const env = createEnv({ lang: 'en-US' });
  const { panel, convA } = mountMockPages(env);
  const input = env.document.createElement('input');
  env.document.body.appendChild(input);
  env.runPlugin();

  // Clicking blank space or an input must schedule 0 rAF loops
  env.resetRafTotal();
  env.document.body.click();
  input.click();
  assert.equal(env.rafScheduledTotal, 0, 'idle/input clicks must not schedule rAF polling');

  // Wait past auto-disconnect window so observer is idle
  env.advanceTimers(800);

  // Streaming DOM updates inside _mainPanel with no recent user navigation intent must not animate
  const chunk = env.document.createElement('p');
  chunk.textContent = 'streaming token';
  convA.appendChild(chunk);
  await Promise.resolve();
  env.flushRaf(5, 16);
  assert.equal(panel.animations.length, 0);

  env.teardown();
});

test('animates page transitions on click, keyboard navigation, cached-page attribute toggles, and _mainPanel remounts', async () => {
  const env = createEnv({ lang: 'en-US' });
  const { panel, convA, convB } = mountMockPages(env);
  const navBtn = env.document.createElement('button');
  navBtn.className = 'sidebar_panelRow';
  navBtn.textContent = 'Session B';
  env.document.body.appendChild(navBtn);
  env.runPlugin();

  // 1. Click nav button + toggle cached page visibility via hidden attribute
  navBtn.click();
  convA.hidden = true;
  convB.hidden = false;
  await Promise.resolve();
  env.flushRaf(2, 16);
  assert.equal(panel.animations.length, 1, 'cached page hidden toggle should trigger page transition');
  assert.equal(panel.animations[0].options.duration, 220);

  // 2. Keyboard Alt+ArrowLeft (goingBack=true) + remount _mainPanel across scopes
  navBtn.dispatchEvent(new env.Event('keydown', { key: 'ArrowLeft', altKey: true }));
  panel.remove();
  const globalPanel = env.document.createElement('main');
  globalPanel.className = 'app_mainPanel';
  globalPanel.setAttribute('data-global-panel', '');
  const pluginPage = env.document.createElement('div');
  pluginPage.setAttribute('data-plugin-panel', '');
  const h1 = env.document.createElement('h1');
  h1.textContent = 'Plugins';
  pluginPage.appendChild(h1);
  globalPanel.appendChild(pluginPage);
  env.document.body.appendChild(globalPanel);
  await Promise.resolve();
  env.flushRaf(2, 16);
  assert.equal(globalPanel.animations.length, 1, 'keyboard navigation + _mainPanel remount should animate new panel');

  // 3. Same-scope Back navigation via Alt+ArrowLeft uses negative translate3d (-22px)
  globalPanel.dispatchEvent(new env.Event('keydown', { key: 'ArrowLeft', altKey: true }));
  h1.textContent = 'Overview';
  await Promise.resolve();
  env.flushRaf(2, 16);
  assert.equal(globalPanel.animations.length, 2);
  assert.match(globalPanel.animations[1].keyframes[0].transform, /translate3d\(-22px/);

  env.teardown();
});

test('always runs cinematic page transitions regardless of legacy preset in storage', async () => {
  const legacyStorage = new Map([['dsh-ui-motion.prefs', JSON.stringify({ preset: 'dial-only' })]]);
  const env = createEnv({ lang: 'en-US', storage: legacyStorage });
  const { panel, convA, convB } = mountMockPages(env);
  const navBtn = env.document.createElement('button');
  env.document.body.appendChild(navBtn);
  env.runPlugin();

  navBtn.click();
  convA.hidden = true;
  convB.hidden = false;
  await Promise.resolve();
  env.flushRaf(2, 16);
  assert.equal(panel.animations.length, 1);
  assert.equal(panel.animations[0].options.duration, 220);
  assert.match(panel.animations[0].keyframes[0].filter, /blur\(10px\)/);
  assert.match(panel.animations[0].keyframes[0].transform, /translate3d\(22px/);

  env.teardown();
});

test('turning off page motion cancels a current transition and leaves subsequent navigation immediate', async (t) => {
  const env = createEnv();
  t.after(() => env.teardown());
  const { panel, convA, convB } = mountMockPages(env);
  const navigation = env.document.createElement('button');
  navigation.className = 'sidebar_panelRow';
  env.document.body.appendChild(navigation);
  env.runPlugin();
  async function navigate(back) {
    navigation.click();
    convA.hidden = !back;
    convB.hidden = back;
    await Promise.resolve();
    env.flushRaf(2);
  }

  await navigate(false);
  assert.equal(panel.animations.length, 1);
  env.document.querySelector('.dsh-ui-motion-dial').dispatchEvent(new env.Event('contextmenu'));
  const advanced = env.document.querySelector('[data-advanced]');
  assert.ok(advanced, 'the preferences panel should offer advanced options');
  advanced.click();
  const pageMotion = env.document.querySelector('[data-pref="pageMotion"]');
  pageMotion.click();
  assert.equal(panel.animations[0].cancelled, true);
  await navigate(true);
  assert.equal(panel.animations.length, 1);
  pageMotion.click();
  await navigate(false);
  assert.equal(panel.animations.length, 2);
});

test('caches pointer-light getBoundingClientRect per hovered target and invalidates on scroll/resize', () => {
  const env = createEnv({ lang: 'en-US' });
  const row = env.document.createElement('button');
  row.className = 'sidebar_panelRow';
  row._rect = { left: 10, top: 20, width: 200, height: 36, right: 210, bottom: 56 };
  env.document.body.appendChild(row);
  env.runPlugin();

  row._rectCalls = 0;
  for (let i = 0; i < 5; i += 1) {
    row.dispatchEvent(new env.Event('pointermove', { clientX: 30 + i * 5, clientY: 35 }));
    env.flushRaf(1, 16);
  }
  assert.equal(row._rectCalls, 1, 'rect should be read once and cached while moving on the same target');
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '40px');
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-y'), '15px');

  // Scroll invalidates cache -> next pointermove re-reads rect
  env.window.dispatchEvent(new env.Event('scroll', { bubbles: false }));
  row._rect = { left: 10, top: 100, width: 200, height: 36, right: 210, bottom: 136 };
  row.dispatchEvent(new env.Event('pointermove', { clientX: 50, clientY: 112 }));
  env.flushRaf(1, 16);
  assert.equal(row._rectCalls, 2);
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-y'), '12px');

  env.teardown();
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '');
});

test('defines --dsh-ui-motion-accent and --dsh-ui-motion-ink unconditionally in THEME_CSS for reduced-motion', () => {
  const env = createEnv({ lang: 'en-US', reducedMotion: true });
  env.runPlugin();

  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;
  assert.match(css, /--dsh-ui-motion-accent:\s*var\(--dsw-alias-state-business-primary,\s*#4176e6\)/);
  assert.match(css, /--dsh-ui-motion-ink:\s*var\(--dsw-alias-label-primary,\s*#0f1115\)/);
  const themeSection = css.slice(css.indexOf('/* Shared tokens stay defined'));
  assert.match(themeSection, /--dsh-ui-motion-accent:/);
  assert.match(themeSection, /--dsh-ui-motion-ink:/);
  env.teardown();
});

test('guards async startViewTransition callback against teardown and superseding non-radial applyMode', async () => {
  // Case A: teardown before Chromium invokes async startViewTransition callback
  const pendingCallbacksA = [];
  const envA = createEnv({
    dark: false,
    lang: 'en-US',
    startViewTransition(cb) {
      pendingCallbacksA.push(cb);
      return { ready: Promise.resolve(), finished: Promise.resolve(), skipTransition() {} };
    },
  });
  envA.runPlugin();
  envA.document.body.querySelector('.dsh-ui-motion-dial').click();
  envA.teardown();
  assert.equal(envA.document.body.hasAttribute('data-ds-dark-theme'), false);
  // Late async callback fires after teardown — must be a no-op
  for (const cb of pendingCallbacksA) cb();
  assert.equal(envA.document.body.hasAttribute('data-ds-dark-theme'), false, 'late callback must not mutate body after teardown');
  assert.equal(envA.rafQueue.size, 0, 'late callback must not restart spring rAF after teardown');

  // Case B: non-radial followSystem applyMode supersedes an in-flight async radial transition
  const pendingCallbacksB = [];
  let skippedB = false;
  const envB = createEnv({
    dark: false,
    systemDark: false,
    lang: 'en-US',
    startViewTransition(cb) {
      pendingCallbacksB.push(cb);
      return {
        ready: new Promise(() => {}),
        finished: new Promise(() => {}),
        skipTransition() { skippedB = true; },
      };
    },
  });
  envB.runPlugin();
  const dialB = envB.document.body.querySelector('.dsh-ui-motion-dial');
  // Click dial to go dark (callback deferred)
  dialB.click();
  // Immediately enable followSystem (systemDark=false -> light, non-radial)
  dialB.dispatchEvent(new envB.Event('contextmenu'));
  envB.document.body.querySelector('[role="switch"][data-pref="followSystem"]').click();
  assert.equal(skippedB, true, 'non-radial applyMode must cancel active radial transition');
  assert.equal(envB.document.documentElement.hasAttribute('data-dsh-ui-motion-radial'), false);
  // Now the superseded radial callback runs — must NOT flip back to dark
  for (const cb of pendingCallbacksB) cb();
  assert.equal(envB.document.body.hasAttribute('data-ds-dark-theme'), false, 'superseded radial callback must not overwrite newer theme');
  envB.teardown();
});

test('moves focus into preferences popover on open and stops Escape propagation', () => {
  const env = createEnv({ lang: 'en-US' });
  mountMockPages(env);
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');

  dial.dispatchEvent(new env.Event('keydown', { key: 'F10', shiftKey: true }));
  const popover = env.document.body.querySelector('.dsh-ui-motion-popover[role="dialog"]');
  const activeRadio = popover.querySelector('[role="radio"][aria-checked="true"]');
  assert.equal(env.document.activeElement, activeRadio, 'opening popover should move focus to the active theme radio');

  let windowSawEscape = false;
  env.window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') windowSawEscape = true;
  }, false);

  const escEvt = new env.Event('keydown', { key: 'Escape' });
  activeRadio.dispatchEvent(escEvt);
  assert.equal(env.document.body.querySelector('.dsh-ui-motion-popover'), null);
  assert.equal(env.document.activeElement, dial);
  assert.equal(windowSawEscape, false, 'Escape closing popover must not propagate to host window handlers');
  env.teardown();
});

test('morphs shared indicator pills across conversation tabs and cleans up on teardown', async () => {
  const env = createEnv({ lang: 'en-US' });

  // Build mock conversation tabs
  const tablist = env.document.createElement('div');
  tablist.setAttribute('data-conversation-tabs', '');
  tablist._rect = { left: 100, top: 50, width: 300, height: 32, right: 400, bottom: 82 };
  const tab1 = env.document.createElement('button');
  tab1.setAttribute('role', 'tab');
  tab1.setAttribute('aria-selected', 'true');
  tab1._rect = { left: 100, top: 50, width: 80, height: 32, right: 180, bottom: 82 };
  const tab2 = env.document.createElement('button');
  tab2.setAttribute('role', 'tab');
  tab2.setAttribute('aria-selected', 'false');
  tab2._rect = { left: 196, top: 50, width: 90, height: 32, right: 286, bottom: 82 };
  tablist.appendChild(tab1);
  tablist.appendChild(tab2);
  env.document.body.appendChild(tablist);

  env.runPlugin();

  // Conversation tab sliding ink bar animates when aria-selected moves to tab2
  tab2.click();
  tab1.setAttribute('aria-selected', 'false');
  tab2.setAttribute('aria-selected', 'true');
  await Promise.resolve();
  env.flushRaf(2, 16);
  const ink = tablist.querySelector('.dsh-ui-motion-tab-ink');
  assert.ok(ink, 'conversation tabs should mount a sliding ink bar');
  assert.equal(ink.style.height, '', 'tab ink must keep CSS 2px height instead of full tab height');
  assert.equal(ink.style.top, '', 'tab ink must keep CSS bottom anchoring instead of top: 0px');
  assert.ok(ink.animations.length >= 1, 'tab ink bar should animate from old tab to new tab');

  env.teardown();
  assert.equal(tablist.querySelector('.dsh-ui-motion-tab-ink'), null, 'teardown removes tab ink bar');
});

test('respects reducedMotion on morphing indicators', async () => {
  // Reduced motion: clicking tabs/sessions must NOT inject morphing bars or mutate container position
  const rmEnv = createEnv({ lang: 'en-US', reducedMotion: true });
  const tablist = rmEnv.document.createElement('div');
  tablist.setAttribute('data-conversation-tabs', '');
  const t1 = rmEnv.document.createElement('button');
  t1.setAttribute('role', 'tab');
  t1.setAttribute('aria-selected', 'true');
  tablist.appendChild(t1);
  rmEnv.document.body.appendChild(tablist);
  rmEnv.runPlugin();
  t1.click();
  await Promise.resolve();
  rmEnv.flushRaf(2, 16);
  assert.equal(tablist.querySelector('.dsh-ui-motion-tab-ink'), null, 'reducedMotion must not inject tab ink');
  rmEnv.teardown();
});

test('cleans up sidebar pill position, AudioContext on sound off, celebration class on teardown, and magnetic pull on blur', async () => {
  const env = createEnv({ lang: 'en-US' });
  const sidebarHost = env.document.createElement('div');
  sidebarHost.style.position = 'static';
  sidebarHost._rect = { left: 0, top: 0, width: 200, height: 300, right: 200, bottom: 300 };
  const rowA = env.document.createElement('div');
  rowA.setAttribute('role', 'treeitem');
  rowA.setAttribute('data-row-key', 'session:a');
  rowA.setAttribute('aria-selected', 'true');
  rowA._rect = { left: 0, top: 20, width: 200, height: 32, right: 200, bottom: 52 };
  sidebarHost.appendChild(rowA);
  env.document.body.appendChild(sidebarHost);

  const header = env.document.createElement('button');
  header.className = 'task_header';
  header.setAttribute('aria-expanded', 'false');
  const lead = env.document.createElement('span');
  lead.className = 'task_lead';
  const progress = env.document.createElement('span');
  progress.className = 'task_progress';
  progress.textContent = '3 / 3';
  header.appendChild(lead);
  header.appendChild(progress);
  env.document.body.appendChild(header);

  const composer = env.document.createElement('div');
  composer.setAttribute('data-composer-card', '');
  const sendBtn = env.document.createElement('button');
  sendBtn.className = 'composer_primary';
  sendBtn._rect = { left: 100, top: 200, width: 80, height: 36, right: 180, bottom: 236 };
  composer.appendChild(sendBtn);
  env.document.body.appendChild(composer);

  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;
  assert.match(css, /button\[class\*="_newSession"\][\s\S]{0,400}transform\s+var\(/);

  // Trigger sidebar pill
  rowA.click();
  await Promise.resolve();
  env.flushRaf(2, 16);
  assert.ok(sidebarHost.querySelector('.dsh-ui-motion-sidebar-pill'));

  // Enable then disable tactileSound -> AudioContext closes immediately on toggle off
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  const soundSwitch = env.document.body.querySelector('[role="switch"][data-pref="tactileSound"]');
  soundSwitch.click();
  assert.equal(env.audioLog.contexts.length, 1);
  soundSwitch.click();
  assert.equal(env.audioLog.closed, 1, 'disabling tactileSound should close AudioContext immediately');

  // Magnetic pull resets on window blur
  sendBtn.dispatchEvent(new env.Event('pointermove', { clientX: 180, clientY: 236 }));
  env.flushRaf(1, 16);
  env.window.dispatchEvent(new env.Event('blur', { bubbles: false }));
  assert.equal(sendBtn.style.getPropertyValue('--dsh-ui-motion-mag-x'), '0px');

  // Mid-flight celebration class is stripped cleanly on teardown, and sidebar position reverts
  header.click();
  assert.equal(lead.classList.contains('dsh-ui-motion-celebrate'), true);
  env.teardown();
  assert.equal(lead.classList.contains('dsh-ui-motion-celebrate'), false, 'teardown must strip active celebration class');
  assert.equal(sidebarHost.style.position, 'static', 'teardown must restore host inline position');
});

test('applies subtle magnetic pull to hero buttons and dial, resets on pointerleave and teardown', () => {
  const env = createEnv({ lang: 'en-US' });
  const composer = env.document.createElement('div');
  composer.setAttribute('data-composer-card', '');
  const sendBtn = env.document.createElement('button');
  sendBtn.className = 'composer_primary';
  sendBtn._rect = { left: 100, top: 200, width: 80, height: 36, right: 180, bottom: 236 };
  composer.appendChild(sendBtn);
  env.document.body.appendChild(composer);

  env.runPlugin();

  // Move pointer to right-bottom edge of sendBtn -> positive bounded magnetic offset
  sendBtn.dispatchEvent(new env.Event('pointermove', { clientX: 180, clientY: 236 }));
  env.flushRaf(1, 16);
  const magX = parseFloat(sendBtn.style.getPropertyValue('--dsh-ui-motion-mag-x'));
  const magY = parseFloat(sendBtn.style.getPropertyValue('--dsh-ui-motion-mag-y'));
  assert.ok(magX > 0 && magX <= 3.1, `expected bounded magX in (0, 3], got ${magX}`);
  assert.ok(magY > 0 && magY <= 3.1, `expected bounded magY in (0, 3], got ${magY}`);

  // Pointer leave resets magnetic pull to 0px
  sendBtn.dispatchEvent(new env.Event('pointerleave', { bubbles: false }));
  assert.equal(sendBtn.style.getPropertyValue('--dsh-ui-motion-mag-x'), '0px');
  assert.equal(sendBtn.style.getPropertyValue('--dsh-ui-motion-mag-y'), '0px');

  // Move again then teardown -> properties removed completely
  sendBtn.dispatchEvent(new env.Event('pointermove', { clientX: 170, clientY: 230 }));
  env.flushRaf(1, 16);
  env.teardown();
  assert.equal(sendBtn.style.getPropertyValue('--dsh-ui-motion-mag-x'), '');
  assert.equal(sendBtn.style.getPropertyValue('--dsh-ui-motion-mag-y'), '');
});

test('renders 4 dark-mode ambient starlight pixels inside the Pixel Dial track', () => {
  const env = createEnv({ dark: true, lang: 'en-US' });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  const stars = dial.querySelectorAll('.dsh-ui-motion-dial__stars rect');
  assert.equal(stars.length, 4, 'dark trough should contain 4 microscopic SVG pixel stars');
  // 21 morphing pixels remain intact inside the thumb
  assert.equal(dial.querySelectorAll('.dsh-ui-motion-dial__pixels rect').length, 21);
  env.teardown();
});

test('tactile micro-sound is off by default, synthesizes Web Audio only when enabled, and closes AudioContext on teardown', () => {
  const env = createEnv({ dark: false, lang: 'en-US' });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');

  // Default OFF: clicking dial creates 0 AudioContexts
  dial.click();
  assert.equal(env.audioLog.contexts.length, 0, 'AudioContext must not be created while tactileSound is off');

  // Enable tactileSound via popover
  dial.dispatchEvent(new env.Event('contextmenu'));
  const soundSwitch = env.document.body.querySelector('[role="switch"][data-pref="tactileSound"]');
  assert.ok(soundSwitch, 'popover should expose tactileSound toggle');
  assert.equal(soundSwitch.getAttribute('aria-checked'), 'false');
  soundSwitch.click();
  assert.equal(soundSwitch.getAttribute('aria-checked'), 'true');
  assert.equal(env.audioLog.contexts.length, 1, 'enabling tactileSound lazily initializes AudioContext on user gesture');
  const oscAfterEnable = env.audioLog.oscillators.length;
  assert.ok(oscAfterEnable >= 1, 'enabling tactileSound should play a confirmation tick');

  // Clicking dial plays synthesized dial click/chime
  dial.click();
  assert.ok(env.audioLog.oscillators.length > oscAfterEnable, 'dial toggle should play tactile micro-sound');

  // Teardown closes AudioContext
  env.teardown();
  assert.equal(env.audioLog.closed, 1, 'teardown must close AudioContext cleanly');

  // Missing or throwing AudioContext fails silently without breaking dial
  const envBlocked = createEnv({ dark: false, audio: 'throw', lang: 'en-US' });
  envBlocked.runPlugin();
  const dialBlocked = envBlocked.document.body.querySelector('.dsh-ui-motion-dial');
  dialBlocked.dispatchEvent(new envBlocked.Event('contextmenu'));
  envBlocked.document.body.querySelector('[role="switch"][data-pref="tactileSound"]').click();
  dialBlocked.click();
  assert.equal(envBlocked.document.body.hasAttribute('data-ds-dark-theme'), true);
  envBlocked.teardown();
});

test('injects @property conic alive-border CSS for composer streaming/focus and celebrates completed N/N tasks', () => {
  const env = createEnv({ lang: 'en-US' });
  const header = env.document.createElement('button');
  header.className = 'task_header';
  header.setAttribute('aria-expanded', 'false');
  const lead = env.document.createElement('span');
  lead.className = 'task_lead';
  const progress = env.document.createElement('span');
  progress.className = 'task_progress';
  progress.textContent = '4 / 4 tasks completed';
  header.appendChild(lead);
  header.appendChild(progress);
  env.document.body.appendChild(header);

  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;
  assert.match(css, /@property --dsh-ui-motion-angle/);
  assert.match(css, /\[data-composer-card\]\[data-streaming="true"\]::after/);

  // Enable tactile sound to verify completion chime fires on 4/4
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  env.document.body.querySelector('[role="switch"][data-pref="tactileSound"]').click();
  const oscBefore = env.audioLog.oscillators.length;

  // Opening a 4 / 4 completed task header triggers micro-celebration class + chime, then cleans up
  header.click();
  assert.equal(lead.classList.contains('dsh-ui-motion-celebrate'), true);
  assert.ok(env.audioLog.oscillators.length > oscBefore, 'completed N/N task should trigger harmonic chime when tactileSound is on');
  env.advanceTimers(700);
  assert.equal(lead.classList.contains('dsh-ui-motion-celebrate'), false);

  // Incomplete 2 / 4 must NOT trigger micro-celebration
  progress.textContent = '2 / 4 tasks completed';
  header.click();
  assert.equal(lead.classList.contains('dsh-ui-motion-celebrate'), false);

  env.teardown();
});

test('guards malformed startViewTransition return value and honors optional __DSH_UI_MOTION_TIME_SCALE__', () => {
  const env = createEnv({
    dark: false,
    lang: 'en-US',
    startViewTransition(cb) {
      cb();
      return null; // malformed host polyfill
    },
  });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.click();
  assert.equal(env.document.body.hasAttribute('data-ds-dark-theme'), true);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-radial'), false);
  env.flushRaf(200, 16);
  assert.equal(env.document.documentElement.hasAttribute('data-dsh-ui-motion-theme-switching'), false);

  // Slow-mo time scale slows spring progression cleanly from rest (0 -> 1)
  env.window.__DSH_UI_MOTION_TIME_SCALE__ = 0.25;
  dial.click();
  const thumb = dial.querySelector('.dsh-ui-motion-dial__thumb');
  env.flushRaf(5, 16);
  const posSlow = parseFloat(thumb.style.transform.match(/translate3d\(([^p]+)px/)[1]);
  assert.ok(posSlow > 0 && posSlow < 8, `0.25x slow-mo should advance slowly from 0 in 5 frames, got ${posSlow}`);

  env.teardown();
});

test('uses DSH ctx.locale service when available even if html[lang] is hardcoded to en', () => {
  const env = createEnv({ lang: 'en', dshLocale: 'zh', dark: false });
  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  assert.equal(dial.getAttribute('aria-label'), '浅色外观');
  assert.equal(dial.querySelector('.dsh-ui-motion-dial__tip'), null);

  dial.dispatchEvent(new env.Event('contextmenu'));
  const title = env.document.body.querySelector('.dsh-ui-motion-popover__title');
  assert.equal(title.textContent, '界面动效');

  // Switching DSH locale dynamically updates labels
  env.setDshLocale('en');
  assert.equal(dial.getAttribute('aria-label'), 'Light appearance');
  assert.equal(env.document.body.querySelector('.dsh-ui-motion-popover__title').textContent, 'UI Motion');
  env.teardown();
});

function selectImmersiveSound(env) {
  const immersive = env.document.querySelector('[data-pref-group="soundMode"] [value="immersive"]');
  assert.ok(immersive, 'sound mode options should be available after enabling sound');
  immersive.click();
}

test('immersive mode plays distinct throttled hover and press sounds across sidebar controls', () => {
  const env = createEnv({ lang: 'zh-CN' });
  const rowA = env.document.createElement('button');
  rowA.className = 'sidebar_panelRow';
  const rowB = env.document.createElement('button');
  rowB.className = 'sidebar_panelRow';
  const sessionItem = env.document.createElement('div');
  sessionItem.setAttribute('role', 'treeitem');
  sessionItem.setAttribute('data-row-key', 'session:1');
  env.document.body.appendChild(rowA);
  env.document.body.appendChild(rowB);
  env.document.body.appendChild(sessionItem);

  env.runPlugin();

  // Off by default: hover & click create 0 AudioContexts
  rowA.dispatchEvent(new env.Event('pointerover'));
  rowA.click();
  assert.equal(env.audioLog.contexts.length, 0);

  // Enable tactileSound
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  env.document.body.querySelector('[role="switch"][data-pref="tactileSound"]').click();
  selectImmersiveSound(env);
  const baseCount = env.audioLog.oscillators.length;

  // Hovering rowA plays a soft high hover tone
  env.advanceTimers(100);
  rowA.dispatchEvent(new env.Event('pointerover'));
  assert.equal(env.audioLog.oscillators.length, baseCount + 1, 'hovering sidebar row should play 1 airy hover tick');
  const hoverOsc1 = env.audioLog.oscillators[baseCount];
  assert.ok(hoverOsc1.initialFreq >= 1200, `hover tone should be high & airy, got ${hoverOsc1.initialFreq}`);

  // Re-entering same rowA does not replay
  rowA.dispatchEvent(new env.Event('pointerover'));
  assert.equal(env.audioLog.oscillators.length, baseCount + 1, 'staying on same row must not replay hover sound');

  // Sweeping to rowB within 15ms of rowA's hover sound is throttled; after 50ms it plays cleanly
  env.advanceTimers(15);
  rowB.dispatchEvent(new env.Event('pointerover'));
  assert.equal(env.audioLog.oscillators.length, baseCount + 1, 'rapid hover within cooldown should be throttled');

  env.advanceTimers(50);
  sessionItem.dispatchEvent(new env.Event('pointerover'));
  assert.equal(env.audioLog.oscillators.length, baseCount + 2, 'hovering next item after cooldown plays hover sound');

  // Clicking rowB plays a distinct grounded press sound (deeper primary body than hover)
  const beforeClick = env.audioLog.oscillators.length;
  rowB.click();
  assert.ok(env.audioLog.oscillators.length >= beforeClick + 2, 'click should play layered press sound');
  const clickBody = env.audioLog.oscillators[beforeClick];
  assert.ok(clickBody.initialFreq <= 600, `click body should be deeper than hover, got ${clickBody.initialFreq}`);
  assert.notEqual(clickBody.initialFreq, hoverOsc1.initialFreq);

  // Clicking Pixel Dial still plays only dial's 2 oscillators (not double-fired with press)
  const beforeDial = env.audioLog.oscillators.length;
  dial.click();
  assert.equal(env.audioLog.oscillators.length - beforeDial, 2, 'dial click must not double-fire generic press sound');

  env.teardown();
  assert.equal(env.windowEmitter._listenerCount(), 0);
});

test('injects CSS for conversation/code polish, dialogs/toasts/controls, slim scrollbars, resize handles, and ambient glow', () => {
  const env = createEnv({ lang: 'zh-CN' });
  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;

  // Pack 1: Conversation & Code Craft
  assert.match(css, /::selection/);
  assert.match(css, /\.dsh-ui-motion-copy-flash/);
  assert.match(css, /details::details-content/);
  assert.match(css, /tbody tr:hover/);
  assert.match(css, /blockquote:hover/);

  // Pack 2: Dialogs, Toasts & Form Controls
  assert.match(css, /\[role="dialog"\]/);
  assert.match(css, /\[role="alert"\]/);
  assert.match(css, /\[role="option"\]/);

  // Pack 3: Scrollbars, Resize Handle, Ripple
  assert.match(css, /::-webkit-scrollbar/);
  assert.match(css, /\[role="separator"\]/);
  assert.match(css, /\.dsh-ui-motion-ripple/);

  // Pack 4: Ambient Top Glow
  assert.match(css, /\.dsh-ui-motion-ambient/);
  const ambient = env.document.body.querySelector('.dsh-ui-motion-ambient');
  assert.ok(ambient, 'ambient top glow layer should be mounted');
  assert.equal(ambient.getAttribute('aria-hidden'), 'true');

  env.teardown();
  assert.equal(env.document.body.querySelector('.dsh-ui-motion-ambient'), null, 'teardown must remove ambient glow layer');
});

test('triggers copy shimmer flash and distinct copy chime on code copy buttons and cleans up on teardown', () => {
  const env = createEnv({ lang: 'zh-CN' });
  const pre = env.document.createElement('pre');
  const copyBtn = env.document.createElement('button');
  copyBtn.setAttribute('aria-label', '复制代码');
  pre.appendChild(copyBtn);
  env.document.body.appendChild(pre);

  env.runPlugin();
  // Enable tactile sound
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  env.document.body.querySelector('[role="switch"][data-pref="tactileSound"]').click();
  const beforeCopy = env.audioLog.oscillators.length;

  copyBtn.click();
  assert.equal(pre.classList.contains('dsh-ui-motion-copy-flash'), true, 'copy button should flash parent pre block');
  assert.equal(env.audioLog.oscillators.length - beforeCopy, 2, 'copy click should play 2-note chime without double-firing press sound');
  assert.ok(env.audioLog.oscillators[beforeCopy].initialFreq >= 1000, 'copy chime should be bright and distinct from press body');

  env.advanceTimers(550);
  assert.equal(pre.classList.contains('dsh-ui-motion-copy-flash'), false, 'copy flash class should clear after animation');

  // Active flash is stripped cleanly on teardown
  copyBtn.click();
  assert.equal(pre.classList.contains('dsh-ui-motion-copy-flash'), true);
  env.teardown();
  assert.equal(pre.classList.contains('dsh-ui-motion-copy-flash'), false, 'teardown must remove active copy flash');
});

test('extends hover and press sounds to summary disclosures, listbox options, switches, and dialog buttons', () => {
  const env = createEnv({ lang: 'en-US' });
  const details = env.document.createElement('details');
  const summary = env.document.createElement('summary');
  details.appendChild(summary);
  const opt = env.document.createElement('div');
  opt.setAttribute('role', 'option');
  const dialog = env.document.createElement('div');
  dialog.setAttribute('role', 'dialog');
  const dialogBtn = env.document.createElement('button');
  dialog.appendChild(dialogBtn);
  env.document.body.appendChild(details);
  env.document.body.appendChild(opt);
  env.document.body.appendChild(dialog);

  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  env.document.body.querySelector('[role="switch"][data-pref="tactileSound"]').click();
  selectImmersiveSound(env);

  env.advanceTimers(100);
  const beforeHover = env.audioLog.oscillators.length;
  summary.dispatchEvent(new env.Event('pointerover'));
  assert.equal(env.audioLog.oscillators.length, beforeHover + 1, 'summary hover should play hover detent');

  env.advanceTimers(100);
  opt.dispatchEvent(new env.Event('pointerover'));
  assert.equal(env.audioLog.oscillators.length, beforeHover + 2, 'option hover should play hover detent');

  const beforeClick = env.audioLog.oscillators.length;
  dialogBtn.click();
  assert.ok(env.audioLog.oscillators.length >= beforeClick + 2, 'dialog button click should play press sound');

  env.teardown();
});

test('spawns micro-ripple on interactive pointerdown, ignores text/inputs/dial/reduced-motion, and cleans up on finish & teardown', async () => {
  const env = createEnv({ lang: 'en-US' });
  const btn = env.document.createElement('button');
  const input = env.document.createElement('input');
  const para = env.document.createElement('p');
  env.document.body.appendChild(btn);
  env.document.body.appendChild(input);
  env.document.body.appendChild(para);

  env.runPlugin();
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');

  // Non-interactive text, input, right-click, and dial must NOT spawn ripples
  para.dispatchEvent(new env.Event('pointerdown', { clientX: 50, clientY: 50, button: 0 }));
  input.dispatchEvent(new env.Event('pointerdown', { clientX: 60, clientY: 60, button: 0 }));
  btn.dispatchEvent(new env.Event('pointerdown', { clientX: 70, clientY: 70, button: 2 }));
  dial.dispatchEvent(new env.Event('pointerdown', { clientX: 80, clientY: 80, button: 0 }));
  assert.equal(env.document.body.querySelectorAll('.dsh-ui-motion-ripple').length, 0);

  // Interactive button primary pointerdown spawns ripple at pointer coordinates
  btn.dispatchEvent(new env.Event('pointerdown', { clientX: 120, clientY: 240, button: 0 }));
  const ripples = env.document.body.querySelectorAll('.dsh-ui-motion-ripple');
  assert.equal(ripples.length, 1, 'interactive button press should spawn 1 micro-ripple');
  assert.equal(ripples[0].style.left, '120px');
  assert.equal(ripples[0].style.top, '240px');
  assert.equal(ripples[0].animations.length, 1);

  // Finishing animation removes ripple node
  ripples[0].animations[0].finish();
  await Promise.resolve();
  assert.equal(env.document.body.querySelectorAll('.dsh-ui-motion-ripple').length, 0, 'finished ripple must be removed');

  // Reduced motion suppresses ripples
  env.triggerMedia('(prefers-reduced-motion: reduce)', true);
  btn.dispatchEvent(new env.Event('pointerdown', { clientX: 100, clientY: 100, button: 0 }));
  assert.equal(env.document.body.querySelectorAll('.dsh-ui-motion-ripple').length, 0);

  // Unfinished ripple is cleaned up on teardown
  env.triggerMedia('(prefers-reduced-motion: reduce)', false);
  btn.dispatchEvent(new env.Event('pointerdown', { clientX: 110, clientY: 110, button: 0 }));
  assert.equal(env.document.body.querySelectorAll('.dsh-ui-motion-ripple').length, 1);
  env.teardown();
  assert.equal(env.document.body.querySelectorAll('.dsh-ui-motion-ripple').length, 0, 'teardown must remove active ripples');
});

test('persists and sanitizes lightLevel from legacy or corrupt storage, syncs html attribute, and localizes popover labels', () => {
  // Legacy storage (including obsolete motionTheme) preserves tactileSound/lightLevel cleanly
  const legacyStorage = new Map([['dsh-ui-motion.prefs', JSON.stringify({ motionTheme: 'classic', tactileSound: true, followSystem: false })]]);
  const envLegacy = createEnv({ storage: legacyStorage, lang: 'en-US' });
  envLegacy.runPlugin();
  assert.equal(envLegacy.document.documentElement.hasAttribute('data-dsh-ui-motion-theme'), false);
  assert.equal(envLegacy.document.documentElement.getAttribute('data-dsh-ui-motion-light'), 'balanced');
  envLegacy.document.body.querySelector('.dsh-ui-motion-dial').dispatchEvent(new envLegacy.Event('contextmenu'));
  const enPopover = envLegacy.document.body.querySelector('.dsh-ui-motion-popover');
  assert.doesNotMatch(enPopover.textContent, /Motion theme|Classic/);
  assert.match(enPopover.textContent, /Light intensity/);
  assert.match(enPopover.textContent, /Subtle/);
  assert.match(enPopover.textContent, /Balanced/);
  assert.match(enPopover.textContent, /Vivid/);
  assert.equal(enPopover.querySelector('[role="switch"][data-pref="tactileSound"]').getAttribute('aria-checked'), 'true');
  envLegacy.teardown();
  assert.equal(envLegacy.document.documentElement.hasAttribute('data-dsh-ui-motion-light'), false);

  // Corrupt values sanitize cleanly to defaults and localize in zh-CN via ctx.locale
  const corruptStorage = new Map([['dsh-ui-motion.prefs', JSON.stringify({ lightLevel: 99, tactileSound: 'yes' })]]);
  const envZh = createEnv({ storage: corruptStorage, lang: 'en-US', dshLocale: 'zh' });
  envZh.runPlugin();
  assert.equal(envZh.document.documentElement.hasAttribute('data-dsh-ui-motion-theme'), false);
  assert.equal(envZh.document.documentElement.getAttribute('data-dsh-ui-motion-light'), 'balanced');
  envZh.document.body.querySelector('.dsh-ui-motion-dial').dispatchEvent(new envZh.Event('contextmenu'));
  const zhPopover = envZh.document.body.querySelector('.dsh-ui-motion-popover');
  assert.doesNotMatch(zhPopover.textContent, /动效主题|原版/);
  assert.match(zhPopover.textContent, /光感强度/);
  assert.match(zhPopover.textContent, /弱/);
  assert.match(zhPopover.textContent, /均衡/);
  assert.match(zhPopover.textContent, /强/);
  assert.equal(zhPopover.querySelector('[role="switch"][data-pref="tactileSound"]').getAttribute('aria-checked'), 'false');
  envZh.teardown();
  assert.equal(envZh.document.documentElement.hasAttribute('data-dsh-ui-motion-light'), false);
});

test('applies Immersive Light Sense pure-white frosted crystal CSS as default without breaking composer, tabs, popover, or menus', () => {
  const env = createEnv({ lang: 'en-US' });
  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;

  // No dual-theme gating remains; intensity tokens sit directly on :root / html[data-dsh-ui-motion-light]
  assert.doesNotMatch(css, /data-dsh-ui-motion-theme="immersive"/);
  assert.match(css, /html\[data-dsh-ui-motion-light="weak"\][\s\S]{0,420}--dsh-ui-motion-rim-opacity:\s*0\.56/);
  assert.match(css, /html\[data-dsh-ui-motion-light="balanced"\][\s\S]{0,420}--dsh-ui-motion-rim-opacity:\s*0\.88/);
  assert.match(css, /html\[data-dsh-ui-motion-light="strong"\][\s\S]{0,420}--dsh-ui-motion-rim-opacity:\s*1\b/);
  assert.match(css, /--dsh-ui-motion-rim-width:\s*1px/);
  assert.match(css, /--dsh-ui-motion-rim-width:\s*1\.5px/);

  // Achromatic pure-white frosted crystal palettes (no screen-wide neon orb or cyberpunk rainbow)
  assert.match(css, /--dsh-ui-motion-specular-core:\s*#ffffff/);
  assert.match(css, /--dsh-ui-motion-press-core:/);
  assert.match(css, /--dsh-ui-motion-glass-bg:/);
  assert.match(css, /body\[data-ds-dark-theme\][\s\S]{0,420}--dsh-ui-motion-glass-bg:/);
  assert.doesNotMatch(css, /\.dsh-ui-motion-light-field/);
  assert.doesNotMatch(css, /--dsh-ui-motion-prism-rose/);

  // 1px–1.5px masked pure-white bevel rim on dual-layer targets + non-conflicting composer ::before, tab ::before, menuitem ::before
  assert.match(css, /\[role="treeitem"\]\[data-row-key\]::after/);
  assert.match(css, /pre::after/);
  assert.match(css, /\.dsh-ui-motion-popover::after/);
  assert.match(css, /\[data-composer-card\]::before/);
  assert.match(css, /\[data-conversation-tabs\]\s+\[role="tab"\]::before/);
  assert.match(css, /\[role="menuitem"\]:not\(\[aria-disabled="true"\]\):not\(:disabled\)::before/);
  assert.match(css, /mask-composite:\s*exclude/);

  // Proximity rim + surface spill, hold-aware press internal bloom + bevel surge, and frosted crystal ripple
  assert.match(css, /\[data-dsh-ui-motion-prox="1"\]:not\(:hover\)/);
  assert.match(css, /\[data-dsh-ui-motion-press-flash="1"\]/);
  assert.match(css, /\.dsh-ui-motion-ripple::after/);
  assert.match(css, /\[data-composer-card\]\[data-streaming="true"\]::after/);

  // Safety invariants: popover stays position: fixed; [role="menu"] itself never gets opacity/filter
  assert.doesNotMatch(css, /\.dsh-ui-motion-popover(?![_a-zA-Z0-9-])[^{]*\{[^}]*position:\s*relative/);
  assert.doesNotMatch(css, /\[role="menu"\](?!\s*>\s*\[role="presentation"\])(?![^{]*\[role="menuitem"\])[^{]*\{[^}]*(?:opacity|filter):/);

  // Unified frosted-crystal hover (no dead 130px blue spotlight, dark dial stays smoked glass, dark file-tree & pre match)
  assert.doesNotMatch(css, /130px circle at var\(--dsh-ui-motion-pointer-x/);
  assert.match(css, /\.dsh-ui-motion-dial\[data-mode="dark"\]:hover \.dsh-ui-motion-dial__track[\s\S]{0,180}rgba\(58,\s*61,\s*70,\s*0\.72\)/);
  assert.match(css, /body\[data-ds-dark-theme\]\s+pre:hover/);
  assert.match(css, /body\[data-ds-dark-theme\]\s+li\[data-files-entry\]\s*>\s*div:first-child:has\(>\s*button\)/);

  env.teardown();
});

test('illuminates nearby siblings within proximity radius continuously across container gaps, caps to 12 neighbors, and caches rects', () => {
  const env = createEnv({ lang: 'en-US' });
  const sidebar = env.document.createElement('div');
  const rows = [];
  for (let i = 0; i < 15; i += 1) {
    const row = env.document.createElement('button');
    row.className = 'sidebar_panelRow';
    // 40px tall + 4px gap = 44px pitch
    const top = 100 + i * 44;
    row._rect = { left: 10, top, width: 200, height: 40, right: 210, bottom: top + 40 };
    sidebar.appendChild(row);
    rows.push(row);
  }
  const tablist = env.document.createElement('div');
  tablist.setAttribute('data-conversation-tabs', '');
  tablist._rect = { left: 300, top: 20, width: 320, height: 36, right: 620, bottom: 56 };
  const tab1 = env.document.createElement('button');
  tab1.setAttribute('role', 'tab');
  tab1._rect = { left: 300, top: 20, width: 80, height: 36, right: 380, bottom: 56 };
  const tab2 = env.document.createElement('button');
  tab2.setAttribute('role', 'tab');
  tab2._rect = { left: 400, top: 20, width: 80, height: 36, right: 480, bottom: 56 };
  tablist.appendChild(tab1);
  tablist.appendChild(tab2);
  const outside = env.document.createElement('p');
  env.document.body.appendChild(sidebar);
  env.document.body.appendChild(tablist);
  env.document.body.appendChild(outside);

  env.runPlugin();
  for (const r of rows) r._rectCalls = 0;

  // Hover row #7 (top=408, bottom=448): pointer at y=428
  rows[7].dispatchEvent(new env.Event('pointermove', { clientX: 60, clientY: 428 }));
  env.flushRaf(1, 16);

  // Adjacent rows #6 & #8 (distance 24px <= 124px) are lit; distant row #0 (dist > 280px) is not
  assert.equal(rows[6].getAttribute('data-dsh-ui-motion-prox'), '1');
  assert.equal(rows[8].getAttribute('data-dsh-ui-motion-prox'), '1');
  assert.equal(rows[7].hasAttribute('data-dsh-ui-motion-prox'), false, 'active hovered target must not get prox attr');
  assert.equal(rows[0].hasAttribute('data-dsh-ui-motion-prox'), false, 'distant row outside radius/window must stay unlit');
  const strength = parseFloat(rows[6].style.getPropertyValue('--dsh-ui-motion-prox-strength'));
  assert.ok(strength > 0 && strength <= 1, `expected prox strength in (0, 1], got ${strength}`);
  // Bounding check: at most 12 neighbors measured around row #7 (row #0 is 7 away -> outside 6-left/6-right cap)
  assert.equal(rows[0]._rectCalls, 0, 'items outside 12-neighbor window must not have getBoundingClientRect called');

  // Repeated pointermove on row #7 reuses cached rects
  const callsAfterFirst = rows[6]._rectCalls;
  rows[7].dispatchEvent(new env.Event('pointermove', { clientX: 80, clientY: 430 }));
  env.flushRaf(1, 16);
  assert.equal(rows[6]._rectCalls, callsAfterFirst, 'sibling rects must be cached between moves');

  // Row #2 is at top=188..228 -> dist from y=428 is 200px (> 164px balanced, <= 240px strong)
  assert.equal(rows[2].hasAttribute('data-dsh-ui-motion-prox'), false);
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  env.document.body.querySelector('[role="radio"][data-light-level="strong"]').click();
  rows[7].dispatchEvent(new env.Event('pointermove', { clientX: 80, clientY: 428 }));
  env.flushRaf(1, 16);
  assert.equal(rows[2].getAttribute('data-dsh-ui-motion-prox'), '1', 'strong mode 240px radius should reach 200px neighbor');

  // Gap continuity: pointer over tablist flex gap between tab1 (right=380) and tab2 (left=400) at x=390
  tablist.dispatchEvent(new env.Event('pointermove', { clientX: 390, clientY: 38 }));
  env.flushRaf(1, 16);
  assert.equal(tab1.getAttribute('data-dsh-ui-motion-prox'), '1', 'tab1 should stay lit while pointer crosses gap');
  assert.equal(tab2.getAttribute('data-dsh-ui-motion-prox'), '1', 'tab2 should stay lit while pointer crosses gap');
  assert.equal(rows[6].hasAttribute('data-dsh-ui-motion-prox'), false, 'previous group proximity must clear');

  // Moving to unrelated outside element clears proximity immediately
  outside.dispatchEvent(new env.Event('pointermove', { clientX: 10, clientY: 10 }));
  env.flushRaf(1, 16);
  assert.equal(tab1.hasAttribute('data-dsh-ui-motion-prox'), false);
  assert.equal(tab2.hasAttribute('data-dsh-ui-motion-prox'), false);

  // Blur clears proximity
  tablist.dispatchEvent(new env.Event('pointermove', { clientX: 390, clientY: 38 }));
  env.flushRaf(1, 16);
  assert.equal(tab1.getAttribute('data-dsh-ui-motion-prox'), '1');
  env.window.dispatchEvent(new env.Event('blur', { bubbles: false }));
  assert.equal(tab1.hasAttribute('data-dsh-ui-motion-prox'), false);

  env.teardown();
  assert.equal(rows[6].style.getPropertyValue('--dsh-ui-motion-prox-strength'), '');
  assert.equal(rows[6].style.getPropertyValue('--dsh-ui-motion-pointer-x'), '');
});

test('syncs nested [data-composer-card] pointer coordinates while hovering child buttons and clears proximity immediately on switch to weak', () => {
  const env = createEnv({ lang: 'en-US' });
  const composer = env.document.createElement('div');
  composer.setAttribute('data-composer-card', '');
  composer._rect = { left: 100, top: 400, width: 400, height: 120, right: 500, bottom: 520 };
  const addBtn = env.document.createElement('button');
  addBtn.className = 'composer_add';
  addBtn._rect = { left: 120, top: 470, width: 32, height: 32, right: 152, bottom: 502 };
  const sendBtn = env.document.createElement('button');
  sendBtn.className = 'composer_primary';
  sendBtn._rect = { left: 170, top: 470, width: 64, height: 32, right: 234, bottom: 502 };
  composer.appendChild(addBtn);
  composer.appendChild(sendBtn);

  const pre = env.document.createElement('pre');
  pre._rect = { left: 100, top: 100, width: 300, height: 80, right: 400, bottom: 180 };
  env.document.body.appendChild(pre);
  env.document.body.appendChild(composer);

  env.runPlugin();

  // Hovering child sendBtn syncs both sendBtn AND parent [data-composer-card], and lights sibling addBtn
  sendBtn.dispatchEvent(new env.Event('pointermove', { clientX: 190, clientY: 486 }));
  env.flushRaf(1, 16);
  assert.equal(sendBtn.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '20px');
  assert.equal(composer.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '90px');
  assert.equal(composer.style.getPropertyValue('--dsh-ui-motion-pointer-y'), '86px');
  assert.equal(addBtn.getAttribute('data-dsh-ui-motion-prox'), '1');

  // Switching to weak clears proximity immediately without waiting for pointerleave
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  env.document.body.querySelector('[role="radio"][data-light-level="weak"]').click();
  assert.equal(addBtn.hasAttribute('data-dsh-ui-motion-prox'), false, 'switching to weak must immediately clear proximity');

  // Switching back to balanced restores proximity and tracks pre optical surface directly
  env.document.body.querySelector('[role="radio"][data-light-level="balanced"]').click();
  sendBtn.dispatchEvent(new env.Event('pointermove', { clientX: 190, clientY: 486 }));
  env.flushRaf(1, 16);
  assert.equal(addBtn.getAttribute('data-dsh-ui-motion-prox'), '1');
  pre.dispatchEvent(new env.Event('pointermove', { clientX: 150, clientY: 120 }));
  env.flushRaf(1, 16);
  assert.equal(pre.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '50px');

  env.teardown();
  assert.equal(composer.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '');
  assert.equal(pre.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '');
});

test('clips press light strictly inside optical controls (no external ripple) while scaling fallback ripple on plain controls by lightLevel', () => {
  const env = createEnv({ lang: 'en-US' });
  const row = env.document.createElement('button');
  row.className = 'sidebar_panelRow';
  row._rect = { left: 20, top: 40, width: 180, height: 36, right: 200, bottom: 76 };

  const pre = env.document.createElement('pre');
  pre._rect = { left: 20, top: 120, width: 300, height: 80, right: 320, bottom: 200 };
  const copyBtn = env.document.createElement('button');
  copyBtn.setAttribute('aria-label', 'Copy code');
  pre.appendChild(copyBtn);

  const composer = env.document.createElement('div');
  composer.setAttribute('data-composer-card', '');
  const textarea = env.document.createElement('textarea');
  composer.appendChild(textarea);

  env.document.body.appendChild(row);
  env.document.body.appendChild(pre);
  env.document.body.appendChild(composer);

  env.runPlugin();

  // Optical control press stays strictly clipped inside the control (0 external .dsh-ui-motion-ripple nodes)
  row.dispatchEvent(new env.Event('pointerdown', { clientX: 65, clientY: 58, button: 0 }));
  assert.equal(env.document.body.querySelectorAll('.dsh-ui-motion-ripple').length, 0, 'optical controls must clip press bloom internally without spawning outside ripple');
  assert.equal(row.getAttribute('data-dsh-ui-motion-press-flash'), '1');
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '45px');
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-y'), '18px');

  // Holding pointerdown keeps press-flash lit until pointerup
  env.advanceTimers(400);
  assert.equal(row.getAttribute('data-dsh-ui-motion-press-flash'), '1', 'press-flash must stay lit while pointer is held');
  env.window.dispatchEvent(new env.Event('pointerup', { bubbles: false }));
  env.advanceTimers(280);
  assert.equal(row.hasAttribute('data-dsh-ui-motion-press-flash'), false, 'press-flash must decay after pointerup');

  // Plain button outside PRESS_FLASH_TARGETS still spawns 380ms crystal ripple (balanced: 0.72), without flashing container pre
  copyBtn.dispatchEvent(new env.Event('pointerdown', { clientX: 100, clientY: 140, button: 0 }));
  const rip1 = env.document.body.querySelector('.dsh-ui-motion-ripple');
  assert.ok(rip1);
  assert.equal(rip1.animations[0].options.duration, 380);
  assert.equal(rip1.animations[0].keyframes[0].opacity, 0.72);
  assert.equal(pre.hasAttribute('data-dsh-ui-motion-press-flash'), false, 'pre container must not get press-flash');
  textarea.dispatchEvent(new env.Event('pointerdown', { clientX: 50, clientY: 50, button: 0 }));
  assert.equal(composer.hasAttribute('data-dsh-ui-motion-press-flash'), false, 'composer container must not get press-flash');

  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  const popover = env.document.body.querySelector('.dsh-ui-motion-popover');
  const soundSwitch = popover.querySelector('[role="switch"][data-pref="tactileSound"]');
  soundSwitch.dispatchEvent(new env.Event('pointerdown', { clientX: 20, clientY: 20, button: 0 }));
  assert.equal(popover.hasAttribute('data-dsh-ui-motion-press-flash'), false, 'popover container must not get press-flash');

  // Weak vs Strong lightLevel scales fallback ripple peak opacity on plain buttons
  popover.querySelector('[role="radio"][data-light-level="weak"]').click();
  copyBtn.dispatchEvent(new env.Event('pointerdown', { clientX: 70, clientY: 60, button: 0 }));
  const weakRip = env.document.body.querySelectorAll('.dsh-ui-motion-ripple');
  assert.equal(weakRip[weakRip.length - 1].animations[0].keyframes[0].opacity, 0.52);

  popover.querySelector('[role="radio"][data-light-level="strong"]').click();
  copyBtn.dispatchEvent(new env.Event('pointerdown', { clientX: 70, clientY: 60, button: 0 }));
  const strongRip = env.document.body.querySelectorAll('.dsh-ui-motion-ripple');
  assert.equal(strongRip[strongRip.length - 1].animations[0].keyframes[0].opacity, 0.9);

  // Teardown strips active optical hold flash cleanly
  row.dispatchEvent(new env.Event('pointerdown', { clientX: 65, clientY: 58, button: 0 }));
  assert.equal(row.getAttribute('data-dsh-ui-motion-press-flash'), '1');
  env.teardown();
  assert.equal(row.hasAttribute('data-dsh-ui-motion-press-flash'), false);
});

test('clears transient proximity and press-flash on prefers-reduced-motion ON and recovers cleanly when toggled OFF', () => {
  const env = createEnv({ lang: 'en-US' });
  const sidebar = env.document.createElement('div');
  const rowA = env.document.createElement('button');
  rowA.className = 'sidebar_panelRow';
  rowA._rect = { left: 10, top: 100, width: 200, height: 36, right: 210, bottom: 136 };
  const rowB = env.document.createElement('button');
  rowB.className = 'sidebar_panelRow';
  rowB._rect = { left: 10, top: 140, width: 200, height: 36, right: 210, bottom: 176 };
  const plainBtn = env.document.createElement('button');
  sidebar.appendChild(rowA);
  sidebar.appendChild(rowB);
  env.document.body.appendChild(sidebar);
  env.document.body.appendChild(plainBtn);

  env.runPlugin();
  rowA.dispatchEvent(new env.Event('pointermove', { clientX: 50, clientY: 118 }));
  env.flushRaf(1, 16);
  rowA.dispatchEvent(new env.Event('pointerdown', { clientX: 50, clientY: 118, button: 0 }));
  plainBtn.dispatchEvent(new env.Event('pointerdown', { clientX: 80, clientY: 80, button: 0 }));
  assert.equal(rowB.getAttribute('data-dsh-ui-motion-prox'), '1');
  assert.equal(rowA.getAttribute('data-dsh-ui-motion-press-flash'), '1');
  assert.equal(env.document.body.querySelectorAll('.dsh-ui-motion-ripple').length, 1);

  // Turning reduced motion ON clears transient artifacts immediately, keeps html light attr
  env.triggerMedia('(prefers-reduced-motion: reduce)', true);
  assert.equal(rowB.hasAttribute('data-dsh-ui-motion-prox'), false);
  assert.equal(rowA.hasAttribute('data-dsh-ui-motion-press-flash'), false);
  assert.equal(env.document.body.querySelectorAll('.dsh-ui-motion-ripple').length, 0);
  assert.equal(env.document.documentElement.getAttribute('data-dsh-ui-motion-light'), 'balanced');

  // Turning reduced motion OFF recovers optical interactions without reloading plugin
  env.triggerMedia('(prefers-reduced-motion: reduce)', false);
  rowA.dispatchEvent(new env.Event('pointermove', { clientX: 55, clientY: 120 }));
  env.flushRaf(1, 16);
  rowA.dispatchEvent(new env.Event('pointerdown', { clientX: 55, clientY: 120, button: 0 }));
  assert.equal(rowB.getAttribute('data-dsh-ui-motion-prox'), '1');
  assert.equal(rowA.getAttribute('data-dsh-ui-motion-press-flash'), '1');

  env.teardown();
});

test('press-flash CSS strictly outranks hover and proximity selectors without leaking onto tab ::after', () => {
  const env = createEnv({ lang: 'en-US' });
  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;

  assert.doesNotMatch(
    css,
    /(?:^|[\s,}])\[data-dsh-ui-motion-press-flash="1"\]::after/,
    'unscoped press-flash ::after must not exist (leaks onto tab underline and loses hover specificity)',
  );
  assert.match(css, /button\[class\*="_panelRow"\]\[data-dsh-ui-motion-press-flash="1"\]::after/);
  assert.match(css, /\[data-composer-card\]\s+button\[class\*="_primary"\]:not\(:disabled\)\[data-dsh-ui-motion-press-flash="1"\]::after/);
  assert.match(css, /\[role="menuitem"\]:not\(\[aria-disabled="true"\]\):not\(:disabled\)\[data-dsh-ui-motion-press-flash="1"\]::before/);
  assert.match(css, /\[data-dsh-ui-motion-prox="1"\]:not\(:hover\):not\(\[data-dsh-ui-motion-press-flash="1"\]\)/);

  env.teardown();
});

test('keeps proximity continuous across gaps inside nested file-tree subdirectories', () => {
  const env = createEnv({ lang: 'en-US' });
  const outerUl = env.document.createElement('ul');
  const outerSiblingLi = env.document.createElement('li');
  outerSiblingLi.setAttribute('data-files-entry', 'file');
  const outerRow = env.document.createElement('div');
  const outerBtn = env.document.createElement('button');
  outerRow.appendChild(outerBtn);
  outerRow._rect = { left: 10, top: 20, width: 180, height: 28, right: 190, bottom: 48 };
  outerSiblingLi.appendChild(outerRow);

  const dirLi = env.document.createElement('li');
  dirLi.setAttribute('data-files-entry', 'directory');
  const dirRow = env.document.createElement('div');
  dirRow.appendChild(env.document.createElement('button'));
  dirRow._rect = { left: 10, top: 52, width: 180, height: 28, right: 190, bottom: 80 };
  dirLi.appendChild(dirRow);

  const innerUl = env.document.createElement('ul');
  const file1Li = env.document.createElement('li');
  file1Li.setAttribute('data-files-entry', 'file');
  const file1Row = env.document.createElement('div');
  file1Row.appendChild(env.document.createElement('button'));
  file1Row._rect = { left: 26, top: 84, width: 164, height: 28, right: 190, bottom: 112 };
  file1Li.appendChild(file1Row);

  const file2Li = env.document.createElement('li');
  file2Li.setAttribute('data-files-entry', 'file');
  const file2Row = env.document.createElement('div');
  file2Row.appendChild(env.document.createElement('button'));
  file2Row._rect = { left: 26, top: 118, width: 164, height: 28, right: 190, bottom: 146 };
  file2Li.appendChild(file2Row);

  innerUl.appendChild(file1Li);
  innerUl.appendChild(file2Li);
  dirLi.appendChild(innerUl);
  outerUl.appendChild(outerSiblingLi);
  outerUl.appendChild(dirLi);
  env.document.body.appendChild(outerUl);

  env.runPlugin();

  // Hover file1Row, then cross into the gap directly on innerUl (y=115 between file1 and file2)
  file1Row.dispatchEvent(new env.Event('pointermove', { clientX: 80, clientY: 98 }));
  env.flushRaf(1, 16);
  assert.equal(file2Row.getAttribute('data-dsh-ui-motion-prox'), '1');

  innerUl.dispatchEvent(new env.Event('pointermove', { clientX: 80, clientY: 115 }));
  env.flushRaf(1, 16);
  assert.equal(file1Row.getAttribute('data-dsh-ui-motion-prox'), '1', 'inner file1 must stay lit across nested ul gap');
  assert.equal(file2Row.getAttribute('data-dsh-ui-motion-prox'), '1', 'inner file2 must stay lit across nested ul gap');
  assert.equal(outerRow.hasAttribute('data-dsh-ui-motion-prox'), false, 'outer list sibling must not be evaluated for nested ul gap');

  env.teardown();
});

test('preserves the last neighbor on container gap hover near the bottom of a >12-item list', () => {
  const env = createEnv({ lang: 'en-US' });
  const sidebar = env.document.createElement('div');
  const rows = [];
  for (let i = 0; i < 15; i += 1) {
    const row = env.document.createElement('button');
    row.className = 'sidebar_panelRow';
    const top = 100 + i * 44;
    row._rect = { left: 10, top, width: 200, height: 40, right: 210, bottom: top + 40 };
    sidebar.appendChild(row);
    rows.push(row);
  }
  env.document.body.appendChild(sidebar);
  env.runPlugin();

  // Hover row #13 (top=672..712), then cross into gap on sidebar between row #13 and row #14 (y=714)
  rows[13].dispatchEvent(new env.Event('pointermove', { clientX: 60, clientY: 692 }));
  env.flushRaf(1, 16);
  assert.equal(rows[14].getAttribute('data-dsh-ui-motion-prox'), '1');

  sidebar.dispatchEvent(new env.Event('pointermove', { clientX: 60, clientY: 714 }));
  env.flushRaf(1, 16);
  assert.equal(rows[14].getAttribute('data-dsh-ui-motion-prox'), '1', 'last item in >12 list must stay lit across bottom gap');

  env.teardown();
});

test('invalidates cached pointer-light rects on layout-shifting click and input events', () => {
  const env = createEnv({ lang: 'en-US' });
  const row = env.document.createElement('button');
  row.className = 'sidebar_panelRow';
  row._rect = { left: 10, top: 20, width: 200, height: 36, right: 210, bottom: 56 };
  const textarea = env.document.createElement('textarea');
  env.document.body.appendChild(row);
  env.document.body.appendChild(textarea);

  env.runPlugin();
  row._rectCalls = 0;

  row.dispatchEvent(new env.Event('pointermove', { clientX: 50, clientY: 32 }));
  env.flushRaf(1, 16);
  assert.equal(row._rectCalls, 1);
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-y'), '12px');

  // Click shifts layout -> next move re-reads rect
  env.document.body.dispatchEvent(new env.Event('click'));
  row._rect = { left: 10, top: 100, width: 200, height: 36, right: 210, bottom: 136 };
  row.dispatchEvent(new env.Event('pointermove', { clientX: 50, clientY: 118 }));
  env.flushRaf(1, 16);
  assert.equal(row._rectCalls, 2);
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-y'), '18px');

  // Input shifts layout -> next move re-reads rect
  textarea.dispatchEvent(new env.Event('input'));
  row._rect = { left: 10, top: 160, width: 200, height: 36, right: 210, bottom: 196 };
  row.dispatchEvent(new env.Event('pointermove', { clientX: 50, clientY: 170 }));
  env.flushRaf(1, 16);
  assert.equal(row._rectCalls, 3);
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-y'), '10px');

  env.teardown();
});

test('tracks pointer X on overhead skylight aurora cleanly without mounting a screen-wide light orb, and masks away from native Windows caption controls (titleBarOverlay)', () => {
  // Windows default reserves 138px right caption inset and mounts no screen-wide light-field orb
  const winEnv = createEnv({ platform: 'Win32', innerWidth: 1200, innerHeight: 800 });
  winEnv.runPlugin();
  assert.equal(winEnv.document.body.querySelector('.dsh-ui-motion-light-field'), null, 'screen-wide orb should not be mounted');
  assert.equal(winEnv.document.documentElement.style.getPropertyValue('--dsh-ui-motion-wco-right'), '138px');

  const css = winEnv.document.head.querySelector('style[data-dsh-ui-motion]').textContent;
  assert.match(css, /\.dsh-ui-motion-ambient\s*\{[^}]*mask-image:[^}]*--dsh-ui-motion-wco-right/);

  // Pointer near top-right caption buttons keeps aurora focal X safely left of the cutout
  winEnv.document.body.dispatchEvent(new winEnv.Event('pointermove', { clientX: 1180, clientY: 20 }));
  winEnv.flushRaf(1, 16);
  const ambient = winEnv.document.body.querySelector('.dsh-ui-motion-ambient');
  const ambientPct = parseFloat(ambient.style.getPropertyValue('--dsh-ui-motion-ambient-x'));
  assert.ok(ambientPct <= 76, `expected aurora focal X <= 76% to avoid WCO cutout, got ${ambientPct}%`);

  // Pointer at mid-left tracks smoothly via 1 coalesced rAF and settles with 0 idle rAFs
  winEnv.document.body.dispatchEvent(new winEnv.Event('pointermove', { clientX: 360, clientY: 120 }));
  winEnv.flushRaf(1, 16);
  assert.equal(ambient.style.getPropertyValue('--dsh-ui-motion-ambient-x'), '30.0%');
  assert.equal(winEnv.rafQueue.size, 0, 'skylight aurora tracking leaves 0 idle rAF loops');

  winEnv.teardown();
  assert.equal(winEnv.document.documentElement.style.getPropertyValue('--dsh-ui-motion-wco-right'), '');

  // macOS has traffic lights on left -> 0px right inset
  const macEnv = createEnv({ platform: 'MacIntel', innerWidth: 1200 });
  macEnv.runPlugin();
  assert.equal(macEnv.document.documentElement.style.getPropertyValue('--dsh-ui-motion-wco-right'), '0px');
  macEnv.teardown();

  // WCO geometry updates dynamically from right controls to left controls without polling on pointermove
  const wcoEnv = createEnv({
    platform: 'Win32',
    innerWidth: 1200,
    wco: { visible: true, rect: { x: 0, y: 0, width: 1050, height: 38 } },
  });
  let wcoQueries = 0;
  const origGetRect = wcoEnv.navigator.windowControlsOverlay.getTitlebarAreaRect;
  wcoEnv.navigator.windowControlsOverlay.getTitlebarAreaRect = () => {
    wcoQueries += 1;
    return origGetRect();
  };
  wcoEnv.runPlugin();
  assert.equal(wcoEnv.document.documentElement.style.getPropertyValue('--dsh-ui-motion-wco-right'), '150px');
  const queriesAfterMount = wcoQueries;
  wcoEnv.document.body.dispatchEvent(new wcoEnv.Event('pointermove', { clientX: 500, clientY: 40 }));
  wcoEnv.document.body.dispatchEvent(new wcoEnv.Event('pointermove', { clientX: 1180, clientY: 20 }));
  wcoEnv.flushRaf(1, 16);
  assert.equal(wcoQueries, queriesAfterMount, 'pointermove must reuse cached WCO inset without calling getTitlebarAreaRect');
  assert.ok(parseFloat(wcoEnv.document.body.querySelector('.dsh-ui-motion-ambient').style.getPropertyValue('--dsh-ui-motion-ambient-x')) <= 76);

  wcoEnv.navigator.windowControlsOverlay._setState({
    visible: true,
    rect: { x: 78, y: 0, width: 1122, height: 38 },
  });
  wcoEnv.flushRaf(2, 16);
  assert.equal(wcoEnv.document.documentElement.style.getPropertyValue('--dsh-ui-motion-wco-right'), '0px');
  wcoEnv.document.body.dispatchEvent(new wcoEnv.Event('pointermove', { clientX: 1180, clientY: 20 }));
  wcoEnv.flushRaf(1, 16);
  assert.equal(wcoEnv.document.body.querySelector('.dsh-ui-motion-ambient').style.getPropertyValue('--dsh-ui-motion-ambient-x'), '88.0%');
  wcoEnv.teardown();
});

test('extends frosted-crystal bevel rim & press optics to Pixel Dial, compact toolbar icon buttons, and keyboard focus-visible', () => {
  const env = createEnv({ lang: 'en-US' });
  const iconBtn = env.document.createElement('button');
  iconBtn.className = 'header_iconButton';
  iconBtn._rect = { left: 200, top: 10, width: 32, height: 32, right: 232, bottom: 42 };
  env.document.body.appendChild(iconBtn);

  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;

  // Pixel Dial self-optics: bevel rim ::after + active press compression
  assert.match(css, /\.dsh-ui-motion-dial__track::after/);
  assert.match(css, /\.dsh-ui-motion-dial:active\s*\{[^}]*scale:\s*0\.96/);

  // Compact toolbar icon buttons use 0-specificity :where() stacking context & frosted-crystal layers
  assert.match(css, /:where\([\s\S]{0,420}button\[class\*="_iconButton"\]:not\(:disabled\)[\s\S]{0,420}\)\s*\{[^}]*position:\s*relative/);
  assert.match(css, /button\[class\*="_iconButton"\]:not\(:disabled\)::after/);
  assert.match(css, /button\[class\*="_iconButton"\]:not\(:disabled\)\[data-dsh-ui-motion-press-flash="1"\]::after/);

  // Keyboard focus-visible uses unified achromatic crystal ring & centered optical bevel rim
  assert.match(css, /body\[data-ds-dark-theme\]\s*:where\([\s\S]{0,300}\):not\(\.dsh-ui-motion-dial\):focus-visible\s*\{[^}]*rgba\(255,\s*255,\s*255,\s*0\.78\)/);
  assert.match(css, /button\[class\*="_panelRow"\]:focus-visible:not\(:hover\)[^{]*\{[^}]*--dsh-ui-motion-pointer-x:\s*50%/);

  // Runtime: Pixel Dial tracks pointer coordinates on hover for its 1px bevel rim
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial._rect = { left: 976, top: 1, width: 76, height: 38, right: 1052, bottom: 39 };
  dial.dispatchEvent(new env.Event('pointermove', { clientX: 1000, clientY: 19 }));
  env.flushRaf(1, 16);
  assert.equal(dial.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '24px');
  assert.equal(dial.style.getPropertyValue('--dsh-ui-motion-pointer-y'), '18px');

  // Runtime: compact toolbar icon button tracks pointer coordinates and clips press bloom internally (0 external ripples)
  iconBtn.dispatchEvent(new env.Event('pointermove', { clientX: 214, clientY: 22 }));
  env.flushRaf(1, 16);
  assert.equal(iconBtn.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '14px');
  assert.equal(iconBtn.style.getPropertyValue('--dsh-ui-motion-pointer-y'), '12px');

  iconBtn.dispatchEvent(new env.Event('pointerdown', { clientX: 214, clientY: 22, button: 0 }));
  assert.equal(iconBtn.getAttribute('data-dsh-ui-motion-press-flash'), '1');
  assert.equal(env.document.body.querySelectorAll('.dsh-ui-motion-ripple').length, 0);

  env.teardown();
  assert.equal(dial.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '');
  assert.equal(iconBtn.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '');
  assert.equal(iconBtn.hasAttribute('data-dsh-ui-motion-press-flash'), false);
});

test('renders primary composer button ::before specular layer with content and foreground z-index', () => {
  const env = createEnv({ lang: 'en-US' });
  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;

  // _primary::before must be part of the base pseudo-element block that declares content: ""
  assert.match(
    css,
    /\[data-composer-card\]\s+button\[class\*="_primary"\]::before[\s\S]{0,900}\{\s*content:\s*""/,
    '_primary::before must declare content: "" so hover/focus/press internal scatter actually renders',
  );
  // _primary::before sits at z-index: 0 above the solid accent fill
  assert.match(
    css,
    /\[data-composer-card\]\s+button\[class\*="_primary"\]::before\s*\{[^}]*z-index:\s*0\b/,
    '_primary::before must paint above the solid primary fill at z-index: 0',
  );

  env.teardown();
});

test('prunes disconnected DOM nodes from pointer, magnetic, and press caches before teardown', () => {
  const env = createEnv({ lang: 'en-US' });
  const composer = env.document.createElement('div');
  composer.setAttribute('data-composer-card', '');
  composer._rect = { left: 100, top: 400, width: 400, height: 120, right: 500, bottom: 520 };
  const sendBtn = env.document.createElement('button');
  sendBtn.className = 'composer_primary';
  sendBtn._rect = { left: 170, top: 470, width: 64, height: 32, right: 234, bottom: 502 };
  composer.appendChild(sendBtn);
  env.document.body.appendChild(composer);

  env.runPlugin();

  // Populate touched, magTouched, and pressTouched with sendBtn
  sendBtn.dispatchEvent(new env.Event('pointermove', { clientX: 195, clientY: 486 }));
  env.flushRaf(1, 16);
  sendBtn.dispatchEvent(new env.Event('pointerdown', { clientX: 195, clientY: 486, button: 0 }));
  env.window.dispatchEvent(new env.Event('pointerup', { bubbles: false }));

  // Detach sendBtn (simulating React unmounting an old conversation/menu)
  sendBtn.remove();

  // Trigger lifecycle cleanup (layout-shifting click + pointerup)
  env.document.body.dispatchEvent(new env.Event('click'));
  env.window.dispatchEvent(new env.Event('pointerup', { bubbles: false }));

  // Spy on removeProperty: if detached sendBtn was pruned, teardown must NOT still hold or touch it
  let touchedOnTeardown = 0;
  const origRemoveProperty = sendBtn.style.removeProperty;
  sendBtn.style.removeProperty = (name) => {
    touchedOnTeardown += 1;
    return origRemoveProperty(name);
  };

  env.teardown();
  assert.equal(touchedOnTeardown, 0, 'disconnected elements must be pruned before teardown instead of leaking until unload');
});

test('resyncs morphing tab ink and sidebar pill on resize, programmatic aria-selected changes, and empty selection', async () => {
  const env = createEnv({ lang: 'en-US' });

  const tablist = env.document.createElement('div');
  tablist.setAttribute('data-conversation-tabs', '');
  tablist._rect = { left: 100, top: 50, width: 300, height: 32, right: 400, bottom: 82 };
  const tab1 = env.document.createElement('button');
  tab1.setAttribute('role', 'tab');
  tab1.setAttribute('aria-selected', 'true');
  tab1._rect = { left: 100, top: 50, width: 80, height: 32, right: 180, bottom: 82 };
  const tab2 = env.document.createElement('button');
  tab2.setAttribute('role', 'tab');
  tab2.setAttribute('aria-selected', 'false');
  tab2._rect = { left: 196, top: 50, width: 90, height: 32, right: 286, bottom: 82 };
  tablist.appendChild(tab1);
  tablist.appendChild(tab2);

  const sidebarHost = env.document.createElement('div');
  sidebarHost._rect = { left: 0, top: 0, width: 200, height: 300, right: 200, bottom: 300 };
  const rowA = env.document.createElement('div');
  rowA.setAttribute('role', 'treeitem');
  rowA.setAttribute('data-row-key', 'session:a');
  rowA.setAttribute('aria-selected', 'true');
  rowA._rect = { left: 0, top: 20, width: 200, height: 32, right: 200, bottom: 52 };
  const rowB = env.document.createElement('div');
  rowB.setAttribute('role', 'treeitem');
  rowB.setAttribute('data-row-key', 'session:b');
  rowB.setAttribute('aria-selected', 'false');
  rowB._rect = { left: 0, top: 60, width: 200, height: 32, right: 200, bottom: 92 };
  sidebarHost.appendChild(rowA);
  sidebarHost.appendChild(rowB);

  env.document.body.appendChild(tablist);
  env.document.body.appendChild(sidebarHost);
  env.runPlugin();

  // Mount tab ink & sidebar pill via normal click
  tab1.click();
  rowA.click();
  await Promise.resolve();
  env.flushRaf(2, 16);

  const ink = tablist.querySelector('.dsh-ui-motion-tab-ink');
  const pill = sidebarHost.querySelector('.dsh-ui-motion-sidebar-pill');
  assert.ok(ink);
  assert.ok(pill);
  assert.equal(ink.style.left, '0px');
  assert.equal(ink.style.width, '80px');
  assert.equal(pill.style.top, '26px');

  // Window resize shifts geometry -> indicators resync silently without bouncing
  const inkAnimsBeforeResize = ink.animations.length;
  const pillAnimsBeforeResize = pill.animations.length;
  tab1._rect = { left: 120, top: 50, width: 110, height: 32, right: 230, bottom: 82 };
  rowA._rect = { left: 0, top: 44, width: 200, height: 32, right: 200, bottom: 76 };
  env.window.dispatchEvent(new env.Event('resize', { bubbles: false }));
  env.flushRaf(2, 16);
  assert.equal(ink.style.left, '20px', 'tab ink left must resync on window resize');
  assert.equal(ink.style.width, '110px', 'tab ink width must resync on window resize');
  assert.equal(pill.style.top, '50px', 'sidebar pill top must resync on window resize');
  assert.equal(ink.animations.length, inkAnimsBeforeResize, 'resize resync must snap without spring wobble');
  assert.equal(pill.animations.length, pillAnimsBeforeResize, 'resize resync must snap without spring wobble');

  // Programmatic aria-selected switch (no click on tab/row) morphs smoothly to new target
  tab1.setAttribute('aria-selected', 'false');
  tab2.setAttribute('aria-selected', 'true');
  rowA.setAttribute('aria-selected', 'false');
  rowB.setAttribute('aria-selected', 'true');
  await Promise.resolve();
  env.flushRaf(2, 16);
  assert.equal(ink.style.left, '96px', 'tab ink must follow programmatic aria-selected switch');
  assert.equal(ink.style.width, '90px');
  assert.ok(ink.animations.length > inkAnimsBeforeResize, 'programmatic tab switch should morph');
  assert.equal(pill.style.top, '66px', 'sidebar pill must follow programmatic aria-selected switch');
  assert.ok(pill.animations.length > pillAnimsBeforeResize, 'programmatic session switch should morph');

  // Removing selection removes stale tab ink cleanly
  tab2.setAttribute('aria-selected', 'false');
  await Promise.resolve();
  env.flushRaf(2, 16);
  assert.equal(tablist.querySelector('.dsh-ui-motion-tab-ink'), null, 'stale tab ink must be removed when no tab is selected');
  assert.equal(tablist.hasAttribute('data-dsh-ui-motion-ink-active'), false);

  env.teardown();
});

test('coalesces overhead skylight pointermove to 1 rAF, composites via ::before transform, and caches held press rect', () => {
  const env = createEnv({ platform: 'Win32', innerWidth: 1200, innerHeight: 800 });
  const row = env.document.createElement('button');
  row.className = 'sidebar_panelRow';
  row._rect = { left: 20, top: 40, width: 180, height: 36, right: 200, bottom: 76 };
  env.document.body.appendChild(row);

  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;
  const ambient = env.document.body.querySelector('.dsh-ui-motion-ambient');

  // Skylight beam composites via ::before translate3d instead of repainting gradients on the host
  assert.match(
    css,
    /\.dsh-ui-motion-ambient::before\s*\{[^}]*transform:\s*translate3d\([^)]*--dsh-ui-motion-ambient-x/,
    'skylight focal motion must translate a GPU-composited ::before layer',
  );

  // Rapid burst of pointermoves coalesces into 1 rAF write and settles to 0 idle rAFs
  env.resetRafTotal();
  env.document.body.dispatchEvent(new env.Event('pointermove', { clientX: 240, clientY: 100 }));
  env.document.body.dispatchEvent(new env.Event('pointermove', { clientX: 300, clientY: 100 }));
  env.document.body.dispatchEvent(new env.Event('pointermove', { clientX: 360, clientY: 100 }));
  assert.equal(env.rafScheduledTotal, 1, 'burst of pointermoves must coalesce into a single rAF');
  assert.equal(ambient.style.getPropertyValue('--dsh-ui-motion-ambient-x'), '', 'ambient X must wait for coalesced rAF');
  env.flushRaf(1, 16);
  assert.equal(ambient.style.getPropertyValue('--dsh-ui-motion-ambient-x'), '30.0%');
  assert.equal(env.rafQueue.size, 0, 'no idle rAF loop may remain after flush');

  // Holding an optical control and dragging caches getBoundingClientRect instead of reflowing every move
  row._rectCalls = 0;
  row.dispatchEvent(new env.Event('pointerdown', { clientX: 50, clientY: 50, button: 0 }));
  const callsAfterDown = row._rectCalls;
  assert.equal(callsAfterDown, 1);
  env.document.body.dispatchEvent(new env.Event('pointermove', { clientX: 60, clientY: 52 }));
  env.document.body.dispatchEvent(new env.Event('pointermove', { clientX: 80, clientY: 56 }));
  env.flushRaf(1, 16);
  assert.equal(row._rectCalls, callsAfterDown, 'dragging while holding press must reuse cached element rect');
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-x'), '60px');
  assert.equal(row.style.getPropertyValue('--dsh-ui-motion-pointer-y'), '16px');

  env.teardown();
});

test('omits heavy backdrop-filter blur from code <pre> blocks while keeping it on floating surfaces', () => {
  const env = createEnv({ lang: 'en-US' });
  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;

  assert.doesNotMatch(
    css,
    /(?:^|[\s,}])pre(?:\s*,[^{]*)?\{[^}]*backdrop-filter\s*:/,
    '<pre> code blocks must not carry backdrop-filter blur(24px) to keep long code scrolling smooth',
  );
  assert.match(css, /\[data-composer-card\][\s\S]{0,60}\{[^}]*backdrop-filter:\s*blur\(24px\)/);
  assert.match(css, /\[role="dialog"\][\s\S]{0,60}\{[^}]*backdrop-filter:\s*blur\(24px\)/);

  env.teardown();
});

test('avoids idle composer conic spin, pauses infinite animations on blur/hidden, and keeps class out of body:has streaming check', () => {
  const env = createEnv({ lang: 'en-US' });
  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;

  // Focus-within must NOT run an infinite conic-gradient spin (streaming keeps infinite)
  const focusBlock = css.match(/\[data-composer-card\]:focus-within::after\s*\{[^}]*\}/);
  assert.ok(focusBlock, 'composer focus-within::after rule should exist');
  assert.doesNotMatch(focusBlock[0], /\binfinite\b/, 'idle focused composer must not spin conic-gradient infinitely');
  assert.match(
    css,
    /\[data-composer-card\]\[data-streaming="true"\]::after[\s\S]{0,300}dsh-ui-motion-conic-spin[\s\S]{0,40}infinite/,
    'AI streaming composer must keep continuous conic-gradient spin',
  );

  // body:has(...) streaming selector must not include [class*=...] (prevents global class-mutation invalidation)
  const bodyHasMatch = css.match(/body:has\(([\s\S]*?)\)\s*\.dsh-ui-motion-ambient/);
  assert.ok(bodyHasMatch, 'skylight streaming selector should exist');
  assert.doesNotMatch(bodyHasMatch[1], /class\*/, 'body:has(...) must not depend on class attribute selectors');

  // CSS pauses infinite decorative animations when html[data-dsh-ui-motion-paused] is set
  assert.match(css, /html\[data-dsh-ui-motion-paused\][\s\S]{0,300}animation-play-state:\s*paused/);

  // Runtime toggles data-dsh-ui-motion-paused on blur/focus and visibilitychange, and clears on teardown
  const html = env.document.documentElement;
  assert.equal(html.hasAttribute('data-dsh-ui-motion-paused'), false);
  env.window.dispatchEvent(new env.Event('blur', { bubbles: false }));
  assert.equal(html.getAttribute('data-dsh-ui-motion-paused'), '1');
  env.window.dispatchEvent(new env.Event('focus', { bubbles: false }));
  assert.equal(html.hasAttribute('data-dsh-ui-motion-paused'), false);

  env.document.hidden = true;
  env.document.dispatchEvent(new env.Event('visibilitychange', { bubbles: false }));
  assert.equal(html.getAttribute('data-dsh-ui-motion-paused'), '1');
  env.document.hidden = false;
  env.document.dispatchEvent(new env.Event('visibilitychange', { bubbles: false }));
  assert.equal(html.hasAttribute('data-dsh-ui-motion-paused'), false);

  env.window.dispatchEvent(new env.Event('blur', { bubbles: false }));
  env.teardown();
  assert.equal(html.hasAttribute('data-dsh-ui-motion-paused'), false, 'teardown must remove paused attribute');
});

test('unifies hover surface chrome to achromatic frosted crystal without leftover accent neon shadows', () => {
  const env = createEnv({ lang: 'en-US' });
  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;

  const hoverSelectors = [
    /\[data-composer-card\]\s+button\[class\*="_add"\]:not\(:disabled\):hover\s*\{[^}]*\}/,
    /\[data-composer-card\]\s+button\[class\*="_trigger"\]:not\(:disabled\):hover\s*\{[^}]*\}/,
    /\[data-composer-card\]\s+button\[class\*="_primary"\]:not\(:disabled\):hover\s*\{[^}]*\}/,
    /button\[class\*="_panelRow"\]:not\(:disabled\):hover\s*\{[^}]*\}/,
    /button\[class\*="_newSession"\]:not\(:disabled\):hover\s*\{[^}]*\}/,
    /\[role="treeitem"\]\[data-row-key\]:hover\s*\{[^}]*\}/,
    /li\[data-files-entry\]\s*>\s*div:first-child:has\(>\s*button\):hover\s*\{[^}]*\}/,
    /button\[aria-haspopup="menu"\]:has\(>\s*\[class\*="_avatar"\]\):not\(:disabled\):hover\s*\{[^}]*\}/,
    /@keyframes\s+dsh-ui-motion-avatar-breathe\s*\{[\s\S]*?\n  \}/,
  ];
  for (const re of hoverSelectors) {
    const match = css.match(re);
    assert.ok(match, `expected CSS block matching ${re}`);
    assert.doesNotMatch(
      match[0],
      /--dsh-ui-motion-accent/,
      `hover/avatar surface block must use achromatic frosted optics instead of accent neon glow: ${match[0].slice(0, 120)}`,
    );
  }

  // Dark-mode frosted crystal hover coverage extends to composer tools & avatar trigger
  assert.match(css, /body\[data-ds-dark-theme\]\s+\[data-composer-card\]\s+button\[class\*="_add"\]:not\(:disabled\)/);
  assert.match(css, /body\[data-ds-dark-theme\]\s+\[data-composer-card\]\s+button\[class\*="_trigger"\]:not\(:disabled\)/);
  assert.match(css, /body\[data-ds-dark-theme\]\s+button\[aria-haspopup="menu"\]:has\(>\s*\[class\*="_avatar"\]\)/);

  // Semantic accent signifiers remain intact for selected/current indicators
  assert.match(css, /\.dsh-ui-motion-tab-ink\s*\{[^}]*--dsh-ui-motion-accent/);
  assert.match(css, /\.dsh-ui-motion-sidebar-pill\s*\{[^}]*--dsh-ui-motion-accent/);

  env.teardown();
});

test('clamps preferences popover within narrow viewports and traps Tab / Shift+Tab focus inside dialog', () => {
  const env = createEnv({ lang: 'en-US' });
  env.runPlugin();
  const css = env.document.head.querySelector('style[data-dsh-ui-motion]').textContent;

  // CSS clamps width and right offset safely on narrow viewports
  const popoverBlock = css.match(/\.dsh-ui-motion-popover\s*\{[^}]*\}/);
  assert.ok(popoverBlock, 'popover CSS block should exist');
  assert.match(popoverBlock[0], /width:\s*min\(244px,\s*calc\(100vw\s*-\s*16px\)\)/);
  assert.match(popoverBlock[0], /right:\s*clamp\(8px,\s*var\(--dsh-ui-motion-dial-right,\s*148px\),/);
  assert.match(popoverBlock[0], /box-sizing:\s*border-box/);

  // The selected light radio represents the whole group in the dialog's Tab order.
  const dial = env.document.body.querySelector('.dsh-ui-motion-dial');
  dial.dispatchEvent(new env.Event('contextmenu'));
  const popover = env.document.body.querySelector('.dsh-ui-motion-popover[role="dialog"]');
  assert.ok(popover);
  const buttons = popover.querySelectorAll('button:not(:disabled)').filter((button) => !button.closest('[hidden]'));
  const selected = popover.querySelector('[data-light-level][aria-checked="true"]');
  assert.equal(popover.querySelectorAll('[data-light-level]').length, 3);
  assert.equal(buttons.filter((button) => button.getAttribute('role') === 'switch').length, 3);
  assert.equal(buttons.at(-1).hasAttribute('data-advanced'), true);
  assert.equal(buttons.at(-2).dataset.pref, 'lessMotion');
  assert.equal(env.document.activeElement, selected);

  let hostSawTab = false;
  const hostListener = (e) => { if (e.key === 'Tab') hostSawTab = true; };
  env.window.addEventListener('keydown', hostListener);

  // Focus last button, press Tab -> wraps to first button
  buttons[buttons.length - 1].focus();
  const tabFwd = new env.Event('keydown', { key: 'Tab' });
  buttons[buttons.length - 1].dispatchEvent(tabFwd);
  assert.equal(tabFwd.defaultPrevented, true);
  assert.equal(env.document.activeElement, selected, 'Tab from last control must wrap to selected light');

  // Press Shift+Tab from first button -> wraps back to last button
  const tabBack = new env.Event('keydown', { key: 'Tab', shiftKey: true });
  selected.dispatchEvent(tabBack);
  assert.equal(tabBack.defaultPrevented, true);
  assert.equal(env.document.activeElement, buttons[buttons.length - 1], 'Shift+Tab from first control must wrap to last');

  // Press Shift+Tab once more -> moves to second-to-last button
  const tabPrev = new env.Event('keydown', { key: 'Tab', shiftKey: true });
  buttons[buttons.length - 1].dispatchEvent(tabPrev);
  assert.equal(env.document.activeElement, buttons[buttons.length - 2]);
  assert.equal(hostSawTab, false, 'trapped Tab must not leak to host window listeners');

  env.window.removeEventListener('keydown', hostListener);
  env.teardown();
});
