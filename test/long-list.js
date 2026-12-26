'use strict';

const start = document.querySelector('#start');
const sessions = document.querySelector('#sessions');
const results = document.querySelector('#results');
const count = 1000;
const indicator = '.dsh-ui-motion-sidebar-pill';
const frame = () => new Promise(requestAnimationFrame);
const print = line => { results.textContent += line + '\n'; };

function renderSessions() {
  const rows = Array.from({ length: count }, (_, index) => {
    const row = document.createElement('div');
    row.setAttribute('role', 'treeitem');
    row.dataset.rowKey = 'session:' + index;
    row.setAttribute('aria-selected', String(index === 0));
    row.textContent = 'Session ' + (index + 1);
    return row;
  });
  sessions.replaceChildren(...rows);
  let current = rows[0];
  for (const row of rows) {
    row.addEventListener('click', () => {
      current.setAttribute('aria-selected', 'false');
      row.setAttribute('aria-selected', 'true');
      current = row;
    });
  }
  return rows;
}

async function checkAlignment(row) {
  await frame();
  await frame();
  const bars = sessions.querySelectorAll(indicator);
  if (bars.length !== 1) throw new Error('Expected one indicator, found ' + bars.length);
  const bar = bars[0];
  await Promise.all(bar.getAnimations().map(animation => animation.finished));
  const target = row.getBoundingClientRect();
  const marker = bar.getBoundingClientRect();
  const centerOffset = Math.abs((target.top + target.bottom - marker.top - marker.bottom) / 2);
  if (row.getAttribute('aria-selected') !== 'true' || centerOffset > 1 || marker.height <= 0) {
    throw new Error('Incorrect selection or misaligned indicator at ' + row.textContent);
  }
  print('PASS ' + row.textContent + ' · one indicator, center offset ' + centerOffset.toFixed(2) + 'px');
}

async function exerciseList(rows) {
  sessions.scrollTop = 0;
  rows[0].click();
  await checkAlignment(rows[0]);
  const intervals = [];
  let last = await frame();
  const steps = 90;
  const end = sessions.scrollHeight - sessions.clientHeight;
  for (let step = 1; step <= steps; step++) {
    sessions.scrollTop = end * step / steps;
    if (step % 3 === 0) rows[Math.round((rows.length - 1) * step / steps)].click();
    const now = await frame();
    intervals.push(now - last);
    last = now;
  }
  if (sessions.scrollTop < end - 1) throw new Error('Did not reach the bottom of the list');
  await checkAlignment(rows.at(-1));
  intervals.sort((a, b) => a - b);
  const percentile = fraction => intervals[Math.ceil(steps * fraction) - 1].toFixed(1);
  print('90 frame intervals during scroll · median ' + percentile(0.5) + 'ms · p95 ' + percentile(0.95) + 'ms');
  const middle = rows[Math.floor(rows.length / 2)];
  middle.scrollIntoView({ block: 'center' });
  middle.click();
  await checkAlignment(middle);
}

async function run() {
  const disposers = [];
  try {
    const rows = renderSessions();
    plugin.apply({ effect(mount) { disposers.push(mount()); } });
    if (document.documentElement.hasAttribute('data-dsh-ui-motion-reduced')) {
      throw new Error('Use normal system and plugin motion to measure the indicator.');
    }
    await exerciseList(rows);
  } finally {
    while (disposers.length) disposers.pop()?.();
  }
  if (document.querySelector(indicator) || sessions.style.position ||
      sessions.hasAttribute('data-dsh-ui-motion-pill-active')) {
    throw new Error('Sidebar state survived teardown');
  }
  print('PASS teardown restored the sidebar');
}

start.addEventListener('click', async () => {
  start.disabled = true;
  results.textContent = '';
  try {
    await run();
  } catch (error) {
    print('FAIL ' + error.message);
  } finally {
    sessions.replaceChildren();
    print('Finished');
    start.disabled = false;
  }
});
