# dsh-ui-motion v0.14 — Immersive Light Sense (沉浸光感) Additive Motion Theme

## 1. Intent & Why

`dsh-ui-motion` v0.13.0 provides a zero-dependency, quiet-at-rest Luminous Physics motion layer for DeepSeek Harness (`0.3.x`), including a 6-button radial pointer spotlight, magnetic pull, AI streaming conic border on `[data-composer-card]`, top ambient aurora, single-layer click ripple, Web Audio micro-sounds, and a Pixel Dial with a right-click preferences popover.

Inspired by HarmonyOS's **Immersive Light Sense (沉浸光感)** spatial UI language, the user wants to add an **upgraded optical interaction system** as an **additive motion theme** inside `dsh-ui-motion` — so **none of v0.13's original features are removed or overwritten**:

1. **Additive dual-theme architecture**: users can switch freely in the Pixel Dial right-click popover between **Classic (`原版`)** — preserving 100% of v0.13's original spotlight, ripple, and interaction behavior — and **Immersive Light (`沉浸光感`)** — enabling the HarmonyOS-inspired physical light model.
2. **Dual-layer optical cursor light**: soft diffuse surface glow paired with crisp 1px specular border refraction (white specular core + accent chromatic dispersion) that follows the pointer.
3. **Spatial proximity light field**: moving the pointer near adjacent controls in a group illuminates their facing borders continuously, evoking a real spatial point-light source.
4. **Physical press light diffusion & rim flare**: pressing a control emits a dual-layer luminous burst (crisp specular core + wide diffuse halo) and briefly flares its refractive border from the contact point.
5. **3-level optical intensity (`Subtle / Balanced / Vivid` · `弱 / 均衡 / 强`)**: displayed beneath the theme selector whenever `Immersive Light` is active, and automatically collapsed when `Classic` is selected.

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Keep `dsh-ui-motion` a **zero-runtime-dependency, zero-build, single-file client module** (`client.js`) loaded via `window.__ModuleLoader__.load`.
- Preserve **100% of v0.13 behavior** under `motionTheme: 'classic'` with zero visual or behavioral regressions.
- Add **`motionTheme: 'immersive'`** (default on install/upgrade, with 1-click switch back to `'classic'`) delivering:
  - Dual-layer cursor light (surface diffuse + 1px masked specular rim refraction, calibrated separately for light and dark themes).
  - Expanded optical coverage across sidebar panel/session/file rows, conversation tabs, composer card & action buttons, code blocks (`pre`), menu items (`[role="menuitem"]`), and the preferences popover (`.dsh-ui-motion-popover`).
  - Bounded spatial proximity rim illumination across adjacent sibling controls within the same interactive group, computed inside the single existing rAF-throttled `pointermove` pass with `WeakMap` rect caching.
  - Dual-layer press luminous diffusion + 240ms specular rim flare on optical targets.
  - Collapsible 3-level intensity selector (**Subtle / Balanced / Vivid** · **弱 / 均衡 / 强**) in the Pixel Dial right-click popover, persisted in `dsh-ui-motion.prefs`, localized in EN/ZH via DSH `ctx.locale` + fallback.
- Update `test/client.test.mjs`, `demo/index.html`, `locale/en.json`, `locale/zh.json`, `README.md`, `README.zh-CN.md`, and bump `package.json` to `0.14.0`.

### Non-Goals
- Do not delete or replace any v0.13 feature; `Classic` must retain exact v0.13 visual and runtime behavior.
- Do not turn DSH's resting panels, sidebar, or reading areas into permanent frosted glassmorphism.
- Do not animate `opacity` or `filter` on `[role="menu"]` itself (DSH owns the native frosted menu surface and its `backdrop-filter`).
- Do not introduce any build step, bundler, runtime dependency, background polling timer, or full-DOM pointermove scan.
- Do not modify `index.js` or `cordis.patch.yml`.

### Anti-Goals (Failure Conditions)
- **Resting visual noise**: when the pointer is away from controls, optical overlays must stay invisible (`opacity: 0`).
- **Classic mode leakage**: when `motionTheme === 'classic'`, no immersive rim overlays, proximity attributes (`data-dsh-ui-motion-prox`), press rim flash (`data-dsh-ui-motion-press-flash`), or dual-layer ripple cores may appear.
- **Pseudo-element collisions**: optical layers must never overwrite `[data-composer-card]::after` (AI streaming/focus conic border), `[data-conversation-tabs] [role="tab"]::after` (active tab underline), or task disclosure `::before`/`::after`.
- **Layout thrashing**: proximity checks must never scan the whole document or call `getBoundingClientRect()` on every pointermove frame without caching.
- **Leaked state on teardown or `prefers-reduced-motion`**: disabling via Cordis `ctx.effect` must remove `data-dsh-ui-motion-theme`, `data-dsh-ui-motion-light`, `data-dsh-ui-motion-prox`, `data-dsh-ui-motion-press-flash`, inline `--dsh-ui-motion-pointer-x/y` / `--dsh-ui-motion-prox-strength`, active timers, and all listeners. Enabling `prefers-reduced-motion: reduce` must immediately clear transient runtime optical state (`data-dsh-ui-motion-prox`, `data-dsh-ui-motion-press-flash`, active ripples/timers) and suppress all optical CSS via `@media (prefers-reduced-motion: no-preference)`, while keeping listeners and `html` preference attributes intact (matching v0.13) so disabling reduced motion recovers cleanly without plugin reload *(settled engineering call)*.

## 3. Approaches Considered

### Approach A (Selected + Additive Dual-Theme): Classic + Immersive Light Theme with Dual-Layer Optics, Proximity Field & 3-Level Intensity
- Keep v0.13 as `motionTheme: 'classic'` and add `motionTheme: 'immersive'` (default, with `lightLevel: 'weak' | 'balanced' | 'strong'`, default `'balanced'`).
- Right-click popover uses **Layout 1 (Theme + Collapsible Intensity)**:
  1. `Motion theme` / `动效主题`: `Classic` (`原版`) | `Immersive Light` (`沉浸光感`)
  2. `Light intensity` / `光感强度` (shown only when `Immersive Light` is active, collapsed/hidden when `Classic` is active): `Subtle` (`弱`) | `Balanced` (`均衡`) | `Vivid` (`强`)
  3. Existing switches: `Tactile sound` (`轻触音效`) and `Follow system` (`跟随系统外观`).
- **Trade-off**: completely additive (zero v0.13 features removed), gives clear semantic separation between motion theme and optical intensity, and scales cleanly if more themes are added later; adds two compact radiogroup rows (one collapsible) to the popover and bounded sibling rect caching in `pointermove` when in `immersive` mode.

### Approach B (Rejected): Always-On Optical Upgrade Without Classic Fallback or Intensity Control
- Replace v0.13 spotlight/ripple directly with a fixed-intensity dual-layer optical system and no popover changes.
- **Why rejected**: removes the original v0.13 look/feel and omits both spatial proximity light and HarmonyOS-style 3-level intensity tuning.

### Approach C (Rejected): Single 4-Segment Row (`Classic / Subtle / Balanced / Vivid`) or Permanent Glass Surfaces
- Mix theme selection and intensity into one 4-button row, or convert DSH's resting chrome into persistent translucent glass.
- **Why rejected**: conflates theme identity with intensity level; persistent glass alters DSH's quiet resting aesthetic and increases theme-token maintenance risk.

## 4. Detailed Design

### 4.1 Preferences Model, DOM Hooks & CSS Intensity Tokens
- Stored under existing `localStorage` key `dsh-ui-motion.prefs`:
  ```js
  const DEFAULT_PREFS = Object.freeze({
    motionTheme: 'immersive', // 'classic' | 'immersive'
    lightLevel: 'balanced',   // 'weak' | 'balanced' | 'strong'
    tactileSound: false,
    followSystem: false,
  });
  ```
- `sanitizePrefs(raw)`:
  - `motionTheme`: accepts `'classic'` or `'immersive'`, defaults to `'immersive'`.
  - `lightLevel`: accepts `'weak'`, `'balanced'`, or `'strong'`, defaults to `'balanced'`.
  - `tactileSound` / `followSystem`: boolean validation unchanged (fully backward-compatible with v0.13 saved JSON).
- **DOM state attributes on `<html>`** (synced in `ui-motion: preferences` effect on mount and every `prefsStore` update; removed unconditionally on teardown):
  - `html.setAttribute('data-dsh-ui-motion-theme', prefs.motionTheme)`
  - If `prefs.motionTheme === 'immersive'`: `html.setAttribute('data-dsh-ui-motion-light', prefs.lightLevel)`
  - Else (`'classic'`): `html.removeAttribute('data-dsh-ui-motion-light')`
- **CSS token scale** (scoped under `@media (prefers-reduced-motion: no-preference)` and `html[data-dsh-ui-motion-theme="immersive"]`; all opacity tokens strictly stay in `[0, 1]` so `strong` is genuinely brighter than `balanced` without CSS opacity clamping *(settled engineering call)*):
  | Token | `weak` (`弱` / `Subtle`) | `balanced` (`均衡` / `Balanced`) | `strong` (`强` / `Vivid`) |
  |---|---|---|---|
  | `--dsh-ui-motion-light-radius` | `112px` | `152px` | `204px` |
  | `--dsh-ui-motion-rim-radius` | `86px` | `120px` | `164px` |
  | `--dsh-ui-motion-surface-opacity` | `0.42` | `0.74` | `1` |
  | `--dsh-ui-motion-rim-opacity` | `0.46` | `0.78` | `1` |
  | `--dsh-ui-motion-prox-opacity` | `0` | `0.58` | `0.9` |
- **Light vs. Dark optical palette** (defined on `html[data-dsh-ui-motion-theme="immersive"] body` and `body[data-ds-dark-theme]`, with `strong` additionally boosting `--dsh-ui-motion-specular-mid` saturation and adding a crisp subtle outer specular glow on `:hover`):
  - Light mode: crisp pearlescent core (`rgba(255, 255, 255, 0.9)`) blending into saturated accent refraction (`color-mix(in srgb, var(--dsh-ui-motion-accent) 68%, transparent)`) and soft surface tint (`color-mix(in srgb, var(--dsh-ui-motion-accent) 20%, transparent)`), maintaining high text/icon legibility on bright surfaces.
  - Dark mode: luminous white specular core (`rgba(255, 255, 255, 0.84)`) blending through bright accent dispersion (`color-mix(in srgb, var(--dsh-ui-motion-accent) 78%, #ffffff)`) into deep diffuse glow (`color-mix(in srgb, var(--dsh-ui-motion-accent) 28%, transparent)`).

### 4.2 Dual-Layer Cursor Light (Immersive Theme Only)
All rules below are scoped strictly under `html[data-dsh-ui-motion-theme="immersive"]` inside `@media (prefers-reduced-motion: no-preference)` so `classic` mode inherits zero optical overrides:

- **Full dual-layer targets** (`::before` = diffuse surface spotlight, `::after` = 1px masked specular rim refraction):
  - `button[class*="_panelRow"]`
  - `button[class*="_newSession"]`
  - `[data-composer-card] button[class*="_add"]`
  - `[data-composer-card] button[class*="_trigger"]`
  - `[data-composer-card] button[class*="_primary"]`
  - `button[aria-haspopup="menu"]:has(> [class*="_avatar"])`
  - `[role="treeitem"][data-row-key]`
  - `li[data-files-entry] > div:first-child:has(> button)`
  - `pre`
  - `.dsh-ui-motion-popover` (keeps `position: fixed; isolation: isolate;`, never overridden to `position: relative`)
- **Single-layer non-conflicting targets**:
  - `[data-composer-card]`: `::after` stays owned by the AI conic streaming/focus border (`z-index: 2` so streaming glow always sits cleanly above). `::before` renders the 1px masked cursor-tracked specular rim (`z-index: 1`, `mask-composite: exclude`) so nothing paints over the textarea.
  - `[data-conversation-tabs] [role="tab"]`: `::after` stays owned by the active tab underline. `::before` renders the cursor-tracked diffuse sheen + top-edge specular highlight.
  - `[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)`: `::before` renders a soft cursor-tracked diffuse gleam inside DSH's native frosted menu without modifying `[role="menu"]`.
- **1px Specular Rim implementation (zero extra DOM nodes)**:
  - `content: ""; position: absolute; inset: 0; padding: 1px; border-radius: inherit; pointer-events: none; z-index: 1;`
  - `-webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite: exclude;`
  - `background: radial-gradient(var(--dsh-ui-motion-rim-radius) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px), var(--dsh-ui-motion-specular-core) 0%, var(--dsh-ui-motion-specular-mid) 34%, transparent 72%);`
  - At rest: `opacity: 0`.
  - On `:hover` (within `@media (hover: hover) and (pointer: fine)`): `opacity: var(--dsh-ui-motion-rim-opacity, 0.78)`.
  - On `[data-dsh-ui-motion-prox="1"]:not(:hover)`: `opacity: calc(var(--dsh-ui-motion-prox-opacity, 0.58) * var(--dsh-ui-motion-prox-strength, 0))`.
- **No `overflow: hidden` added** to targets, preserving native focus outlines and `pre` horizontal scrollbars; `border-radius: inherit` cleanly shapes pseudo-elements.

### 4.3 Spatial Proximity Rim Light (Immersive Theme, Balanced & Strong)
Implemented inside the existing single passive `pointermove` / rAF-throttled `ui-motion: pointer light` effect:

- **Target selectors**:
  - `CLASSIC_LIGHT_TARGETS`: the original 6 hero button selectors + `.dsh-ui-motion-dial` (unchanged for `classic` mode).
  - `IMMERSIVE_LIGHT_TARGETS`: adds `[role="treeitem"][data-row-key]`, `li[data-files-entry] > div:first-child:has(> button)`, `[data-conversation-tabs] [role="tab"]`, `[data-composer-card]`, `pre`, `[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)`, `.dsh-ui-motion-popover`.
- **Proximity groups** (bounded to siblings within the same local group container; capped at **12 nearest DOM neighbors** around the active element):
  1. `[role="treeitem"][data-row-key]` — siblings in same `parentElement`
  2. `button[class*="_panelRow"]` — siblings in same `parentElement`
  3. `li[data-files-entry] > div:first-child:has(> button)` — sibling `li[data-files-entry]` rows in same `ul`
  4. `[data-composer-card] button[class*="_add" | "_trigger" | "_primary"]` — buttons inside same `[data-composer-card]`
  5. `[data-conversation-tabs] [role="tab"]` — tabs inside same `[data-conversation-tabs]`
- **Nested optical containers & gap continuity** *(settled engineering calls)*:
  - **Nested containers**: When `active` is a child control inside an optical container (`[data-composer-card]` or `.dsh-ui-motion-popover`), `paint()` also updates `--dsh-ui-motion-pointer-x/y` on that ancestor container (via `rectCache`) so the outer container's `:hover` border refraction tracks smoothly instead of freezing while the pointer moves over its child buttons.
  - **Gap continuity**: Proximity lookup is **container-aware**. When the pointer crosses the flex/layout gap between sibling items inside an active proximity container (e.g., the gap between `[role="tab"]` inside `[data-conversation-tabs]`, the gap between `button[class*="_panelRow"]` or `[role="treeitem"]` inside their shared parent, or over `[data-composer-card]` near its action buttons), `paint()` keeps evaluating the bounded 12 nearest candidates in that container so the spatial rim light transitions continuously without flickering off in every gap. Proximity clears immediately once the pointer leaves the container (or moves to an unrelated area outside any proximity container), leaves the viewport, or blurs.
- **Runtime pass inside `paint()`**:
  1. Update `--dsh-ui-motion-pointer-x/y` on `active` (unless `active` is `.dsh-ui-motion-dial`), on any optical ancestor container (`[data-composer-card]` / `.dsh-ui-motion-popover`), and magnetic pull (`--dsh-ui-motion-mag-x/y`) for magnetic targets.
  2. Check current prefs: if `motionTheme !== 'immersive'` or `lightLevel === 'weak'`, call `clearProximity()` and return (zero proximity overhead in `classic` or `weak`).
  3. Resolve the proximity group from `active` or from the pointer's enclosing proximity container (including mapping `[data-composer-card]` pointer moves to its child composer button group), collecting up to 12 nearest candidate items in that group (excluding `active` when `active` is itself one of those items).
  4. Read each candidate's `DOMRect` from `rectCache` (`WeakMap`, populated lazily on cache miss; replaced with a fresh `WeakMap` on `scroll` capture / `resize` passive).
  5. Let `proxRadius = lightLevel === 'strong' ? 168 : 124`. For each candidate with `rect.width > 0 && rect.height > 0`:
     - Shortest edge distance `dx = Math.max(rect.left - pointerX, 0, pointerX - rect.right)`, `dy = Math.max(rect.top - pointerY, 0, pointerY - rect.bottom)`, `dist = Math.hypot(dx, dy)`.
     - If `dist <= proxRadius`: set `--dsh-ui-motion-pointer-x`, `--dsh-ui-motion-pointer-y`, `--dsh-ui-motion-prox-strength` (`(1 - dist / proxRadius).toFixed(3)`), `data-dsh-ui-motion-prox="1"`, and track in `proxLit`.
  6. Remove `data-dsh-ui-motion-prox`, `--dsh-ui-motion-prox-strength`, and stale `--dsh-ui-motion-pointer-x/y` from any previously lit node no longer in range (excluding `active` and its optical ancestor container).
- **Immediate cleanup triggers**:
  - `pointerleave` on `document.documentElement` (or pointer moves off any optical target), `pointercancel`, window `blur`.
  - `prefsStore` subscription whenever `motionTheme` switches to `'classic'` or `lightLevel` switches to `'weak'`.
  - `reducedMotion` change to `true`.
  - Plugin teardown (`ctx.effect` disposer): clears all `proxLit`, `touched`, `magTouched`, attributes, inline variables, and listeners.

### 4.4 Press Luminous Diffusion & Specular Rim Flare
In `ui-motion: chrome polish`:
- **Classic mode (`motionTheme === 'classic'`)**:
  - Preserves exact v0.13 behavior: spawns single-layer `44px` `.dsh-ui-motion-ripple` animated for `280ms` (`scale(0.18) -> scale(1.15)`, `opacity: 0.55 -> 0`), with no rim flare attribute.
- **Immersive mode (`motionTheme === 'immersive'`)**:
  - `.dsh-ui-motion-ripple` upgrades via `html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-ripple` to a **dual-layer optical light burst** (single `<span>`, zero extra DOM nodes):
    - Outer element (`64px × 64px`): wider soft chromatic optical diffusion halo.
    - `::after` (`28px × 28px`, centered): bright white-to-accent specular point-source core that flares sharply on contact.
    - WAAPI animation duration `Math.round(360 / timeScale())`, peak opacity scaled by `lightLevel` (`weak: 0.45`, `balanced: 0.72`, `strong: 0.94`).
  - **Press Rim Flare**: on `pointerdown`, if the pressed control matches a **direct interactive optical rim target** (`button[class*="_panelRow"]`, `button[class*="_newSession"]`, `[data-composer-card] button[class*="_add" | "_trigger" | "_primary"]`, `button[aria-haspopup="menu"]:has(> [class*="_avatar"])`, `[role="treeitem"][data-row-key]`, `li[data-files-entry] > div:first-child:has(> button)`, `[data-conversation-tabs] [role="tab"]`, `[role="menuitem"]`) — explicitly **excluding** container surfaces (`pre`, `.dsh-ui-motion-popover`, `[data-composer-card]`) so Copy buttons don't double-flash `pre` and popover switches don't flash the whole popover frame *(settled engineering call)*:
    - Stamps `--dsh-ui-motion-pointer-x/y` from `(event.clientX, event.clientY)` relative to that element's rect so the rim pulse radiates from the exact press point.
    - Sets `data-dsh-ui-motion-press-flash="1"` for `Math.round(240 / timeScale())` ms (tracked in a `Map` of timers, reset on re-press, cleared unconditionally on `prefsStore` switch to `'classic'`, `reducedMotion`, or teardown).
    - CSS boosts the target's specular rim brightness and subtle outer halo while `[data-dsh-ui-motion-press-flash="1"]` is active.

### 4.5 Preferences Popover (Layout 1: Theme + Collapsible Light Level) & Localization
- Popover width: `244px`, anchored cleanly beneath Pixel Dial (`--dsh-ui-motion-dial-right`).
- Structure:
  1. Title: `界面动效` / `UI Motion`
  2. **Theme section**:
     - Label: `动效主题` / `Motion theme`
     - `div.dsh-ui-motion-popover__segmented[role="radiogroup"]` with two buttons (`role="radio"`, `data-motion-theme="classic|immersive"`):
       - `原版` / `Classic`
       - `沉浸光感` / `Immersive Light`
  3. **Intensity section** (`.dsh-ui-motion-popover__section[data-light-section]`, `hidden` when `motionTheme === 'classic'`):
     - Label: `光感强度` / `Light intensity`
     - `div.dsh-ui-motion-popover__segmented[role="radiogroup"]` with three buttons (`role="radio"`, `data-light-level="weak|balanced|strong"`):
       - `弱` / `Subtle`
       - `均衡` / `Balanced`
       - `强` / `Vivid`
  4. Hairline divider (`.dsh-ui-motion-popover__divider`)
  5. Existing two switches (`role="switch"`):
     - `轻触音效` / `Tactile sound` (`data-pref="tactileSound"`)
     - `跟随系统外观` / `Follow system` (`data-pref="followSystem"`)
- **Keyboard & interaction**:
  - Clicking a theme or light-level radio updates `prefsStore`, syncs `aria-checked`, toggles `[data-light-section]` visibility (`hidden`), and plays `sound.playTick()`.
  - Inside either `role="radiogroup"`, `ArrowRight`/`ArrowDown` and `ArrowLeft`/`ArrowUp` cycle selection with wrap-around, move focus to the newly checked radio, and play `sound.playTick()`.
  - Focus on popover open lands on the active theme radio (`[role="radio"][aria-checked="true"]`) or first interactive control.
  - `Escape`, outside `pointerdown`, and window `blur` close behavior remains unchanged.
- **Localization strings** added to `STRINGS.zh` and `STRINGS.en` (registered with DSH `ctx.locale` under `'dsh-ui-motion'`):
  - `themeLabel`: `'动效主题'` / `'Motion theme'`
  - `themeClassic`: `'原版'` / `'Classic'`
  - `themeImmersive`: `'沉浸光感'` / `'Immersive Light'`
  - `lightLevelLabel`: `'光感强度'` / `'Light intensity'`
  - `lightWeak`: `'弱'` / `'Subtle'`
  - `lightBalanced`: `'均衡'` / `'Balanced'`
  - `lightStrong`: `'强'` / `'Vivid'`

### 4.6 Testing, Demo & Documentation Updates
- **`test/client.test.mjs`** (and `test/dom-shim.mjs` if any DOM helper like `hidden` attribute mirroring is needed):
  - Update the popover structure test to verify both `motionTheme` (`classic`/`immersive`) and collapsible `lightLevel` (`weak`/`balanced`/`strong`) radiogroups alongside `tactileSound` and `followSystem`, including click and Arrow-key navigation.
  - Add tests verifying:
    1. Prefs defaults (`motionTheme: 'immersive'`, `lightLevel: 'balanced'`), persistence, invalid-value sanitization, `html[data-dsh-ui-motion-theme]` / `html[data-dsh-ui-motion-light]` syncing (including removing `data-dsh-ui-motion-light` in `classic`), and full teardown cleanup.
    2. Dual-layer optical CSS rules (scoped under `html[data-dsh-ui-motion-theme="immersive"]`, `mask-composite: exclude`, no conflict with `[data-composer-card]::after` or `[role="tab"]::after`, no `[role="menu"]` opacity/filter).
    3. Proximity rim illumination (`data-dsh-ui-motion-prox="1"` & `--dsh-ui-motion-prox-strength` on nearby siblings in a group, bounded to at most 12 neighbors, cleared on leave/blur/switch-to-classic/switch-to-weak/teardown, and skipped in `classic` and `weak`).
    4. Press rim flare (`data-dsh-ui-motion-press-flash="1"`) and dual-layer vs. classic ripple durations/cleanup (active in `immersive`, skipped in `classic` and `reducedMotion`, cleaned on teardown).
    5. EN/ZH localization of all new popover labels via both `ctx.locale` and `html[lang]`.
- **`demo/index.html`**:
  - Update title/labels to `v0.14` and note the Classic vs. Immersive Light theme switcher in the Pixel Dial right-click popover so reviewers can test both themes and Subtle/Balanced/Vivid live.
- **Docs & metadata**:
  - Bump `package.json` version to `0.14.0`.
  - Update `locale/en.json`, `locale/zh.json`, `README.md`, and `README.zh-CN.md`.

## 5. Decisions Left to the Builder
- Exact CSS gradient stop percentages and alpha values within the specified light/dark optical palettes so both modes look crisp and refined in `demo/index.html`.
- Exact internal helper decomposition for sibling-group proximity lookup and rect cache invalidation inside `client.js`.
- Exact visual styling micro-values (padding, radius, gap, divider color) of the segmented radiogroups inside `.dsh-ui-motion-popover`.
