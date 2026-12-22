<div align="center">

# dsh-ui-motion

**Minimal motion. Maximum feel.**

A dependency-free motion system and built-in day/night Pixel Dial for [DeepSeek Harness](https://github.com/deepseek-ai).

[DSH 0.3.x](#compatibility) · [Zero runtime dependencies](#zero-dependency-architecture) · [No build step](#zero-dependency-architecture) · [No network, no telemetry](#privacy-and-lifecycle)

**English** | [简体中文](./README.zh-CN.md)

</div>

---

`dsh-ui-motion` is a local plugin that makes DeepSeek Harness feel alive without carrying a UI framework of its own. No external runtimes, build step, network requests, or analytics are involved.

It is quiet at rest and expressive in the moments that matter: a click, a switch, a disclosure, a copy, a page change.

## Preview

| Night Mode · Starlight Pixel Dial · Alive Border · Spring Telemetry | Daylight Mode · Morphing Tabs · Magnetic Glow · Disclosures |
| :---: | :---: |
| ![Dark mode showcase with Starlight Pixel Dial, frosted right-click popover, AI streaming conic Alive Border, and Spring Telemetry HUD](./docs/assets/preview-dark-en.png) | ![Light mode showcase with Pixel Dial, ambient top aurora, magnetic New session halo, glowing Diff tab underline, and expanded disclosures](./docs/assets/preview-light.png) |

> Captured directly from the standalone Chromium interactive showcase ([`demo/index.html`](./demo/index.html)) running the real `client.js` bundle.

## Highlights

- **Immersive Light Sense (HarmonyOS frosted-crystal optics)** — built in by default with three tunable intensity levels (**Subtle / Balanced / Vivid**) in the right-click popover. Modeled after authentic HarmonyOS spatial frosted glass: smoked/frosted translucent surfaces (`backdrop-filter: blur(24px)`), pure achromatic white Gaussian internal light scattering clipped cleanly inside controls, razor-sharp 1px–1.5px `#ffffff` total-internal-reflection bevel rims, hold-aware press-and-hold light blooms with smooth release decay, silver-white proximity bevel spill across adjacent controls, and a WCO-masked overhead skylight veil.
- **Starlight Pixel Dial + radial reveal** — always available in the native titlebar row. A tactile thumb slides on a damped spring while 21 square SVG pixels rearrange between a crescent moon and a sun along paired curved paths, 4 microscopic SVG stars awaken in the dark trough, and the Chromium View Transitions API expands the new theme outward from the dial center (with automatic fallback to a two-frame transition fence).
- **Shared-element morphing pills & subtle magnetic pull** — conversation tabs and sidebar session rows glide a single shared indicator with spring squash-and-stretch instead of fading separate blocks; hero actions (`New session`, `Send`, Pixel Dial) follow the pointer with a restrained 2.5–3px magnetic pull.
- **AI Alive Border & task celebration** — `[data-composer-card]` stays quiet at rest, plays a one-shot 1.4s crystal sweep on focus (zero idle main-thread paint), and lights up a whisper-thin 1.5px rotating `@property` conic specular border while the agent is streaming; opening a completed `N / N` task header fires a brief 6-ray radial starburst.
- **Optional zero-dependency tactile micro-sound** — off by default; enable **Tactile sound** in the right-click popover to synthesize subtle mechanical dial clicks, airy watch-crown hover sweep detents, layered press sounds, code-copy chimes, and completion harmonics via native Web Audio API with zero audio files.
- **Conversation, dialogs, chrome & ambient polish** — code-block specular hover & copy shimmer flash, spring `<details>` disclosures, sliding markdown link underlines, table/blockquote highlights, spring dialogs & toasts, slim floating scrollbars, luminous vertical resize handles, restrained click micro-ripples, and a whisper-quiet top-edge ambient aurora that breathes during AI streaming.
- **Right-click preferences popover** — right-click (or `Alt+Click` / `Shift+F10` / `ContextMenu` key on) the Pixel Dial to choose **Light intensity** (**Subtle / Balanced / Vivid**) and toggle **Tactile sound** or **Follow system** appearance.
- **Adaptive & localized** — titlebar placement adapts to `windowControlsOverlay`, macOS (`16px`), and Windows/Linux (`148px`); ARIA labels and the preferences popover follow the host language (`en` / `zh`).
- **Light is part of the interaction** — a subtle spotlight follows the pointer across navigation rows, New session, composer controls, and the account button. It exists only while hovered.
- **Spring-loaded task disclosure** — the task list opens with a true spring-height overshoot while each row de-blurs into place in a staggered cascade. Collapse fades rows away before folding shut. The header stays completely transparent: no painted card, plate, or overlay.
- **Official and third-party plugin icons** — sidebar entries installed from the plugin market inherit the same spring, glow, and press feedback. Both SVG glyphs and CSS-mask/image glyphs (such as Purge) are supported through their glyph wrapper.
- **Material-safe menus** — only the inner presentation viewport animates. DSH's translucent material, backdrop blur, and native surface animation stay intact, so right-click and secondary menus have a visible background from the first frame.
- **Native-feeling secondary surfaces** — right-side Environment/Subagents/Tasks sections spring open with real `height: auto` interpolation; nested file-tree folders cascade into focus.
- **Cinematic page changes** — global destinations, nested plugin details, tabs, and conversation switches use short, directional perspective transitions with blur, scale, and spring settle.
- **Accessible and respectful** — focus-visible rings, `role="switch"`, ARIA state, keyboard operation, and immediate settling under `prefers-reduced-motion: reduce`.

## Install

Requirements: a running **DeepSeek Harness 0.3.x** profile (built and tested on `0.3.0-rc.3`).

### From the release asset

Download [`dsh-ui-motion-0.14.2.tgz`](https://github.com/Litinex/dsh-ui-motion/releases/download/v0.14.2/dsh-ui-motion-0.14.2.tgz), then extract it — npm tarballs unpack into a `package/` folder containing `package.json`:

```powershell
mkdir "$HOME\dsh-ui-motion-0.14.2" -Force
tar -xzf "$HOME\Downloads\dsh-ui-motion-0.14.2.tgz" -C "$HOME\dsh-ui-motion-0.14.2"
```

Open **Plugins → Add plugin** and choose `$HOME\dsh-ui-motion-0.14.2\package`.

### From source

```bash
git clone https://github.com/Litinex/dsh-ui-motion.git
```

Then open **Plugins → Add plugin**, choose the cloned folder containing `package.json`, and enable **UI motion**.

Alternatively choose **Code → Download ZIP** on GitHub, extract it, and select the extracted folder in the same dialog.

After enabling, the Pixel Dial appears in the top-right titlebar row and the motion layer is active across the app. No restart or external service is required.

### Manual profile install

Copy the package folder into your DSH profile's `node_modules` and add its bundle patch as you would for any local DSH plugin. The package exposes `index.js`, `client.js`, `locale/*.json`, and `icon.svg`, and its patch inserts the `ui-motion` client entry.

## The Pixel Dial

The dial is a self-contained day/night control designed for the native caption row.

### Placement

- Fixed at the top-right, adapting automatically via `navigator.windowControlsOverlay` when exposed, `right: 16px` on macOS (where native traffic lights sit on the top-left), and `right: 148px` on Windows/Linux (matching the tested 1.252× Windows layout with no overlap against minimize).
- Uses `-webkit-app-region: no-drag`, so it remains clickable inside the titlebar drag region and never intercepts window dragging elsewhere.

### Recessed trough, raised thumb

| | Daylight | Night |
|---|---|---|
| Track | Frosted paper-grey recessed capsule, inner top shadow and soft lower highlight | Deep indigo recessed capsule with an accent rim, deeper inner shadow, and faint bottom reflection |
| Thumb | Raised matte-white key with a subtle vertical gradient, accent hairline, light drop shadow, and inner top highlight | Raised slate-blue key with accent border, deeper drop shadow, and inner highlight |
| Pixels | Charcoal sun | Cool near-white crescent with a hint of accent |
| Empty half | Clean frosted trough — **no moon preview** | Clean indigo trough — **no sun preview** |

Both ghost preview icons are intentionally absent. The only state icon is the pixel cloud inside the thumb.

### Sliding spring physics

The thumb is not driven by a fixed easing duration. A small exact damped-spring integrator runs once per animation frame:

- **Thumb spring**: frequency `18`, damping ratio `0.86`.
- Travel: `36.48px` inside the track.
- Measured daylight return: `0 → 0.242 → 0.442 → 0.731 → 1.00463 → 1.00043 → 1`. The thumb reaches `36.649px`, overshoots gently, then settles at `36.480px`.
- The frame step is capped so a throttled tab slows gracefully instead of teleporting.

### The pixel cloud

Inside the thumb, a `9×9` logical lattice generates **21 SVG `<rect>` blocks** (1.35-unit squares with a tiny corner radius).

- Dark mode forms a **crescent moon**; light mode forms a **sun**.
- Each pixel has its own origin, destination, arc offset, and a delay of up to about `108ms`.
- The pixel cloud runs on an independent slower spring: frequency `10`, damping ratio `0.92`.
- The thumb starts first; the pixels sweep into their new shape along curved trajectories and settle slightly later (~1.2s total).
- The animation is reversible: switching back sends every pixel along its own paired path to the opposite shape.

### Themes, radial reveal, preferences, and semantics

- **Dark** adds `body[data-ds-dark-theme]`. **Light** removes it. DSH's own body-level tokens drive the entire palette — background, labels, accent, menus, buttons, and inputs.
- **Radial View Transition**: clicking the Pixel Dial expands the new theme outward from the dial's center (`clip-path: circle(...)` on `::view-transition-new(root)`), while keeping the transition fence active during the DOM flip so no mass CSS transitions stall the frame. Rapid double-clicks cancel the in-flight transition cleanly; unsupported engines, reduced motion, or disabling the option fall back to the two-frame transition fence.
- **Preferences popover**: right-click (or `Alt+Click` / `Shift+F10` / `ContextMenu`) the Pixel Dial to adjust **Light intensity** (**Subtle / Balanced / Vivid**) or toggle **Tactile sound** and **Follow system** (`prefers-color-scheme: dark`). Clicking the dial directly switches day/night appearance and turns Follow system off. Immersive Light optics and full cinematic motion stay on automatically (honoring `prefers-reduced-motion`).
- Preferences are stored under `dsh-ui-motion.prefs` and `dsh-ui-motion.theme` in `localStorage` with safe fallback if storage is unavailable or corrupt.
- The control is a real `<button role="switch">` with auto-localized (`en` / `zh`) `aria-label`, `aria-checked`, keyboard support, and `:focus-visible` ring (no hover text tooltip).

## Motion across DeepSeek Harness

### Sidebar navigation and third-party plugins

The pointer spotlight follows the cursor inside official navigation rows, New session, composer tools, and the account button. Hover lifts controls subtly; press compresses them; accents appear only as part of an interaction or selected state.

Third-party plugins contributed to `sidebar.panellist` are first-class participants. DSH renders them as a normal panel row with a `_panelGlyph` wrapper, but their icon implementation varies:

- Built-in and third-party **SVG** icons animate their inner SVG.
- CSS-mask, font, or image glyphs animate the **glyph wrapper** itself.

Measured on the installed **Purge** entry (CSS `mask-image` inside `display:contents` wrappers):

- Row moves right `2px` with the same accent spotlight and glow.
- Glyph becomes `rgb(65,118,230)`, `translate:1px`, `rotate:-6deg`, `scale:1.14`, and gains a `6px` accent `drop-shadow`.
- Press returns the glyph to `0deg` and shrinks it to `0.9`.

No selectors depend on Purge's private class names or version.

### Tasks without an overlay

The task progress header is intentionally kept **transparent in every state**. There is no added background plate, rounded box, border, or shadow. The list itself stays fully opaque; the motion is built from structure, not a translucent layer placed over the UI.

**Open**

1. The lead checklist icon spins in on a spring (`−22° → 14° → −6° → 0°`, scale `0.72 → 1.24 → 0.96 → 1`), turns accent-colored, and emits an expanding ring of light.
2. Progress text briefly glows in the accent color, then settles back to secondary ink.
3. The chevron whips around from `−135°`, overshoots to `12°`, and settles upright.
4. The list opens on a real 520ms spring-height animation. With a 104px target, measured peak height is `106.69px` before settling to `104px`; the native 8px gap animates from `−8px` to `0`.
5. Each task row enters from `opacity 0 / 10px below / scale .96 / blur 3px` with staggered delays. At an early sample, roughly 150ms in, visible row opacities were `0.867 / 0.719 / 0.443 / 0`, with progressively sharper blur as each row arrived.

**Close**

- Rows quickly sink slightly, shrink to `0.975`, blur `2px`, and fade over 160ms while the container's real height collapses over 240ms.
- Only after collapse completes does the plugin replay a protected click so React performs its native state update and unmount.

A `MutationObserver` starts the opening height spring in the microtask after React inserts the list, before the first paint, preventing a full-height flash. A short rAF fallback is bounded, and every observer and frame is cleaned up on disable.

### Composer and compact controls

- **New session** lifts `2px`, scales `1.015`, gains layered neutral/accent shadows, and tilts its icon `−10°` at scale `1.16`.
- **Add** lifts `2px`, scales `1.08`, and turns its icon `14°`; while its menu is open it becomes an accent-tinted `×` at `135°`.
- **Permission / model / microphone** controls lift `1px`, scale `1.045`, and let pointer light travel across their surface; icons pick up accent color and a soft glow.
- **Send / stop** lifts `2px`, scales `1.06`, and layers a white specular pointer highlight over the native blue with an accent glow beneath.
- **Compact toolbar controls** lift `1px`, scale `1.07`, tint their icon accent, and compress to `0.88` on press.
- **Avatars** tilt `−5°` at scale `1.1` inside a double accent halo while hovered. Open menus give the halo a gentle 2.2s breathing cycle.
- **Menus** spring from their anchor edge with a content-viewport blur/scale/slide. Rows arrive in a short cascade. Destructive items keep their native danger colors and are excluded from decorative hover effects.

### Right-side details and file tree

- Environment, Subagents, Background tasks, and Computer-use folds interpolate real `height: auto` on an elastic curve while direct children resolve from a small blur and offset.
- Collapse is faster and hides visibility only after the fold closes.
- Sidebar folders rotate `−8°`, scale `1.12`, and emit a small accent halo; nested children mount in a quick staggered blur-to-sharp cascade.
- Selected files and conversations use a restrained accent edge plus neutral active surface, never a large colored slab.

### Page transitions

Page changes are detected by comparing **visible page identity before and after a navigation intent** (click or keyboard navigation such as `Enter`, `Space`, arrows, `Escape`, `Alt+Left`, or `Cmd+[`), not by URLs. An intent-armed `MutationObserver` stays completely disconnected while idle (zero overhead during streaming replies or typing) and arms for up to 700ms after navigation intent, coalescing checks to one animation frame.

- Global panel changes rise from `18px` with `rotateX(2.2deg)`, scale `0.972`, blur `10px`, and desaturation.
- Drilling into a detail enters from `22px` on the right with `rotateY(−1.6deg)`.
- Back navigation enters from `−22px` with the opposite tilt.
- The transition uses a 600ms cinematic spring. Measured frames: opacity `0 / blur 10px / x 22px` at first paint → `0.696 / 3.04px / 6.69px` around 90ms → near-clear with a tiny scale overshoot around 264ms → computed `transform:none; filter:none` and zero animation objects after settling.
- Hidden cached pages have zero area and are ignored, so back/forward direction stays correct.

## Performance notes

Theme switching was profiled on the live DSH desktop app.

- Changing only DSH's native `body[data-ds-dark-theme]` baseline: average frame interval **6.3ms**, largest gap **39.2ms**, no Long Tasks.
- The old implementation also wrote `html[data-ds-theme-source]` and inline `color-scheme`. In isolation, the former produced ≈95ms Long Tasks and 67–80ms gaps; the latter added further root repaint cost.
- Previously, changing theme also caused hundreds of this plugin's micro-interaction transitions to start at once. The measured swap showed consecutive stalls of `56.9 → 104.4 → 101.4 → 48.6ms` and a `116ms` Long Task.

The current release removes those extra costs:

1. Only `body[data-ds-dark-theme]` is changed for theming.
2. A one-paint transition fence (`data-dsh-ui-motion-theme-switching`) suppresses mass CSS transitions during the palette swap. It is released after two animation frames via a ticket guard; rapid toggles are safe.
3. Thumb travel is written directly as a composited `transform: translate3d(...)` on the already promoted thumb. No inherited custom properties or layout reads are used per frame.
4. Reduced motion, a hidden document, or `pagehide` cancels the spring frame loop immediately.

DSH still performs its own one-time token recalculation (≈39ms in the baseline). The optimizations target only the additional work introduced by this plugin.

## Zero-dependency architecture

- **Self-contained client module** — `index.js` is an empty marker; all behavior lives in `client.js`.
- **Zero runtime dependencies** — no React copy, no external packages, no network calls.
- **No build step required** — directly loadable as shipped.
- **Data stays local** — only two `localStorage` keys (`dsh-ui-motion.theme` and `dsh-ui-motion.prefs`) are written locally. Nothing leaves the machine.

## Privacy and lifecycle

Every feature is installed through a Cordis `ctx.effect` and returns a disposer.

- Stylesheet and enhanced menu/tab rules are removed when the plugin is disabled.
- Task observers, animation frame handles, WeakMap/WeakSet guards, and all listeners are released.
- Pointer coordinates live only in memory and are cleared on teardown.
- The Pixel Dial removes its button, observers, media-query listeners, rAF loop, and transition fence. It restores the original `body[data-ds-dark-theme]` state captured before mount.
- The plugin makes no network requests and collects no telemetry.

## Compatibility

- Built and verified against **DeepSeek Harness `0.3.0-rc.3`** on Windows Desktop, Chromium-based renderer.
- CSS uses stable semantic hooks where possible: `body[data-ds-dark-theme]`, `data-composer-card`, `data-conversation-tabs`, `data-files-entry`, `data-plugin-panel`, `data-plugin-detail`, `data-section-collapse`, `data-section-collapsed`, `role`, and `aria-*`.
- Some integration points necessarily follow this DSH release's compiled CSS-module suffixes (`_panelRow`, `_panelGlyph`, `_newSession`, `_mainPanel`, `_trigger`, `_iconButton`, `_avatar`, `_body`, and similar). If a future DSH renames them, the affected motion degrades to native styling without throwing runtime errors.
- Tested in light and dark themes. Reduced motion, hidden documents, observer cleanup, and preference persistence are implemented explicitly.
- Only the DSH Web GUI is affected. Native Windows controls outside the injected titlebar button are untouched.

## Verification & interactive preview

- **Automated tests**: run `npm test` (`node --test test/*.test.mjs`, zero npm dependencies). 54 tests cover built-in Immersive Light Sense persistence & 3-level intensity radiogroup (`Subtle / Balanced / Vivid`), unified achromatic frosted-crystal hover & 1px–1.5px bevel rim optics (including primary composer `::before` scatter, Pixel Dial, compact toolbar icon buttons, keyboard `:focus-visible`, and interactive lists), rAF-coalesced GPU-composited WCO-masked overhead skylight tracking (`0` idle rAFs & `0` WCO queries on pointermove), cached held-press rects, `<pre>` scroll-safe frosted styling without heavy `backdrop-filter`, one-shot focus sweep + blur/hidden pause of infinite animations + class-free `body:has` streaming check, detached DOM cache pruning, container-aware proximity rim illumination across gaps (including nested file-tree subdirectories and bottom-of-list boundaries) with 12-neighbor bounding & `WeakMap` rect caching invalidated on scroll/resize/click/input, nested composer coordinate sync, contact-point press bloom & container exclusions, narrow-viewport popover clamping & `Tab` focus trapping, 21-pixel pairing, 4 dark-mode starlight pixels, spring convergence, slow-mo time scale, reduced motion recovery, View Transitions radial reveal & fallback, malformed/async/rapid cancellation, resize & programmatic `aria-selected` resync on shared-element morphing pills, magnetic pull, zero-dep Web Audio hover/press/copy/dial/completion micro-sound & teardown, AI conic alive-border CSS & task celebration, copy shimmer, fallback click micro-ripples, ambient top glow, Follow system sync, DSH `ctx.locale` EN/ZH localization, adaptive placement, intent-armed page transitions, and complete Cordis teardown.
- **Interactive demo & GIF recording**: open `demo/index.html` directly in any Chromium browser to exercise the Starlight Pixel Dial, radial reveal, right-click popover, tactile micro-sound, morphing pills, AI streaming alive-border, **`0.25× Slow-Mo` mode**, and live **Spring Telemetry HUD** oscilloscope. Neither `test/` nor `demo/` is included in the release tarball.

## Repository layout

```text
dsh-ui-motion/
├─ client.js          # Styles + task controller + pointer light + Pixel Dial + popover + radial reveal + page transitions
├─ index.js           # Empty host-side plugin entry
├─ cordis.patch.yml   # Registers the ui-motion client row
├─ package.json       # DSH bundle metadata and exports
├─ icon.svg           # Original plugin icon
├─ locale/
│  ├─ en.json         # English plugin-manager metadata
│  └─ zh.json         # Chinese plugin-manager metadata
├─ test/              # Zero-dependency Node smoke tests (excluded from tarball)
├─ demo/              # Standalone interactive showcase for preview & recording (excluded from tarball)
├─ LICENSE            # MIT
└─ README.md
```

## Design references

- The Pixel Dial follows the paper-capsule, sliding-thumb, rearranging-pixel language of the theme switch on [yezizhuang.top/about.html](https://yezizhuang.top/about.html), rebuilt here with DSH theme tokens, independent spring integration, persisted state, reduced-motion handling, and a native titlebar placement.
- Everything else is original work for this plugin.

## License

[MIT](./LICENSE) © 2026 Litinex
