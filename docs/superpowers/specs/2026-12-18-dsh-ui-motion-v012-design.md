# dsh-ui-motion v0.12 Design Specification

## 1. Intent & Why

`dsh-ui-motion` v0.11.0 already delivers a zero-dependency, performance-fenced motion layer and a 21-pixel damped-spring day/night Pixel Dial for DeepSeek Harness (`0.3.0-rc.3`). However, four gaps hold it back from feeling like a flagship, ready-to-share plugin:

1. **No user control**: users who love the Pixel Dial cannot dial down or disable global motion (e.g., 600ms blurred page transitions), nor follow OS appearance automatically.
2. **Missed signature visual hook**: theme flipping already avoids layout/transition storms, making it ideal for a compositor-driven **radial View Transition** expanding from the Pixel Dial center.
3. **Real codebase cracks**: hardcoded Windows `right: 148px` placement, hardcoded Chinese button/ARIA strings despite English README/locale, a global `click` listener polling up to 45 rAF frames on every click while missing keyboard navigation, a `right/center` menu transform-origin typo (`left top`), duplicate hover CSS, and zero automated tests.
4. **No standalone showcase**: there is no way to test or record high-FPS README demos outside a live DSH window.

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Keep `dsh-ui-motion` a **zero-runtime-dependency, zero-build, single-file client module** (`client.js`) loaded via `window.__ModuleLoader__.load`.
- Add **View Transitions API radial theme reveal** centered on the Pixel Dial, with graceful fallback to the existing two-frame transition fence.
- Add a **lightweight preferences popover** triggered by right-clicking (or `Alt+Click` / `ContextMenu` / `Shift+F10` on) the Pixel Dial, offering motion presets, individual feature toggles, and follow-system appearance.
- Fix all identified runtime, CSS, i18n, and cross-platform placement issues.
- Add a **zero-dependency Node test suite** (`npm test` -> `node --test test/*.test.mjs`) verifying physics, pixel pairing, preferences, View Transitions fallback, i18n, placement, page transitions, and complete Cordis teardown.
- Add a **standalone interactive demo page** (`demo/index.html`) that loads `../client.js` directly for visual testing and README GIF/video recording, excluded from the DSH release tarball.

### Non-Goals
- Do not introduce a build step (no bundler, TypeScript compiler, or CSS preprocessor) or npm runtime dependencies.
- Do not split `client.js` into multi-file ES imports that could break DSH's `window.__ModuleLoader__` single-module loader.
- Do not extract Pixel Dial into a separate npm Web Component package in this pass.
- Do not change DSH's host-side `index.js` or `cordis.patch.yml` contract.

### Anti-Goals (Failure Conditions)
- **Theme-switch stutter**: View Transitions must never reintroduce the 100ms+ mass-transition storm that v0.11.0 fixed.
- **Stuck UI or leaked state**: rapid toggles, Escape/outside clicks, or disabling the plugin via Cordis `ctx.effect` must never leave orphaned `::view-transition` styles, stuck `data-dsh-ui-motion-theme-switching` attributes, open popovers, active rAF loops, or unremoved listeners.
- **Broken DSH native chrome**: popover or Pixel Dial must never block window dragging outside its own bounds (`-webkit-app-region: no-drag` strictly on interactive controls) or obscure native window controls on macOS / WCO layouts.

## 3. Approaches Considered

### Approach A (Selected): Full UX & Quality Upgrade in Single-File `client.js` + Tests + Demo
- Add View Transitions radial reveal, right-click preferences popover, adaptive placement, auto i18n, `MutationObserver`-based page transitions, bug fixes, zero-dep smoke tests, and `demo/index.html`.
- **Trade-off**: `client.js` stays one self-contained file (~2,200–2,400 lines) with clear internal section boundaries, keeping DSH packaging trivial and zero-build while delivering both visual wow-factor and engineering rigor.

### Approach B (Rejected): Bugfix & Tests Only
- Fix the 4 codebase issues and add tests without new UX features.
- **Why rejected**: misses the user's primary goal of elevating the project from "neat tweak" to a standout open-source showcase.

### Approach C (Rejected): Standalone `<pixel-theme-dial>` Web Component Extraction
- Split Pixel Dial into a separate npm package + playground first.
- **Why rejected**: splits focus away from improving `dsh-ui-motion` itself; can be done later once the upgraded Pixel Dial + radial reveal is proven.

## 4. Detailed Design

### 4.1 Preferences Model & Persistence
- Stored as JSON under `localStorage` key `dsh-ui-motion.prefs` (all storage access wrapped in `try/catch` for locked-down hosts):
  ```json
  {
    "preset": "cinematic",
    "pointerLight": true,
    "pageTransitions": true,
    "radialReveal": true,
    "followSystem": false
  }
  ```
- Existing `localStorage` key `dsh-ui-motion.theme` (`"light"` | `"dark"`) is preserved for backward compatibility when `followSystem` is `false`.
- Validation: unknown/corrupt fields fall back individually to defaults; `preset` is clamped to `'cinematic' | 'snappy' | 'dial-only'`.
- **DOM state hooks on `<html>`** (cleaned up on plugin dispose):
  - `data-dsh-ui-motion-preset="cinematic" | "snappy" | "dial-only"`
  - `data-dsh-ui-motion-pointer-light="off"` (present only when disabled)
  - `data-dsh-ui-motion-page-transitions="off"` (present only when disabled)
- **Preset behavior** (CSS-driven via `:root` / `html[data-dsh-ui-motion-preset=...]`):
  - `cinematic` (default): exact v0.11.0 timing tokens (`90/160/180/240/320/460/520/600ms`) and curves.
  - `snappy`: ~0.55× timing tokens (`60/100/120/150/190/260/300/330ms`), reduced page transition blur (`4px` instead of `10px`), tighter travel (`14px` instead of `22px`).
  - `dial-only`: disables all global motion CSS rules (by gating global motion CSS under `html:not([data-dsh-ui-motion-preset="dial-only"])`) and short-circuits task disclosure, pointer light, and page transition JS controllers. Pixel Dial (and its radial reveal if enabled) remains active.

### 4.2 View Transitions API Radial Theme Reveal
- **When it runs**: ONLY when all of the following hold:
  1. Triggered by an explicit Pixel Dial click — NOT on initial mount, toggling `Follow system` ON, external DSH `MutationObserver` sync, or OS `prefers-color-scheme` auto-change (settled call: Pixel Dial click is the sole radial-reveal trigger; popover contains no duplicate Light/Dark button).
  2. `prefs.radialReveal === true`.
  3. `typeof document.startViewTransition === 'function'`.
  4. `!reducedMotion.matches && !document.hidden`.
- **Execution sequence**:
  1. If a previous `activeViewTransition` is still running, call `activeViewTransition.skipTransition?.()` before starting the new one.
  2. Compute origin `(cx, cy)` from `button.getBoundingClientRect()` center (clamped inside viewport; fallback to viewport top-right if rect is zero-sized) and `endRadius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy))`.
  3. Apply the existing `data-dsh-ui-motion-theme-switching` fence before calling `document.startViewTransition(() => { ... })` so the DOM flip inside the callback still prevents mass CSS transition storms across hundreds of controls.
  4. Inside the `startViewTransition` callback, toggle `body[data-ds-dark-theme]` and update dial state.
  5. Add `html[data-dsh-ui-motion-radial]` while the view transition is active; CSS sets:
     ```css
     html[data-dsh-ui-motion-radial]::view-transition-old(root),
     html[data-dsh-ui-motion-radial]::view-transition-new(root) {
       animation: none;
       mix-blend-mode: normal;
     }
     html[data-dsh-ui-motion-radial]::view-transition-old(root) { z-index: 1; }
     html[data-dsh-ui-motion-radial]::view-transition-new(root) { z-index: 2; }
     ```
     *Note*: Because `::view-transition-new(root)` always animates the incoming theme over `::view-transition-old(root)`, the expanding circle consistently reveals the newly selected theme outward from the Pixel Dial center in both Light→Dark and Dark→Light directions.
  6. Await `transition.ready`, then run `document.documentElement.animate({ clipPath: ['circle(0px at cx cy)', 'circle(endRadius at cx cy)'] }, { duration: prefs.preset === 'snappy' ? 320 : 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' })`.
  7. In `transition.finished.finally(...)` (and in `catch` if `startViewTransition` or `ready` rejects): remove `data-dsh-ui-motion-radial`, clear `activeViewTransition` if still current, and release `data-dsh-ui-motion-theme-switching` on the next animation frame (via the existing ticket guard).
  8. On `reducedMotion` change, `visibilitychange` (hidden), `pagehide`, or plugin teardown: immediately `skipTransition?.()`, cancel any active reveal animation, and remove both `data-dsh-ui-motion-radial` and `data-dsh-ui-motion-theme-switching`.
- **Fallback**: if `startViewTransition` is missing or throws synchronously, fall back directly to the existing v0.11.0 instant flip + two-frame transition fence.

### 4.3 Right-Click Preferences Popover
- **Open triggers** on the Pixel Dial button:
  - `contextmenu` event (`event.preventDefault()`).
  - `click` with `event.altKey === true` (does not toggle theme; opens popover instead).
  - `keydown` with `event.key === 'ContextMenu'` or `(event.shiftKey && event.key === 'F10')`.
- **Close triggers**:
  - Clicking outside the popover (pointerdown/click outside both popover and dial).
  - Pressing `Escape` (returns focus to the Pixel Dial button).
  - Window `blur` or plugin teardown.
- **Layout & Contents** (compact ~232px wide floating panel anchored below and right-aligned to the Pixel Dial, `-webkit-app-region: no-drag`, `role="dialog"`):
  - Header title (`UI Motion` / `界面动效`)
  - **Preset segmented radio group** (`role="radiogroup"`): `Cinematic` / `Snappy` / `Dial Only` (`电影感` / `利落` / `仅拨钮`)
  - **Feature switches** (`role="switch"`):
    - `Pointer light` / `光标聚光` (disabled visually & functionally when preset is `dial-only`)
    - `Page transitions` / `页面转场` (disabled when preset is `dial-only`)
    - `Radial theme reveal` / `径向换肤`
  - **Appearance row** (`role="switch"`):
    - `Follow system` / `跟随系统外观`
    - When toggled ON: reads `window.matchMedia('(prefers-color-scheme: dark)').matches`, applies that theme (without radial sweep, using the clean 2-frame fence), and listens for OS `change` events.
    - When the user clicks the Pixel Dial directly while `followSystem` is ON: switches theme as clicked and automatically sets `followSystem = false` (updating the popover if open and persisting).
    - **External DSH theme mutations while `followSystem` is ON** *(builder/design call)*: if DSH itself mutates `body[data-ds-dark-theme]` externally (e.g. startup hydration or OS-sync race), sync the dial visually to `actual` without disabling `followSystem` or overwriting `dsh-ui-motion.theme`, so startup hydration never silently breaks `Follow system`. When `followSystem` is OFF, preserve v0.11.0 behavior (sync dial and persist `dsh-ui-motion.theme`).

### 4.4 Adaptive Titlebar Placement
- Replace hardcoded `right: 148px` with a runtime helper `computeDialRight()` that sets `--dsh-ui-motion-dial-right` on the Pixel Dial button (and mirrors it for popover anchoring):
  1. If `navigator.windowControlsOverlay?.visible` and `typeof navigator.windowControlsOverlay.getTitlebarAreaRect === 'function'`:
     - Read `rect = navigator.windowControlsOverlay.getTitlebarAreaRect()`.
     - If `rect.width > 0`:
       - Compute `rightInset = Math.max(0, window.innerWidth - (rect.x + rect.width))`.
       - If `rightInset >= 40` (controls on right, e.g., Windows/Linux): use `Math.round(rightInset + 12)px`.
       - Else (controls on left, e.g., macOS): use `16px`.
  2. Else fallback by platform detection (`navigator.userAgentData?.platform` or `navigator.platform` / `navigator.userAgent`):
     - macOS (`/mac/i`): `16px` (traffic lights are on top-left).
     - Windows / Linux / other: `148px` (preserves verified Windows 1.252× geometry).
- Re-evaluate on `window.resize` (rAF-throttled) and `navigator.windowControlsOverlay.addEventListener('geometrychange', ...)` if available; clean up both on teardown.

### 4.5 Auto Localization (EN / ZH)
- Detect language via `const isZh = /^zh\b/i.test(document.documentElement.lang || navigator.language || '')`.
- Small inline dictionary `STRINGS = { zh: { ... }, en: { ... } }` covering:
  - Pixel Dial `aria-label`, `title` (light/dark), hover tip (`滑入黑夜`/`滑回白昼` vs `Switch to dark`/`Switch to light`, plus a subtle hint or clean localized copy).
  - All popover headings, preset labels, and toggle labels.
- No external fetch or runtime dependency.

### 4.6 Runtime & CSS Fixes
1. **Replace 45-rAF click polling in Page Transitions with an intent-armed `MutationObserver`** *(design call)*:
   - Remove the unconditional 45-frame rAF polling loop on every `window` `click`.
   - Keep the observer **disconnected while idle** (zero overhead during streaming responses, typing, or hovering).
   - Arm a short-lived `MutationObserver` only when a navigation-capable user intent occurs:
     - `click` (ignoring clicks inside `<input>`, `<textarea>`, `[contenteditable="true"]` unless inside a button/link/tab/menuitem/treeitem, and ignoring clicks on the Pixel Dial / preferences popover), OR
     - navigation `keydown` (`Enter`, `Space`, `ArrowUp/Down/Left/Right`, `Escape`, `Alt+ArrowLeft`, `Meta+[`) when not typing in a text input (except `Escape` / `Alt+ArrowLeft` / `Meta+[`).
   - On intent: capture `before = snapshot()` and `goingBack` metadata, disconnect any prior armed observer/timer, and observe `document.body` (survives React remounting `[class*="_mainPanel"]` across Global ↔ Session scopes) with `{ childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'style', 'class', 'aria-hidden', 'aria-selected', 'data-phase', 'data-plugin-detail', 'data-conversation-session', 'data-global-panel'] }` (covers both DOM mount/unmount and cached hidden-page visibility toggles).
   - Auto-disconnect after `700ms` (using a single `setTimeout`, cleared on teardown or next intent).
   - On mutation callback, coalesce checks to at most **one** scheduled `requestAnimationFrame`: compute `after = snapshot()`; if `after !== null && after.signature !== before.signature`, disconnect immediately and run `playPageEnter(after, before, intent)`.
   - Respect `prefs.preset === 'dial-only'` and `!prefs.pageTransitions`, and scale duration/blur/distance for `snappy`.
2. **Optimize Pointer Light rect reads**:
   - Cache `activeBounds = active.getBoundingClientRect()` when `active` target changes, invalidating the cache on `scroll` (capture, passive) and `resize` (passive) rather than forcing a layout read on every rAF frame while moving inside the same button.
   - Short-circuit when `prefs.preset === 'dial-only'` or `!prefs.pointerLight`.
3. **CSS bug & hygiene fixes**:
   - Fix `[role="menu"][data-anchor-side="right"][data-anchor-align="center"]` to `--dsh-ui-motion-menu-origin: left center;` (was `left top`).
   - Remove duplicate `li[data-files-entry] > div:first-child:has(> button[aria-current]):hover` block outside `@media (hover: hover) and (pointer: fine)`.
   - Remove unused `--dsh-ui-motion-dial-position: 0;`.
   - Update CSS header comment from `0.6` to `0.12`.

### 4.7 Automated Smoke Tests (`test/client.test.mjs`)
- Added to `package.json`: `"scripts": { "test": "node --test test/*.test.mjs" }`.
- Excluded from npm/DSH tarball (`package.json` `"files"` stays restricted to runtime files + `README.md` + `LICENSE`).
- Uses a minimal, self-contained in-memory DOM shim (no `jsdom` or npm install) that implements the exact browser APIs `client.js` uses (`document`, `window`, `localStorage`, `matchMedia`, `MutationObserver`, `requestAnimationFrame`, `Element.animate`, optional `document.startViewTransition`, optional `navigator.windowControlsOverlay`).
- Covers:
  1. Mount & 21-pixel moon↔sun pairing integrity.
  2. Damped-spring settling (animated and `prefers-reduced-motion` immediate settle).
  3. Theme toggle, persistence, View Transitions radial reveal happy path + fallback when missing or throwing + rapid double-toggle cancellation.
  4. Preferences popover open/close (contextmenu, `Alt+Click`, `Escape`, outside click), preset switching (`cinematic` / `snappy` / `dial-only`), feature toggles, and `followSystem` sync + manual override.
  5. Auto EN/ZH localization.
  6. Adaptive titlebar placement (Windows fallback `148px`, macOS `16px`, WCO right-side & left-side rects).
  7. Page transition observer triggering on click and keyboard navigation without idle 45-frame polling.
  8. Complete Cordis `ctx.effect` teardown (DOM, `<html>`/`<body>` attributes, original theme restoration, listeners, rAF handles).

### 4.8 Interactive Demo / Recording Page (`demo/index.html`)
- Standalone HTML page (no server or build required; opens via `file://` or any static server) that mocks DSH's semantic DOM hooks and class suffixes (`body[data-ds-dark-theme]`, `_panelRow`, `_panelGlyph` with both SVG and CSS-mask third-party icon, `_newSession`, `[data-conversation-tabs]`, `_header`/`_progress`/`_list` task disclosure, `[data-composer-card]`, `[role="menu"]`, `[data-section-collapse]`, `_mainPanel` with switchable Global / Plugin Detail / Conversation views).
- Loads `../client.js` directly through a minimal `window.__ModuleLoader__` shim and `ctx.effect` runner, plus a tiny demo-only toolbar button to simulate enabling/disabling the plugin.
- Excluded from DSH release tarball.

### 4.9 Documentation & Metadata Updates
- Bump `package.json` version to `0.12.0` (and add `LICENSE` to `files` if missing — currently `package.json` `files` omits `LICENSE`, good cleanup).
- Update `locale/en.json`, `locale/zh.json`, and `README.md` to document v0.12 features (View Transitions radial reveal, right-click preferences popover, adaptive placement, EN/ZH auto-localization, `npm test`, and `demo/index.html`).

## 5. Decisions Left to the Builder
- Exact internal organization and helper decomposition within single-file `client.js`.
- Exact visual styling micro-values (spacing, border opacity, shadow alpha) of the preferences popover so it matches DSH's light/dark native menu surfaces.
- Exact mock content in `demo/index.html` and helper structure inside `test/client.test.mjs`.
