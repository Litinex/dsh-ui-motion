'use strict';

const results = document.querySelector('#results');
const prefsKey = 'dsh-ui-motion.prefs';
const themeKey = 'dsh-ui-motion.theme';
const frame = () => new Promise(requestAnimationFrame);
const disposers = [];

function mount() {
  plugin.apply({ effect(start) { disposers.push(start()); } });
  return document.querySelector('.dsh-ui-motion-dial');
}

function unmount() {
  while (disposers.length) disposers.pop()?.();
}

function report(success, label) {
  results.textContent += (success ? 'PASS ' : 'FAIL ') + label + '\n';
}

async function until(condition, message) {
  const deadline = performance.now() + 5000;
  while (!condition()) {
    if (performance.now() > deadline) throw new Error(message);
    await frame();
  }
}

function revealAnimations() {
  return document.getAnimations().filter((animation) =>
    animation.effect?.pseudoElement === '::view-transition-new(root)');
}

function revealInProgress() {
  return revealAnimations().some((animation) =>
    animation.playState === 'running' && animation.effect.getComputedTiming().progress >= 0.25);
}

function dialHit(dial, widthFraction) {
  const box = dial.getBoundingClientRect();
  const x = box.left + box.width * widthFraction;
  return document.elementFromPoint(x, box.top + box.height / 2);
}

async function checkReversal(initial) {
  localStorage.setItem(themeKey, initial);
  const dial = mount();
  try {
    if (dial.dataset.mode !== initial) throw new Error('Unexpected starting theme');
    const point = initial === 'light' ? 0.5 : 0.25;
    dialHit(dial, point).click();
    await until(revealInProgress, 'No active radial reveal observed');
    if (dial.dataset.mode === initial) throw new Error('The first click did not switch themes');

    // Do not dispatch the second click to the dial directly. That would bypass the overlay.
    const target = dialHit(dial, point);
    report(dial.contains(target), initial + ' reveal hit target was ' + target?.tagName);
    target?.click();
    await until(() => !document.documentElement.hasAttribute('data-dsh-ui-motion-theme-switching'),
      'Theme did not settle');
    const dark = document.body.hasAttribute('data-ds-dark-theme');
    const restored = dial.dataset.mode === initial && dark === (initial === 'dark') &&
      localStorage.getItem(themeKey) === initial;
    report(restored, initial + ' after two clicks, got ' + dial.dataset.mode);
    report(revealAnimations().length === 0, initial + ' has no orphaned reveal when the transition ends');
  } finally {
    unmount();
  }
}

async function run() {
  const previous = [prefsKey, themeKey].map((key) => [key, localStorage.getItem(key)]);
  try {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      throw new Error('Use Chromium with view transitions and normal motion enabled.');
    }
    localStorage.removeItem(prefsKey);
    await checkReversal('light');
    await checkReversal('dark');
  } catch (error) {
    results.textContent += 'ERROR ' + error.message + '\n';
  } finally {
    for (const [key, value] of previous) {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    }
    results.textContent += 'Finished\n';
  }
}

run();
