'use strict';

const results = document.querySelector('#results');
const themeKey = 'dsh-ui-motion.theme';
const prefsKey = 'dsh-ui-motion.prefs';
const frame = () => new Promise(requestAnimationFrame);
const html = document.documentElement;
const print = (line) => { results.textContent += line + '\n'; };

async function waitFor(predicate, message) {
  const deadline = performance.now() + 5000;
  while (!predicate()) {
    if (performance.now() > deadline) throw new Error(message);
    await frame();
  }
}

function assertMode(dial, expected, index) {
  const actual = document.body.hasAttribute('data-ds-dark-theme') ? 'dark' : 'light';
  if (dial.dataset.mode !== expected || actual !== expected ||
      dial.getAttribute('aria-checked') !== String(expected === 'light') ||
      localStorage.getItem(themeKey) !== expected) {
    throw new Error('Click ' + index + ': dial, body, switch and storage must agree on ' + expected);
  }
}

function hitDial(dial, index) {
  const bounds = dial.getBoundingClientRect();
  const fractions = [0.5, 0.25, 0.75];
  const target = document.elementFromPoint(
    bounds.left + bounds.width * fractions[index % 3], bounds.top + bounds.height / 2);
  if (!dial.contains(target)) throw new Error('Click ' + index + ' missed the dial, hit ' + target?.tagName);
  target.click();
}

function activeReveal() {
  return document.getAnimations().some(animation =>
    animation.effect?.pseudoElement === '::view-transition-new(root)' && animation.playState === 'running');
}

async function verifyBursts(dial, initial) {
  const other = initial === 'light' ? 'dark' : 'light';
  let interrupted = 0;
  assertMode(dial, initial, 0);
  for (let index = 1; index <= 50; index++) {
    if (activeReveal()) interrupted++;
    hitDial(dial, index);
    const expected = index % 2 ? other : initial;
    await waitFor(() => dial.dataset.mode === expected, 'Click ' + index + ' never switched to ' + expected);
    assertMode(dial, expected, index);
    if (index % 3 === 0 || index === 50) {
      await waitFor(() => !html.hasAttribute('data-dsh-ui-motion-theme-switching'), 'Reveal did not settle');
      assertMode(dial, expected, index);
    } else {
      await waitFor(activeReveal, 'No running radial reveal at click ' + index);
      const delay = index % 3 === 1 ? 120 : 180;
      const nextClick = performance.now() + delay;
      await waitFor(() => performance.now() >= nextClick, 'Could not schedule next click');
    }
  }
  if (!interrupted) throw new Error('No click landed during an active reveal');
  print('PASS ' + initial + ': 50/50 clicks, ' + interrupted + ' during a reveal');
}

async function run() {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    throw new Error('Use Chromium with view transitions and normal motion enabled.');
  }
  const previous = [prefsKey, themeKey].map(key => [key, localStorage.getItem(key)]);
  try {
    localStorage.removeItem(prefsKey);
    for (const initial of ['light', 'dark']) {
      const disposers = [];
      localStorage.setItem(themeKey, initial);
      try {
        plugin.apply({ effect(start) { disposers.push(start()); } });
        await verifyBursts(document.querySelector('.dsh-ui-motion-dial'), initial);
      } finally {
        while (disposers.length) disposers.pop()?.();
      }
    }
  } finally {
    for (const [key, value] of previous) {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    }
  }
}

run().catch(error => print('FAIL ' + error.message)).finally(() => print('Finished'));
