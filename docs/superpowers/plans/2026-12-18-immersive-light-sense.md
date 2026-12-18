# dsh-ui-motion v0.14 — Immersive Light Sense Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add HarmonyOS-inspired **Immersive Light Sense (`沉浸光感`)** as an additive motion theme in `dsh-ui-motion` v0.14.0—preserving 100% of v0.13's `Classic` theme—with dual-layer cursor light (diffuse surface + 1px specular rim refraction), container-aware bounded proximity rim illumination, upgraded press luminous diffusion + rim flare, and a collapsible 3-level intensity selector in the Pixel Dial right-click popover.

**Architecture:** All runtime logic and CSS remain in the zero-dependency, zero-build single-file client module `client.js` loaded via `window.__ModuleLoader__.load`. Every Immersive Light CSS rule is strictly scoped under `html[data-dsh-ui-motion-theme="immersive"]` inside `@media (prefers-reduced-motion: no-preference)`, while JS runtime controllers gate immersive features on `prefsStore.get().motionTheme === 'immersive'` so `classic` runs verbatim v0.13 behavior.

**Tech Stack:** Vanilla ES JavaScript (Chromium Web Platform APIs: CSS `mask-composite: exclude`, `color-mix`, WAAPI `Element.animate`, `WeakMap`), Node built-in test runner (`node --test test/*.test.mjs`) with zero-dep `test/dom-shim.mjs`.

**Spec:** [2026-12-18-immersive-light-sense-design.md](../specs/2026-12-18-immersive-light-sense-design.md)

## Global Constraints

- Zero runtime dependencies, zero build step, single-file `client.js` loaded via `window.__ModuleLoader__.load`; do not modify `index.js` or `cordis.patch.yml`.
- Preserve 100% of v0.13 behavior when `motionTheme === 'classic'`; default prefs are `{ motionTheme: 'immersive', lightLevel: 'balanced', tactileSound: false, followSystem: false }`.
- Never animate `opacity` or `filter` on `[role="menu"]` itself (DSH owns the native frosted menu surface).
- Never collide with `[data-composer-card]::after` (AI conic streaming/focus border), `[data-conversation-tabs] [role="tab"]::after` (active tab underline), or task disclosure `::before`/`::after`.
- Never add `overflow: hidden` to optical targets (preserves focus outlines and `pre` horizontal scrolling).
- All optical CSS opacity tokens must stay within `[0, 1]` (`weak: 0.42/0.46/0`, `balanced: 0.74/0.78/0.58`, `strong: 1/1/0.9`) with no `opacity > 1` clamping.
- Proximity calculation must run inside the single rAF-throttled `pointermove` pass, capped at 12 nearest DOM neighbors in the same local group, using a `WeakMap` rect cache invalidated on `scroll` (capture) / `resize`.
- Cordis `ctx.effect` teardown must remove `data-dsh-ui-motion-theme`, `data-dsh-ui-motion-light`, `data-dsh-ui-motion-prox`, `data-dsh-ui-motion-press-flash`, inline `--dsh-ui-motion-pointer-x/y` / `--dsh-ui-motion-prox-strength`, active timers, ripples, popover, and all listeners.

## Review Focus

1. **Gap continuity inside proximity groups**: pointer crossing a flex gap between sibling tabs/rows or over `[data-composer-card]` near its buttons must keep nearby siblings lit without flickering off, and clear once the pointer moves outside the container. *(Pinned in Task 3)*
2. **Legacy v0.13 & corrupt `localStorage` prefs**: existing saved `{"tactileSound":true,"followSystem":false}` or invalid `motionTheme`/`lightLevel` values must preserve valid switches and default cleanly to `motionTheme: 'immersive'`, `lightLevel: 'balanced'`. *(Pinned in Task 1)*
3. **Mid-interaction mode switching (`immersive` → `classic` or `balanced` → `weak`)**: active `data-dsh-ui-motion-prox`, `--dsh-ui-motion-prox-strength`, and `data-dsh-ui-motion-press-flash` must clear immediately via `prefsStore` subscription without waiting for `pointerleave` or timer expiry. *(Pinned in Task 3)*
4. **Nested optical containers vs. press rim flare exclusions**: hovering a composer button must also sync `[data-composer-card]`'s pointer coordinates, while clicking a Copy button inside `pre` or a switch/radio inside `.dsh-ui-motion-popover` must NOT fire `data-dsh-ui-motion-press-flash` on `pre`, `.dsh-ui-motion-popover`, or `[data-composer-card]`. *(Pinned in Task 3)*
5. **Runtime `prefers-reduced-motion: reduce` toggle ON → OFF**: toggling ON immediately clears transient proximity/press-flash/ripples while keeping `html[data-dsh-ui-motion-theme]` and listeners mounted; toggling OFF recovers optical interactions without reloading the plugin. *(Pinned in Task 3)*

---

### Task 1: Preferences Model, `<html>` Hooks, Localization & Popover Dual-Theme UI

**Files:**
- Modify: `client.js:1788-1880` (popover segmented radiogroup CSS), `client.js:1904-1930` (`STRINGS`), `client.js:2061-2074` (`DEFAULT_PREFS` & `sanitizePrefs`), `client.js:2209-2218` (`ui-motion: preferences` effect), `client.js:3258-3335` (`syncPopoverState` & `openPopover`)
- Test: `test/client.test.mjs:133-216`, `test/client.test.mjs:651-670`, plus new tests at end of `test/client.test.mjs`

**Interfaces:**
- Consumes: existing `createPrefsStore()`, `createTranslator(ctx)`, `createSoundEngine(prefsStore)`, `openPopover()` / `syncPopoverState()` in `client.js`.
- Produces:
  - `prefsStore.get()` returning `{ motionTheme: 'classic' | 'immersive', lightLevel: 'weak' | 'balanced' | 'strong', tactileSound: boolean, followSystem: boolean }`.
  - DOM hooks on `document.documentElement`: `data-dsh-ui-motion-theme="classic|immersive"` and (only when `'immersive'`) `data-dsh-ui-motion-light="weak|balanced|strong"`.
  - Popover controls: `[role="radiogroup"][data-pref-group="motionTheme"]` (`[role="radio"][data-motion-theme]`), collapsible `[data-light-section]` containing `[role="radiogroup"][data-pref-group="lightLevel"]` (`[role="radio"][data-light-level]`), plus existing `[role="switch"][data-pref="tactileSound"|"followSystem"]`.

- [ ] **Step 1: Update existing popover tests and write failing tests for dual-theme prefs, `<html>` hooks, collapsible intensity radiogroup, keyboard navigation, and EN/ZH localization**

In `test/client.test.mjs`:
1. Update the test at lines 199–215 (rename to `'exposes motionTheme and collapsible lightLevel radiogroups alongside tactileSound and followSystem switches'`) to assert:
   - Default popover has `[role="radiogroup"][data-pref-group="motionTheme"]` with `classic` (`aria-checked="false"`) and `immersive` (`aria-checked="true"`).
   - `[data-light-section]` is visible (`hidden === false`) with `[role="radiogroup"][data-pref-group="lightLevel"]` containing `weak`, `balanced` (`aria-checked="true"`), `strong`.
   - Clicking `classic` hides `[data-light-section]` (`hidden === true`), sets `html[data-dsh-ui-motion-theme="classic"]`, removes `html[data-dsh-ui-motion-light]`, and persists `{ motionTheme: 'classic', lightLevel: 'balanced', tactileSound: false, followSystem: false }`.
   - Clicking `immersive` reveals `[data-light-section]` and restores `html[data-dsh-ui-motion-light="balanced"]`.
   - Pressing `ArrowRight` inside the `lightLevel` radiogroup moves from `balanced` → `strong` (wrapping `strong` → `weak`) and moves `document.activeElement` to the newly checked radio.
   - `switches` remain `['tactileSound', 'followSystem']`.
2. Update line 659 in `'moves focus into preferences popover on open and stops Escape propagation'` so opening focus lands on `popover.querySelector('[role="radio"][aria-checked="true"]')`.
3. Add a new test `'persists and sanitizes motionTheme/lightLevel from legacy or corrupt storage, syncs html attributes, and localizes popover labels'`:
   - Legacy v0.13 JSON `{"tactileSound":true,"followSystem":false}` preserves `tactileSound: true` and defaults to `motionTheme: 'immersive'`, `lightLevel: 'balanced'`.
   - Corrupt `{ motionTheme: 'neon', lightLevel: 99, tactileSound: 'yes' }` sanitizes to defaults.
   - `html` has `data-dsh-ui-motion-theme="immersive"` and `data-dsh-ui-motion-light="balanced"` while mounted, and neither after `env.teardown()`.
   - In `zh-CN` (and via `ctx.locale`), labels render `动效主题`, `原版`, `沉浸光感`, `光感强度`, `弱`, `均衡`, `强`; in `en-US`, labels render `Motion theme`, `Classic`, `Immersive Light`, `Light intensity`, `Subtle`, `Balanced`, `Vivid`.

- [ ] **Step 2: Run test suite to verify the new assertions fail**

Run: `npm test` (in `E:\kaiyuan project\dsh-ui-motion`)
Expected: FAIL on the updated/added popover & prefs tests (new attributes/radiogroups not yet implemented).

- [ ] **Step 3: Implement prefs schema, `<html>` hook sync, `STRINGS`, and Layout 1 popover UI in `client.js`**

1. In `THEME_CSS` (`client.js:1788-1878`), widen `.dsh-ui-motion-popover` to `244px` and add styles for `.dsh-ui-motion-popover__section`, `.dsh-ui-motion-popover__section[hidden] { display: none; }`, `.dsh-ui-motion-popover__label`, `.dsh-ui-motion-popover__segmented`, `.dsh-ui-motion-popover__seg` (with `[aria-checked="true"]` accent pill & focus-visible outline), and `.dsh-ui-motion-popover__divider`.
2. In `STRINGS` (`client.js:1904-1927`), add `themeLabel`, `themeClassic`, `themeImmersive`, `lightLevelLabel`, `lightWeak`, `lightBalanced`, `lightStrong` for both `zh` and `en`.
3. In `DEFAULT_PREFS` & `sanitizePrefs(raw)` (`client.js:2061-2074`), add `motionTheme` (`'classic' | 'immersive'`, default `'immersive'`) and `lightLevel` (`'weak' | 'balanced' | 'strong'`, default `'balanced'`).
4. In `ui-motion: preferences` effect (`client.js:2209-2218`), sync `html.setAttribute('data-dsh-ui-motion-theme', prefs.motionTheme)` and toggle `data-dsh-ui-motion-light` (`setAttribute` in `'immersive'`, `removeAttribute` in `'classic'`); remove both attributes in the disposer.
5. In `syncPopoverState()` & `openPopover()` (`client.js:3258-3332`), render Layout 1 (title → `motionTheme` radiogroup → collapsible `[data-light-section]` `lightLevel` radiogroup → hairline divider → `tactileSound` & `followSystem` switches), handle radio click and `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown` wrap-around keyboard navigation with focus movement and `sound.playTick()`, and focus `[role="radio"][aria-checked="true"]` on open.

- [ ] **Step 4: Run test suite to verify all tests pass**

Run: `npm test`
Expected: PASS (all existing + new tests pass).

- [ ] **Step 5: Commit Task 1**

```powershell
git add client.js test/client.test.mjs
git commit -m "feat: add classic/immersive motion theme and collapsible light intensity popover"
```

---

### Task 2: Dual-Layer Immersive Light CSS Architecture (Light/Dark Palettes & 1px Specular Rim)

**Files:**
- Modify: `client.js:5-16` (CSS version header `0.14`), `client.js:1475-1532` (append Immersive Light Sense CSS block inside `@media (prefers-reduced-motion: no-preference)`)
- Test: `test/client.test.mjs:49-65` (update `0.13` -> `0.14` header assertion) + new CSS architecture test at end of `test/client.test.mjs`

**Interfaces:**
- Consumes: `html[data-dsh-ui-motion-theme="immersive"]` and `html[data-dsh-ui-motion-light="weak|balanced|strong"]` from Task 1.
- Produces: CSS contracts consumed by Task 3 runtime:
  - Custom properties read by CSS: `--dsh-ui-motion-pointer-x`, `--dsh-ui-motion-pointer-y`, `--dsh-ui-motion-prox-strength`.
  - State attributes styled by CSS: `[data-dsh-ui-motion-prox="1"]`, `[data-dsh-ui-motion-press-flash="1"]`.
  - Upgraded dual-layer `.dsh-ui-motion-ripple` (`64px` outer halo + `::after` `28px` specular core) scoped under `html[data-dsh-ui-motion-theme="immersive"]`.

- [ ] **Step 1: Update CSS version check and write failing test for Immersive Light Sense CSS rules and non-collision invariants**

In `test/client.test.mjs`:
1. Update line 54 from `assert.match(css, /DSH UI Motion 0\.13/);` to `assert.match(css, /DSH UI Motion 0\.14/);`.
2. Add test `'scopes Immersive Light Sense dual-layer specular rim CSS under immersive theme without breaking classic, composer, tabs, or menus'`:
   - Verify `html[data-dsh-ui-motion-theme="immersive"]` defines `[0, 1]` opacity tokens (`--dsh-ui-motion-rim-opacity: 0.46`, `0.78`, `1` for `weak`/`balanced`/`strong`) and light/dark specular palette tokens (`--dsh-ui-motion-specular-core`, `--dsh-ui-motion-specular-mid`).
   - Verify 1px masked specular rim rules (`mask-composite: exclude`) exist for full dual-layer targets (`_panelRow`, `_newSession`, `_treeitem`, `data-files-entry`, `pre`, `.dsh-ui-motion-popover`) and `[data-composer-card]::before` (never overriding `[data-composer-card]::after`).
   - Verify `[data-conversation-tabs] [role="tab"]::before` and `[role="menuitem"]::before` rules exist while `[role="menu"]` itself has zero `opacity` or `filter` rules added.
   - Verify `[data-dsh-ui-motion-prox="1"]`, `[data-dsh-ui-motion-press-flash="1"]`, and `html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-ripple::after` rules exist.
   - Verify `.dsh-ui-motion-popover` keeps `position: fixed` (never overridden to `position: relative`).

- [ ] **Step 2: Run test suite to verify new CSS assertions fail**

Run: `npm test`
Expected: FAIL on the `0.14` header and Immersive Light CSS assertions.

- [ ] **Step 3: Add Section 16 (Immersive Light Sense CSS) inside `@media (prefers-reduced-motion: no-preference)` in `client.js`**

1. Update CSS banner comment to `DSH UI Motion 0.14 — Luminous Physics + Immersive Light Sense.`
2. Add Section 16 strictly scoped under `html[data-dsh-ui-motion-theme="immersive"]`:
   - Intensity token overrides for `[data-dsh-ui-motion-light="weak"]`, `[data-dsh-ui-motion-light="balanced"]` (and default fallback), and `[data-dsh-ui-motion-light="strong"]` with exact spec values (`light-radius: 112/152/204px`, `rim-radius: 86/120/164px`, `surface-opacity: 0.42/0.74/1`, `rim-opacity: 0.46/0.78/1`, `prox-opacity: 0/0.58/0.9`).
   - Light and dark optical palette tokens (`--dsh-ui-motion-specular-core`, `--dsh-ui-motion-specular-mid`, `--dsh-ui-motion-diffuse-tint`), plus stronger specular saturation & subtle hover outer specular glow in `[data-dsh-ui-motion-light="strong"]`.
   - `position: relative; isolation: isolate;` on optical targets (excluding `.dsh-ui-motion-popover`, which gets `isolation: isolate;` only while preserving `position: fixed`).
   - Upgraded `::before` diffuse surface spotlight + `::after` 1px masked specular rim refraction (`mask-composite: exclude`) on the full dual-layer target list; non-conflicting `::before` 1px rim on `[data-composer-card]` (`z-index: 1`, with `[data-composer-card]::after` elevated to `z-index: 2` so streaming conic border stays on top); `::before` optical sheen/edge highlight on `[data-conversation-tabs] [role="tab"]` and `[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)`.
   - Proximity state rule: `[data-dsh-ui-motion-prox="1"]:not(:hover)` illuminates the specular rim at `opacity: calc(var(--dsh-ui-motion-prox-opacity, 0.58) * var(--dsh-ui-motion-prox-strength, 0))`.
   - Press rim flare rule: `[data-dsh-ui-motion-press-flash="1"]` boosts rim opacity to `1` with enhanced contrast/outer glow.
   - Dual-layer `.dsh-ui-motion-ripple` (`64px × 64px`, `margin: -32px 0 0 -32px`, chromatic halo) + `::after` (`28px × 28px` bright white-to-accent specular core).

- [ ] **Step 4: Run test suite to verify all tests pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit Task 2**

```powershell
git add client.js test/client.test.mjs
git commit -m "feat: add immersive light sense dual-layer specular rim and ripple CSS"
```

---

### Task 3: Container-Aware Proximity Light Engine & Press Rim Flare Runtime

**Files:**
- Modify: `client.js:2342-2418` (`ui-motion: chrome polish` effect: immersive ripple duration/opacity scaling + `data-dsh-ui-motion-press-flash` lifecycle), `client.js:2621-2739` (`ui-motion: pointer light` effect: dual-mode targets, nested optical container sync, bounded container-aware proximity engine, `WeakMap` rect cache, `prefsStore` & `reducedMotion` cleanup)
- Test: `test/client.test.mjs` (append runtime tests covering all 5 Review Focus scenarios)

**Interfaces:**
- Consumes: `prefsStore` (`motionTheme`, `lightLevel`) from Task 1 and CSS custom properties/attributes from Task 2.
- Produces: complete runtime optical interaction engine in `client.js` with zero leaks on theme/level change, `reducedMotion` toggle, `blur`, `pointerleave`, or Cordis teardown.

- [ ] **Step 1: Write failing runtime tests covering proximity illumination, gap continuity, 12-neighbor bounding, nested container sync, press rim flare exclusions, mode switching, and reduced-motion recovery**

Add 4 focused tests in `test/client.test.mjs`:
1. `'illuminates nearby siblings within proximity radius continuously across container gaps, caps to 12 neighbors, and caches rects'`:
   - Mount 15 sibling `button[class*="_panelRow"]` inside a sidebar container and 3 `[role="tab"]` inside `[data-conversation-tabs]`.
   - Move pointer onto row #7: assert adjacent siblings within `124px` (`balanced`) get `data-dsh-ui-motion-prox="1"`, `--dsh-ui-motion-pointer-x/y`, and `--dsh-ui-motion-prox-strength` strictly in `(0, 1]`, while distant rows (> 124px or outside 12-neighbor window) do NOT.
   - Move pointer into the gap on the `[data-conversation-tabs]` container between Tab 1 and Tab 2: assert adjacent tabs stay proximity-lit continuously (no flicker off).
   - Move pointer onto an unrelated `<p>` outside any proximity container (and on `blur` / `documentElement` `pointerleave`): assert all `data-dsh-ui-motion-prox` and `--dsh-ui-motion-prox-strength` clear immediately.
   - Verify repeated moves on the same group reuse cached rects (`_rectCalls` stays 1 per item until `scroll`/`resize`).
   - Switch to `strong` (`168px` radius): assert a sibling at `150px` distance now lights up (which did not light up at `124px` in `balanced`).
2. `'syncs nested [data-composer-card] pointer coordinates while hovering child buttons and clears proximity immediately on switch to weak or classic'`:
   - Hover a `composer_primary` button inside `[data-composer-card]` alongside `composer_add` / `composer_trigger`.
   - Assert both `composer_primary` AND `[data-composer-card]` receive updated `--dsh-ui-motion-pointer-x/y`, and sibling `composer_trigger` receives `data-dsh-ui-motion-prox="1"`.
   - Switch `lightLevel` to `'weak'` mid-hover: assert `data-dsh-ui-motion-prox` clears immediately without needing `pointerleave`.
   - Switch back to `'balanced'`, re-hover, then switch `motionTheme` to `'classic'`: assert `data-dsh-ui-motion-prox` clears immediately, and subsequent moves over `pre` or `[role="treeitem"]` do NOT write pointer coordinates (classic 6-button behavior preserved).
3. `'applies press rim flare only to direct interactive optical controls (excluding pre/popover/composer containers) and scales immersive vs classic ripple'`:
   - In `immersive` (`balanced`): `pointerdown` on `button[class*="_panelRow"]` spawns a `360ms` ripple (peak opacity `0.72`) and sets `data-dsh-ui-motion-press-flash="1"` + contact `--dsh-ui-motion-pointer-x/y`, clearing after `240ms` (`advanceTimers(260)`).
   - `pointerdown` on a Copy `<button>` inside `pre`, a radio inside `.dsh-ui-motion-popover`, or `<textarea>` inside `[data-composer-card]` must NOT set `data-dsh-ui-motion-press-flash` on `pre`, `.dsh-ui-motion-popover`, or `[data-composer-card]`.
   - Switching `motionTheme` to `'classic'` mid-flash immediately clears `data-dsh-ui-motion-press-flash`, and a new `pointerdown` spawns a classic `280ms` ripple (peak opacity `0.55`) with no `data-dsh-ui-motion-press-flash`.
   - Active `data-dsh-ui-motion-press-flash` is stripped cleanly on `env.teardown()`.
4. `'clears transient proximity and press-flash on prefers-reduced-motion ON and recovers cleanly when toggled OFF'`:
   - Hover & press to create active proximity + press-flash + ripple.
   - `env.triggerMedia('(prefers-reduced-motion: reduce)', true)` -> assert `data-dsh-ui-motion-prox`, `data-dsh-ui-motion-press-flash`, and `.dsh-ui-motion-ripple` clear immediately, while `html[data-dsh-ui-motion-theme]` stays `'immersive'`.
   - `env.triggerMedia('(prefers-reduced-motion: reduce)', false)` -> next hover & press resume proximity and press-flash without reloading the plugin.

- [ ] **Step 2: Run test suite to verify the 4 new runtime tests fail**

Run: `npm test`
Expected: FAIL on the 4 new runtime tests (existing 36+ tests still pass).

- [ ] **Step 3: Implement container-aware proximity light engine and press rim flare in `client.js`**

1. **In `ui-motion: pointer light` (`client.js:2621-2739`)**:
   - Split selector constants into `CLASSIC_TARGETS` (existing 7 selectors incl. `.dsh-ui-motion-dial`) and `IMMERSIVE_TARGETS` (adding `[role="treeitem"][data-row-key]`, `li[data-files-entry] > div:first-child:has(> button)`, `[data-conversation-tabs] [role="tab"]`, `[data-composer-card]`, `pre`, `[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)`, `.dsh-ui-motion-popover`).
   - Add `OPTICAL_CONTAINERS = '[data-composer-card], .dsh-ui-motion-popover'`.
   - Replace `activeBounds` with a `let rectCache = new WeakMap()` helper `getCachedRect(el)` cleared by allocating a fresh `new WeakMap()` in `invalidateBounds()` (on `scroll` capture / `resize` passive).
   - Add helper `resolveProximityGroup(hitEl, activeEl)` returning `{ container, items, exclude }` for the 5 bounded groups (`[role="treeitem"][data-row-key]`, `button[class*="_panelRow"]`, `li[data-files-entry] > div:first-child:has(> button)`, composer buttons inside `[data-composer-card]`, and `[role="tab"]` inside `[data-conversation-tabs]`), slicing around `activeEl` (or pointer-closest index when hovering a container gap) to at most 12 candidates.
   - Add `clearProximity(keepSet)` removing `data-dsh-ui-motion-prox`, `--dsh-ui-motion-prox-strength`, and stale `--dsh-ui-motion-pointer-x/y` for nodes not in `keepSet`.
   - In `paint()`:
     - Update `--dsh-ui-motion-pointer-x/y` on `active` (non-dial) and on any optical ancestor (`active.parentElement?.closest(OPTICAL_CONTAINERS)`) when `motionTheme === 'immersive'`.
     - Update magnetic pull on magnetic targets as before.
     - If `motionTheme === 'immersive'` and `lightLevel !== 'weak'`, run proximity pass over the bounded candidates with `proxRadius = lightLevel === 'strong' ? 168 : 124`, updating `proxLit`; otherwise `clearProximity(keepSet)`.
   - In `onPointerMove`: resolve `active` using `motionTheme === 'immersive' ? IMMERSIVE_TARGETS : CLASSIC_TARGETS`; also resolve `proxHit = motionTheme === 'immersive' ? event.target : null` so moving into a gap inside a proximity container still schedules `paint()`, while moving outside all optical/proximity zones immediately clears proximity.
   - Subscribe to `prefsStore` (clearing proximity whenever `motionTheme !== 'immersive'` or `lightLevel === 'weak'`), `reducedMotion.addEventListener('change', ...)` (clearing proximity when `reducedMotion.matches`), `document.documentElement` `pointerleave`, and `blur`. Clean up all listeners, `proxLit`, `touched`, and `magTouched` on teardown.
2. **In `ui-motion: chrome polish` (`client.js:2342-2418`)**:
   - Define `PRESS_FLASH_TARGETS` (the 8 direct interactive optical controls, explicitly excluding `pre`, `.dsh-ui-motion-popover`, `[data-composer-card]`).
   - Add `pressFlashTimers = new Map()` and `clearAllPressFlashes()`.
   - On primary `pointerdown` (`!reducedMotion.matches`):
     - Compute ripple duration/peak opacity from `prefsStore.get()`:
       - `classic`: `duration = 280`, peak opacity `0.55` (exact v0.13).
       - `immersive`: `duration = 360`, peak opacity `weak: 0.45`, `balanced: 0.72`, `strong: 0.94`.
     - If `motionTheme === 'immersive'`, find `flashEl = target.closest(PRESS_FLASH_TARGETS)` (verify `target` itself is not an unrelated inner button inside a container unless it matches `PRESS_FLASH_TARGETS` directly—e.g. a `<button>` inside `li[data-files-entry] > div:first-child` matches its row wrapper cleanly, whereas Copy button inside `pre` does NOT match `PRESS_FLASH_TARGETS`). Stamp `--dsh-ui-motion-pointer-x/y` from `(event.clientX, event.clientY)` relative to `flashEl.getBoundingClientRect()`, set `data-dsh-ui-motion-press-flash="1"`, and clear after `Math.round(240 / timeScale())` ms.
   - Subscribe to `prefsStore` (clearing flashes on switch to `'classic'`) and `reducedMotion` change (clearing active flashes & ripples on `reducedMotion.matches`). Clean up everything on teardown.

- [ ] **Step 4: Run test suite to verify all tests pass**

Run: `npm test`
Expected: PASS (all ~40+ tests green, 0 failures).

- [ ] **Step 5: Commit Task 3**

```powershell
git add client.js test/client.test.mjs
git commit -m "feat: add container-aware proximity rim light and press rim flare runtime"
```

---

### Task 4: Demo Showcase, Version Bump (`v0.14.0`) & Documentation

**Files:**
- Modify: `demo/index.html`, `package.json`, `locale/en.json`, `locale/zh.json`, `README.md`, `README.zh-CN.md`

**Interfaces:**
- Consumes: completed `client.js` v0.14.0 and verified test count from Task 3.
- Produces: updated interactive showcase (`demo/index.html`) and synchronized release metadata/docs.

- [ ] **Step 1: Update `demo/index.html` for v0.14 Immersive Light Sense showcase**

Update title/version references (`v0.13` -> `v0.14`), test count display, and helper copy in `demo/index.html` to invite testing the dual-theme switcher (`Classic` / `Immersive Light`) and `Subtle / Balanced / Vivid` intensity via right-clicking the Pixel Dial, plus hovering across sidebar items, tabs, composer buttons, and the code block.

- [ ] **Step 2: Update `package.json`, `locale/en.json`, `locale/zh.json`, `README.md`, and `README.zh-CN.md`**

1. Bump `package.json` `"version"` to `"0.14.0"` and refresh `"description"` to include Immersive Light Sense (`Classic` / `Immersive Light` dual theme, dual-layer specular rim, proximity light field, 3-level intensity).
2. Update `locale/en.json` and `locale/zh.json` descriptions to document the additive Immersive Light Sense theme and right-click popover controls.
3. Update `README.md` and `README.zh-CN.md` highlights, release version references (`0.14.0`), and exact automated test count.

- [ ] **Step 3: Run full verification (`npm test` + `git diff --stat`)**

Run: `npm test`
Expected: PASS (100% pass, exact test count matches READMEs and `demo/index.html`).

- [ ] **Step 4: Commit Task 4 and spec/plan docs**

```powershell
git add demo/index.html package.json locale/en.json locale/zh.json README.md README.zh-CN.md docs/superpowers/specs/2026-12-18-immersive-light-sense-design.md docs/superpowers/plans/2026-12-18-immersive-light-sense.md
git commit -m "docs: update demo, locale, READMEs, and version to v0.14.0 for Immersive Light Sense"
```
