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

  const pixels = dial.querySelectorAll('rect');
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

  assert.match(css, /DSH UI Motion 0\.12/);
  assert.match(
    css,
    /\[role="menu"\]\[data-anchor-side="right"\]\[data-anchor-align="center"\]\s*\{\s*--dsh-ui-motion-menu-origin:\s*left center;\s*\}/,
  );
  const hoverMatches = css.match(/li\[data-files-entry\] > div:first-child:has\(> button\[aria-current\]\):hover/g) ?? [];
  assert.equal(hoverMatches.length, 1, 'duplicate aria-current hover rule should be removed');
  assert.equal(css.includes('--dsh-ui-motion-dial-position'), false, 'unused CSS variable should be removed');
  assert.match(css, /right:\s*var\(--dsh-ui-motion-dial-right,\s*148px\);/);

  env.teardown();
});

test('auto-localizes Pixel Dial aria-label, title, and tip for en-US and zh-CN', () => {
  const enEnv = createEnv({ lang: 'en-US', dark: false });
  enEnv.runPlugin();
  const enDial = enEnv.document.body.querySelector('.dsh-ui-motion-dial');
  const enTip = enDial.querySelector('.dsh-ui-motion-dial__tip');
  assert.equal(enDial.getAttribute('aria-label'), 'Light appearance');
  assert.match(enDial.title, /light/i);
  assert.match(enTip.textContent, /dark/i);
  enEnv.teardown();

  const zhEnv = createEnv({ lang: 'zh-CN', dark: false });
  zhEnv.runPlugin();
  const zhDial = zhEnv.document.body.querySelector('.dsh-ui-motion-dial');
  const zhTip = zhDial.querySelector('.dsh-ui-motion-dial__tip');
  assert.equal(zhDial.getAttribute('aria-label'), '浅色外观');
  assert.match(zhDial.title, /白昼/);
  assert.equal(zhTip.textContent, '滑入黑夜');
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
