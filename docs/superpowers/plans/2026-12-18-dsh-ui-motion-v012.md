# dsh-ui-motion v0.12 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade `dsh-ui-motion` to v0.12.0 with View Transitions radial theme reveal, a right-click preferences popover (presets, toggles, follow-system theme), adaptive titlebar placement, auto EN/ZH localization, intent-armed `MutationObserver` page transitions, CSS/rect-cache fixes, zero-dependency automated tests, and a standalone interactive demo page.

**Architecture:** All runtime plugin behavior stays in a single zero-dependency, zero-build client module (`client.js`) loaded via `window.__ModuleLoader__.load`, sharing one internal `prefs` state controller across Cordis `ctx.effect` blocks. Automated tests run via Node's built-in `node:test` against a minimal in-memory DOM shim (`test/dom-shim.mjs`), and `demo/index.html` loads `../client.js` directly in any Chromium browser without entering the release tarball.

**Tech Stack:** Vanilla ES Modules (zero runtime deps), CSS Custom Properties & View Transitions API, Node 24 `node:test` + `node:assert/strict`.

**Spec:** [2026-12-18-dsh-ui-motion-v012-design.md](../specs/2026-12-18-dsh-ui-motion-v012-design.md)

## Global Constraints

- Zero runtime dependencies and zero build step; `client.js` remains a single self-contained module registered via `window.__ModuleLoader__.load({ id: 'dsh-ui-motion', factory() { ... } })`.
- Do not modify `index.js` or `cordis.patch.yml` host contracts.
- Every injected `<style>`, DOM node, listener, observer, timer, animation, rAF handle, and `<html>` / `<body>` attribute mutation must be fully cleaned up / restored when Cordis `ctx.effect` disposers run.
- Preserve existing `localStorage` key `dsh-ui-motion.theme` compatibility alongside new `dsh-ui-motion.prefs`.
- Keep `test/`, `demo/`, and `docs/` excluded from `package.json` `"files"` (release tarball).

## Review Focus

1. **Corrupt or throwing `localStorage` (`dsh-ui-motion.prefs` / `dsh-ui-motion.theme`)** — plugin falls back to valid defaults (`preset: 'cinematic'`, booleans `true/false`) without throwing or breaking toggling (pinned in Task 2).
2. **Rapid double-click during an active View Transition** — cancels previous transition via `skipTransition?.()`, applies final theme cleanly, and never leaves `data-dsh-ui-motion-radial` or `data-dsh-ui-motion-theme-switching` stuck on `<html>` (pinned in Task 3).
3. **Zero-sized Pixel Dial `getBoundingClientRect()` during radial reveal** — falls back to a safe viewport top-right origin so `circle(...)` never receives `NaN` or `0` radius (pinned in Task 3).
4. **Idle/streaming DOM mutations inside `_mainPanel` without recent user navigation intent** — observer stays disconnected while idle and never fires spurious page enter animations (pinned in Task 4).
5. **Plugin teardown while popover is open and View Transition / spring / page observer are mid-flight** — all handles are cancelled, injected nodes/attributes removed, and original `body[data-ds-dark-theme]` restored (pinned in Tasks 2, 3, 4).

---

## File Map

- Create: `test/dom-shim.mjs` — minimal in-memory DOM/Window/Document/MatchMedia/MutationObserver/rAF/ViewTransition/WCO harness for loading `client.js` in Node.
- Create: `test/client.test.mjs` — Node `node:test` suite covering all v0.12 features and Review Focus cases.
- Create: `demo/index.html` — standalone interactive DSH UI mock loading `../client.js` for live testing and README GIF recording.
- Modify: `client.js` — CSS fixes, i18n, adaptive placement, shared preferences + popover, View Transitions radial reveal, intent-armed page transition observer, cached pointer light bounds.
- Modify: `package.json` — add `"test"` script, bump version to `0.12.0`, add `"LICENSE"` to `"files"`.
- Modify: `locale/en.json`, `locale/zh.json`, `README.md` — document v0.12.0 features, tests, and demo.

---

### Task 1: Zero-Dependency Test Harness + CSS Fixes, Auto i18n & Adaptive Titlebar Placement

**Files:**
- Create: `test/dom-shim.mjs`
- Create: `test/client.test.mjs`
- Modify: `package.json:1-49`
- Modify: `client.js:1-1328,1560-1817`

**Interfaces:**
- Produces in `test/dom-shim.mjs`:
  - `createEnv(options?: { lang?: string, dark?: boolean, reducedMotion?: boolean, systemDark?: boolean, platform?: string, innerWidth?: number, innerHeight?: number, wco?: { visible: boolean, rect: { x: number, y: number, width: number, height: number } } | null, startViewTransition?: Function | null, storage?: Map | 'throw' })` -> `{ window, document, navigator, runPlugin(), flushRaf(frames?: number, stepMs?: number), triggerMedia(query, matches), triggerMutations(target, records), advanceTimers(ms), teardown() }`
- Produces inside `client.js` factory:
  - `detectIsZh()` -> `boolean`
  - `STRINGS` (`zh` and `en` localized UI strings)
  - `computeDialRight()` -> `string` (CSS px value e.g. `'148px'`, `'16px'`)

- [ ] **Step 1: Add `"test": "node --test test/*.test.mjs"` to `package.json` and create `test/dom-shim.mjs`**

Implement `createEnv(options)` in `test/dom-shim.mjs` with lightweight in-memory Element/SVGElement/Document/Window/Event/Style/Dataset/ClassList/MatchMedia/MutationObserver/localStorage/rAF/timer/Web Animations mocks capable of loading `client.js` via `vm.runInNewContext` with `window.__ModuleLoader__.load` and running Cordis `ctx.effect` disposers.

- [ ] **Step 2: Write failing tests in `test/client.test.mjs` for baseline mount/teardown, CSS fixes, EN/ZH auto-localization, and adaptive placement**

```js
test('mounts stylesheet and 21-pixel dial, settles springs, and tears down cleanly', ...);
test('fixes right/center menu transform-origin, removes duplicate aria-current hover and unused dial-position var', ...);
test('auto-localizes Pixel Dial aria-label, title, and tip for en-US and zh-CN', ...);
test('adapts dial right offset for Windows (148px), macOS (16px), and windowControlsOverlay rects', ...);
```
Assert:
- 21 SVG `<rect>` elements created, spring settles to `translate3d(36.480px, 0, 0)` (light) and `translate3d(0.000px, 0, 0)` (dark); `reducedMotion: true` settles immediately with 0 rAFs; `teardown()` removes `<style>`, `.dsh-ui-motion-dial`, all `data-dsh-ui-motion-*` attributes, and restores initial `body[data-ds-dark-theme]`.
- Injected CSS contains `[role="menu"][data-anchor-side="right"][data-anchor-align="center"] { --dsh-ui-motion-menu-origin: left center; }`, only one `li[data-files-entry] > div:first-child:has(> button[aria-current]):hover` rule, no `--dsh-ui-motion-dial-position`, and header `DSH UI Motion 0.12`.
- `lang: 'en-US'` sets `aria-label="Light appearance"` and English `title`/`tip`; `lang: 'zh-CN'` sets `aria-label="浅色外观"` and Chinese `title`/`tip`.
- Placement sets `--dsh-ui-motion-dial-right`: `148px` on Win32, `16px` on MacIntel, `Math.round(innerWidth - (rect.x + rect.width) + 12) + 'px'` when WCO right inset >= 40, and `16px` when WCO controls are on the left; updates on `resize` and WCO `geometrychange` and removes both listeners on teardown.

- [ ] **Step 3: Run tests to verify new assertions fail**

Run: `npm test` (in `e:\kaiyuan project\dsh-ui-motion`)
Expected: FAIL on CSS fixes, EN localization, and `--dsh-ui-motion-dial-right` assertions.

- [ ] **Step 4: Implement CSS cleanup, `detectIsZh()` + `STRINGS`, and `computeDialRight()` in `client.js`**

- Update CSS comment to `DSH UI Motion 0.12`, remove lines 353–359 duplicate hover block, fix line 950 `left top` -> `left center`, remove `--dsh-ui-motion-dial-position: 0;`, and change `.dsh-ui-motion-dial` `right: 148px;` to `right: var(--dsh-ui-motion-dial-right, 148px);`.
- Add `detectIsZh()` checking `/^zh\b/i.test(document.documentElement.lang || navigator.language || '')` and `STRINGS = { zh: {...}, en: {...} }`; use `strings` for Pixel Dial `aria-label`, `title`, and `tip`.
- Add `computeDialRight()` checking `navigator.windowControlsOverlay` then platform (`/mac/i` -> `16px`, else `148px`), bind rAF-throttled `window.resize` and `wco.geometrychange`, and dispose on teardown.

- [ ] **Step 5: Run tests to verify Task 1 passes**

Run: `npm test`
Expected: All 4 tests PASS.

- [ ] **Step 6: Commit Task 1**

```powershell
git add package.json client.js test/dom-shim.mjs test/client.test.mjs
git commit -m "feat: add test harness, CSS fixes, EN/ZH i18n, and adaptive dial placement"
```

---

### Task 2: Shared Preferences, Motion Presets (`Cinematic` / `Snappy` / `Dial Only`) & Right-Click Popover

**Files:**
- Modify: `client.js` (CSS preset scoping + popover styles, shared `createPrefsStore()`, popover UI, `followSystem` OS sync, task/pointer/page gates)
- Modify: `test/client.test.mjs`

**Interfaces:**
- Consumes: `STRINGS`, `detectIsZh()`, `--dsh-ui-motion-dial-right` from Task 1.
- Produces inside `client.js` `apply(ctx)`:
  - `prefs` object: `{ preset: 'cinematic' | 'snappy' | 'dial-only', pointerLight: boolean, pageTransitions: boolean, radialReveal: boolean, followSystem: boolean }`
  - `prefsStore`: `{ get(), update(patch), subscribe(fn) }` syncing `localStorage['dsh-ui-motion.prefs']` and `<html>` attributes (`data-dsh-ui-motion-preset`, `data-dsh-ui-motion-pointer-light="off"`, `data-dsh-ui-motion-page-transitions="off"`).
  - `isGlobalMotionEnabled()` -> `prefs.preset !== 'dial-only'`.

- [ ] **Step 1: Write failing tests in `test/client.test.mjs` for preferences, presets, popover, `followSystem`, and corrupt storage**

```js
test('loads/persists prefs safely and recovers from corrupt or throwing localStorage', ...);
test('opens/closes preferences popover via contextmenu, Alt+Click, ContextMenu key, Escape, and outside click', ...);
test('switches presets (cinematic / snappy / dial-only) and disables feature switches in dial-only mode', ...);
test('followSystem syncs with prefers-color-scheme, manual dial click turns it off, and external DSH mutations preserve followSystem', ...);
test('teardown removes open popover and all data-dsh-ui-motion-* attributes on html', ...);
```
Assert:
- Corrupt JSON (`"{bad"`), unknown `preset: 'turbo'`, or throwing `localStorage` falls back to `{ preset: 'cinematic', pointerLight: true, pageTransitions: true, radialReveal: true, followSystem: false }` without throwing.
- Right-click (`contextmenu`, `defaultPrevented === true`), `Alt+Click` (does NOT toggle theme), `Shift+F10` / `ContextMenu` key open `.dsh-ui-motion-popover[role="dialog"]`; `Escape` closes it and returns focus to the dial; outside click / `blur` closes it.
- Selecting `snappy` sets `html[data-dsh-ui-motion-preset="snappy"]`; selecting `dial-only` sets `html[data-dsh-ui-motion-preset="dial-only"]`, marks pointer-light and page-transitions switches `aria-disabled="true"` / `disabled`, and prevents task disclosure click interception.
- Toggling `followSystem` ON syncs `body[data-ds-dark-theme]` to `prefers-color-scheme: dark` (without invoking `startViewTransition`) and responds to `matchMedia` change events; clicking the Pixel Dial manually toggles theme and sets `followSystem = false`; external DSH `body[data-ds-dark-theme]` mutation while `followSystem === true` syncs dial visuals without flipping `followSystem` off or writing `dsh-ui-motion.theme`.
- Teardown while popover is open removes popover and strips `data-dsh-ui-motion-preset`, `data-dsh-ui-motion-pointer-light`, `data-dsh-ui-motion-page-transitions`.

- [ ] **Step 2: Run tests to verify new assertions fail**

Run: `npm test`
Expected: FAIL on preferences and popover tests.

- [ ] **Step 3: Implement `createPrefsStore()`, CSS preset scoping, popover DOM/events, and `followSystem` in `client.js`**

- Gate global motion CSS rules in `CSS` using `html:not([data-dsh-ui-motion-preset="dial-only"])` (native CSS nesting or scoped selector wrapper supported in Chromium 120+ / DSH `0.3.x`), and override duration tokens under `html[data-dsh-ui-motion-preset="snappy"]` (`60/100/120/150/190/260/300/330ms`).
- Hide pointer-light `::before` when `html[data-dsh-ui-motion-pointer-light="off"]` is set.
- Build compact ~232px `.dsh-ui-motion-popover` (`position: fixed`, anchored below Pixel Dial using `--dsh-ui-motion-dial-right`, `-webkit-app-region: no-drag`, `role="dialog"`) with localized title, `role="radiogroup"` presets (`cinematic`, `snappy`, `dial-only`), and 4 `role="switch"` rows (`pointerLight`, `pageTransitions`, `radialReveal`, `followSystem`).
- Wire `followSystem` `matchMedia('(prefers-color-scheme: dark)')` listener, manual Pixel Dial override (`followSystem: false`), and external DSH `MutationObserver` check (`if (!prefs.followSystem)` persist).
- Gate task disclosure effect on `prefsStore.get().preset !== 'dial-only'`.
- Clean up popover, listeners, and all `html[data-dsh-ui-motion-*]` attributes on teardown.

- [ ] **Step 4: Run tests to verify Task 2 passes**

Run: `npm test`
Expected: All Task 1 + Task 2 tests PASS.

- [ ] **Step 5: Commit Task 2**

```powershell
git add client.js test/client.test.mjs
git commit -m "feat: add motion presets, preferences popover, and follow-system theme"
```

---

### Task 3: View Transitions API Radial Theme Reveal

**Files:**
- Modify: `client.js` (radial view-transition CSS + Pixel Dial toggle path + teardown cleanup)
- Modify: `test/client.test.mjs`

**Interfaces:**
- Consumes: `prefsStore` (`radialReveal`, `preset`), Pixel Dial `button`, `applyMode()` from Tasks 1–2.
- Produces: `applyMode(next, { animate, save, radial })` with safe radial View Transition execution, rapid-toggle cancellation, and fallback.

- [ ] **Step 1: Write failing tests in `test/client.test.mjs` for radial reveal, fallback, rapid double-toggle, zero-sized rect, and mid-flight teardown**

```js
test('uses View Transitions radial clip-path centered on Pixel Dial when enabled and supported', ...);
test('falls back cleanly when startViewTransition is unavailable, disabled, or throws', ...);
test('rapid double-click skips active View Transition and never leaves radial/switching attributes stuck', ...);
test('handles zero-sized Pixel Dial rect safely and cancels mid-flight View Transition on teardown', ...);
```
Assert:
- Clicking Pixel Dial with `startViewTransition` mock calls it once, sets `data-dsh-ui-motion-theme-switching` and `data-dsh-ui-motion-radial`, animates `document.documentElement.animate` with `pseudoElement: '::view-transition-new(root)'`, `duration: 480` (`320` in `snappy`), valid `circle(0px at ...)` -> `circle(...px at ...)` with no `NaN`, and removes both attributes after `finished` + rAF.
- Toggling `radialReveal: false`, missing `startViewTransition`, or throwing `startViewTransition` still flips `body[data-ds-dark-theme]` and releases `data-dsh-ui-motion-theme-switching` after 2 rAFs.
- Rapid second click while first transition is unresolved calls `skipTransition()` on the first transition and leaves no stuck attributes once settled.
- Zero-sized `getBoundingClientRect()` falls back to valid positive top-right coordinates; calling `teardown()` mid-transition calls `skipTransition()`, cancels the clip-path animation, and clears both attributes.

- [ ] **Step 2: Run tests to verify new assertions fail**

Run: `npm test`
Expected: FAIL on radial reveal assertions.

- [ ] **Step 3: Implement radial View Transition CSS and `runRadialThemeChange` in `client.js`**

- Add `html[data-dsh-ui-motion-radial]::view-transition-old(root)` / `::view-transition-new(root)` CSS rules (`animation: none; mix-blend-mode: normal; z-index: 1 / 2`).
- In Pixel Dial `onToggle`: pass `radial: true` to `applyMode`.
- When `radial && prefs.radialReveal && typeof document.startViewTransition === 'function' && !reducedMotion.matches && !document.hidden`:
  - Cancel prior `activeViewTransition` via `skipTransition?.()` and cancel prior `activeRadialAnim`.
  - Compute `(cx, cy)` from `button.getBoundingClientRect()` (fallback `(innerWidth - 186, 20)` if width/height <= 0) and `endRadius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy))`.
  - Set `data-dsh-ui-motion-theme-switching` + `data-dsh-ui-motion-radial`, run `document.startViewTransition(() => commitThemeDom())`, animate `::view-transition-new(root)` on `transition.ready`, clean up on `transition.finished` (and any rejection) and on `reducedMotion` / `visibilitychange` / `pagehide` / teardown.
  - Wrap `startViewTransition` in `try/catch` to fall back cleanly to the 2-frame transition fence.

- [ ] **Step 4: Run tests to verify Task 3 passes**

Run: `npm test`
Expected: All Tasks 1–3 tests PASS.

- [ ] **Step 5: Commit Task 3**

```powershell
git add client.js test/client.test.mjs
git commit -m "feat: add View Transitions radial theme reveal with safe fallback"
```

---

### Task 4: Intent-Armed Page Transitions Observer & Cached Pointer Light Rects

**Files:**
- Modify: `client.js:1494-1545,1819-1976`
- Modify: `test/client.test.mjs`

**Interfaces:**
- Consumes: `prefsStore` (`preset`, `pointerLight`, `pageTransitions`) from Task 2.
- Produces: Intent-armed page transition `MutationObserver` (zero idle polling, click + keyboard support, cached-page & `_mainPanel` remount safe) and scroll/resize-invalidated pointer-light rect cache.

- [ ] **Step 1: Write failing tests in `test/client.test.mjs` for intent-armed page transitions and pointer light rect caching**

```js
test('does not poll rAFs on idle clicks or trigger page transitions on streaming mutations without user intent', ...);
test('animates page transitions on click, keyboard navigation, cached-page attribute toggles, and _mainPanel remounts', ...);
test('respects dial-only, pageTransitions=off, and snappy preset scaling on page transitions', ...);
test('caches pointer-light getBoundingClientRect per hovered target and invalidates on scroll/resize', ...);
```
Assert:
- Clicking blank space or inside `<input>` schedules 0 rAF loops; mutating `_mainPanel` without prior navigation intent triggers 0 `panel.animate()` calls.
- Clicking a nav button followed by toggling a cached page's `hidden`/`style`/`class` OR remounting `[class*="_mainPanel"]` triggers exactly 1 `panel.animate()` call and disconnects the observer immediately.
- Pressing `Enter` on a treeitem or `Alt+ArrowLeft` triggers page transition (with `goingBack = true` for `Alt+ArrowLeft`).
- `dial-only` or `pageTransitions: false` triggers 0 `panel.animate()` calls; `snappy` uses `330ms`, `blur(4px)`, `14px` travel.
- Moving pointer 5 times over the same `_panelRow` calls `getBoundingClientRect()` once (not 5 times); scrolling or resizing invalidates the cache so the next move re-reads it; `pointerLight: false` or `dial-only` skips updating custom properties.

- [ ] **Step 2: Run tests to verify new assertions fail**

Run: `npm test`
Expected: FAIL on idle-click rAF count, keyboard trigger, and cached rect call count.

- [ ] **Step 3: Refactor page transitions and pointer light in `client.js`**

- Replace the 45-frame `watch` loop with `armObserver(before, intent)`:
  - Trigger on `click` (ignoring clicks on `.dsh-ui-motion-dial`, `.dsh-ui-motion-popover`, or inside `input, textarea, [contenteditable="true"]` unless inside `button, a, [role="button"], [role="tab"], [role="menuitem"], [role="treeitem"]`) and navigation `keydown` (`Enter`, `Space`, `Arrow*`, `Escape`, `Alt+ArrowLeft`, `Meta+[`).
  - Observe `document.body` with `{ childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'style', 'class', 'aria-hidden', 'aria-selected', 'data-phase', 'data-plugin-detail', 'data-conversation-session', 'data-global-panel'] }`, auto-disconnect after `700ms`.
  - Coalesce mutations to at most 1 rAF check; on signature change, disconnect immediately and run `playPageEnter` (scaling blur/distance/duration for `snappy`, skipping for `dial-only` or `!prefs.pageTransitions`).
  - Clean up observer, timeout, rAF, listeners, and active `pageAnimation` on teardown.
- In pointer light effect: cache `activeBounds` when `active` changes, invalidate on passive `scroll` (capture) and `resize`, skip when `prefs.preset === 'dial-only' || !prefs.pointerLight`, and clean up all listeners on teardown.

- [ ] **Step 4: Run tests to verify Task 4 passes**

Run: `npm test`
Expected: All Tasks 1–4 tests PASS.

- [ ] **Step 5: Commit Task 4**

```powershell
git add client.js test/client.test.mjs
git commit -m "perf: replace click rAF polling with intent-armed observer and cache pointer bounds"
```

---

### Task 5: Standalone Interactive Demo Page + v0.12.0 Metadata & Docs

**Files:**
- Create: `demo/index.html`
- Modify: `package.json`
- Modify: `locale/en.json`
- Modify: `locale/zh.json`
- Modify: `README.md`

**Interfaces:**
- Consumes: `../client.js` via `window.__ModuleLoader__.load({ id, factory })` + minimal Cordis `ctx.effect` runner inside `demo/index.html`.

- [ ] **Step 1: Create `demo/index.html`**

Build a self-contained, zero-dependency HTML/CSS/JS showcase mocking DSH's light/dark CSS tokens (`--dsw-alias-*`), native-style titlebar, sidebar (`_panelRow`, `_panelGlyph` with both SVG and CSS-mask third-party icon, `_newSession`, conversation tree, file tree), task disclosure list (`_header`/`_progress`/`_list`), composer card (`[data-composer-card]`), context menu (`[role="menu"]`), right-side collapsible sections (`[data-section-collapse]`), and switchable `_mainPanel` pages (Conversation / Plugins list / Plugin detail with Back button & tabs). Include a small demo-only toggle to mount/unmount the plugin live to visually verify teardown.

- [ ] **Step 2: Update `package.json`, `locale/en.json`, `locale/zh.json`, and `README.md` for `v0.12.0`**

- Bump `package.json` `"version"` to `"0.12.0"` and add `"LICENSE"` to `"files"` (keeping `test/`, `demo/`, `docs/` excluded).
- Update `locale/en.json` and `locale/zh.json` descriptions to cover radial View Transitions reveal, right-click preferences popover (`Cinematic / Snappy / Dial Only` + follow-system), adaptive placement, and auto EN/ZH localization.
- Update `README.md` (install asset version `0.12.0`, radial reveal, preferences popover, adaptive placement, `npm test`, and `demo/index.html` preview/recording instructions).

- [ ] **Step 3: Run full verification (`npm test` + `npm pack --dry-run`)**

Run: `npm test` and `npm pack --dry-run` (in `e:\kaiyuan project\dsh-ui-motion`)
Expected:
- `npm test`: all tests PASS, 0 failures.
- `npm pack --dry-run`: tarball contains ONLY `package.json`, `index.js`, `client.js`, `cordis.patch.yml`, `icon.svg`, `locale/en.json`, `locale/zh.json`, `README.md`, `LICENSE` (no `test/`, `demo/`, or `docs/`).

- [ ] **Step 4: Commit Task 5**

```powershell
git add demo/index.html package.json locale/en.json locale/zh.json README.md
git commit -m "docs: add interactive demo page and release metadata for v0.12.0"
```
