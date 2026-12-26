import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnv } from './dom-shim.mjs';

function sky(t, options) {
  const env = createEnv(options);
  t.after(() => env.teardown());
  env.runPlugin();
  const dial = env.document.querySelector('.dsh-ui-motion-dial');
  const sunlight = dial.querySelector('.dsh-ui-motion-dial__day');
  const twilight = dial.querySelector('.dsh-ui-motion-dial__twilight');
  assert.ok(sunlight && twilight, 'the dial should render distinct daylight and twilight layers');
  assert.equal(sunlight.querySelectorAll('path').length, 2, 'two pixel clouds');
  assert.equal(dial.querySelectorAll('.dsh-ui-motion-dial__stars rect').length, 4);
  assert.equal(dial.querySelectorAll('.dsh-ui-motion-dial__pixels rect').length, 21);
  return { env, dial, sunlight, twilight };
}

for (const dark of [true, false]) {
  test('the dial shows twilight only during a switch, starting ' + (dark ? 'dark' : 'light'), (t) => {
    const { env, dial, sunlight, twilight } = sky(t, { dark });
    assert.equal(Number(sunlight.style.opacity), dark ? 0 : 1);
    assert.equal(Number(twilight.style.opacity), 0);
    dial.click();
    let warmest = 0;
    for (let frame = 0; frame < 100; frame++) {
      env.flushRaf();
      warmest = Math.max(warmest, Number(twilight.style.opacity));
    }
    assert.ok(warmest > 0.5, 'the warm sky should be visible during a theme change');
    assert.equal(Number(twilight.style.opacity), 0);
    assert.equal(Number(sunlight.style.opacity), dark ? 1 : 0);
    assert.equal(env.rafQueue.size, 0);
  });
}

test('reversing the dial keeps the current sky and reduced motion skips twilight', (t) => {
  const { env, dial, sunlight, twilight } = sky(t, { dark: false });
  dial.click();
  env.flushRaf(9);
  const midChange = sunlight.style.opacity;
  assert.ok(Number(midChange) > 0 && Number(midChange) < 1);
  dial.click();
  assert.equal(sunlight.style.opacity, midChange);
  env.triggerMedia('(prefers-reduced-motion: reduce)', true);
  assert.equal(Number(sunlight.style.opacity), 1);
  assert.equal(Number(twilight.style.opacity), 0);
  dial.click();
  assert.equal(Number(sunlight.style.opacity), 0);
  assert.equal(Number(twilight.style.opacity), 0);
  env.flushRaf(3);
  assert.equal(env.rafQueue.size, 0);
});
