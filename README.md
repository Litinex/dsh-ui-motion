<div align="center">

# dsh-ui-motion

**Minimal motion. Maximum feel.**

A day/night Pixel Dial and adjustable interaction effects for [DeepSeek Harness](https://github.com/deepseek-ai).

[Install](#install) · [Preferences](#preferences) · [Interactive demo](./demo/index.html) · [Desktop test notes in Chinese](./docs/desktop-verification.zh-CN.md)

**English** | [简体中文](./README.zh-CN.md)

</div>

---

Click the Pixel Dial in the top-right corner to switch themes. **Right-click the dial** to tune the lighting, speed and sound or switch individual effects off. The plugin uses the existing DeepSeek Harness layout and theme colors. Preferences stay on your device.

## Preview

| Dark theme · Pixel Dial and preferences | Light theme · Session selection and motion inspector |
| :---: | :---: |
| ![Moonlit lake with controls for light, sound, system appearance, speed and reduced motion](./docs/assets/preview-dark-en.png) | ![Daylight lake with sample spring curves for the thumb and pixels](./docs/assets/preview-light.png) |

The [interactive demo](./demo/index.html) loads the same `client.js` as the plugin. The pixel lake, motion inspector and simulated replies belong to the demo. Your desktop workspace keeps its original layout. See the [narrow layout](./docs/assets/preview-mobile-zh.png) for a phone-sized example.

## Install

### From DSH Market

Search for `dsh-ui-motion` by **Litinex** in DSH Market. To check for newer releases, open **Installed → Update checks**. The Market only offers updates for supported installation sources. A linked development directory stays under your control. Update it with Git or replace the extracted files yourself.

The [latest stable download](https://github.com/Litinex/dsh-ui-motion/releases/latest/download/dsh-ui-motion.tgz) and the versioned archive on the [release page](https://github.com/Litinex/dsh-ui-motion/releases/latest) have identical contents. Compare either download with that release's `SHA256SUMS`. The fixed URL follows the latest stable release. Use a versioned link to keep a specific build.

### From source

1. In DeepSeek Harness on desktop, open **Plugins → Add plugin**. Choose the project directory containing `package.json`.
2. Enable **UI motion**. One Pixel Dial should appear in the top-right title bar.
3. Switch themes once, then right-click the dial to check the preferences. There is no build or dependency installation step.

To get the remote source, run `git clone https://github.com/Litinex/dsh-ui-motion.git` or choose **Code → Download ZIP** on GitHub and extract the archive. To test local changes, select the working directory containing those changes.

### From a release

For example, download the [v0.15.0 archive](https://github.com/Litinex/dsh-ui-motion/releases/download/v0.15.0/dsh-ui-motion-0.15.0.tgz) and extract it in PowerShell.

```powershell
New-Item -ItemType Directory -Path "$HOME\dsh-ui-motion-0.15.0" -Force
tar -xzf "$HOME\Downloads\dsh-ui-motion-0.15.0.tgz" -C "$HOME\dsh-ui-motion-0.15.0"
```

Choose `$HOME\dsh-ui-motion-0.15.0\package` in **Plugins → Add plugin**. See the [v0.15.0 release notes](https://github.com/Litinex/dsh-ui-motion/releases/tag/v0.15.0) for changes and upgrade notes.

### Manual profile install

For a manually managed profile, place the package in the profile's `node_modules` and apply the bundle patch using your usual DSH plugin workflow. The patch inserts the `ui-motion` client entry.

## Preferences

| Action | How to do it |
| --- | --- |
| Switch themes | Click the dial or focus it and press `Enter` or `Space` |
| Open preferences | Right-click, use `Alt` + click, or press `Shift+F10` or the Menu key with the dial focused |
| Move focus | `Tab` and `Shift+Tab` cycle through available controls. Each radio group has one stop on the selected item |
| Change a radio option | Use any arrow key to cycle through the group. Shortcuts with `Alt`, `Ctrl`, `Shift` or `Meta` leave the selection alone |
| Close preferences | Press `Esc` to return focus to the dial or click outside the panel |

Changes take effect immediately. The controls follow the Chinese or English DSH locale. Scroll inside the panel to reach the remaining controls in a short window.

| Control | Choices and defaults |
| --- | --- |
| Light intensity | Subtle, **Balanced**, Vivid |
| Motion speed | Gentle 0.8×, **Standard 1×**, Quick 1.25× |
| Tactile sound | Off by default. Choose Touch for clicks or Immersive to include hover sounds on supported controls |
| Follow system | Off by default. When enabled, follows the system color scheme. Switching themes manually with the dial turns this off |
| Reduce motion | Off by default. Settles changes immediately and disables the speed and individual motion controls. A system request for reduced motion takes priority |
| Advanced | Magnetic buttons, Nearby highlights, Streaming glow, Page transitions and Pointer glow are independent and on by default |
| Reset to defaults | In Advanced. Confirm to reset effects while keeping your current theme. Cancel leaves your settings intact |

When sound is on, **Advanced → Volume** adjusts plugin volume from 0 to 100% (default 100%). New users start in Touch mode. Existing users who enabled sound before modes were introduced keep the hover sounds through Immersive mode. Web Audio generates each sound locally. The volume slider leaves your system volume unchanged.

## The Pixel Dial

Two pixel clouds sit beside the warm sun. At night a shaded crescent appears with four stars that twinkle at different rates. A short wash of twilight connects the two skies. Hover shifts the layers slightly within the same `76 × 38` CSS pixel control.

- The sliding thumb travels `36.48px` with `ω = 18` and `ζ = 0.86`. Its 21 SVG pixels follow separate arcs on a softer spring with `ω = 10` and `ζ = 0.92`.
- The dial changes `body[data-ds-dark-theme]` to use the host palette. When View Transitions are available, the new theme spreads from the center of the dial. A second click can reverse the change in progress. Switching themes still works when transitions are unavailable or motion is reduced.
- `navigator.windowControlsOverlay` provides the title bar's usable area. The dial leaves a `12px` gap beside right-hand window controls. Fallback right offsets are `148px` on Windows and Linux and `16px` on macOS. The button itself uses `no-drag`.
- The dial is a keyboard-accessible `button` with `role="switch"`, a localized name and an `aria-checked` value that represents light appearance.

## Motion across DeepSeek Harness

Highlights track the pointer, stay inside the pressed control and fade on release. Hover leaves selected files and sessions distinguishable. When navigation interrupts a moving session or tab indicator, it continues from the position currently on screen.

| Main interaction at Standard speed | Design duration |
| --- | ---: |
| Press / hover / release | 80 / 120 / 180 ms |
| Session indicator / page change | 220 ms |
| Tab indicator | 240 ms |
| Popover entry / task expansion | 260 / 280 ms |
| Radial theme reveal | 560 ms |

The theme reveal takes 700 ms at Gentle speed and 448 ms at Quick speed. The thumb and individual pixels settle independently under spring motion.

- **Sidebar and files** — Navigation rows, nested folders, built-in SVG icons and third-party masked glyphs share hover and press feedback.
- **Reading and tasks** — Code blocks give copy feedback. Links, tables and disclosures respond to interaction. The task list animates its own height as it opens or closes.
- **Composer and menus** — Focusing the composer triggers one light sweep. A streaming reply can light the border. Menu content animates inside the host's existing surface.
- **Page changes** — A short-lived observer compares visible pages after a navigation action. Forward and back navigation use different directions.

## Performance notes

The plugin coalesces repeated updates within a frame. It temporarily suppresses broad CSS transitions during a theme change, pauses decorative loops on blur or when hidden, and settles the dial when the document is hidden. The [desktop and browser test notes](./docs/desktop-verification.zh-CN.md) separate desktop behavior from the 1,000-row browser benchmark.

## Zero-dependency architecture

`index.js` is an empty host entry point. `cordis.patch.yml` registers `ui-motion`. `client.js` contains the styling, behavior and Web Audio synthesis. `locale/` contains the plugin listing in English and Chinese. The source tree includes `demo/`, `test/` and `docs/` outside the installable package.

## Privacy and lifecycle

The plugin makes no network requests and collects no telemetry. It writes only `dsh-ui-motion.theme` and `dsh-ui-motion.prefs` to `localStorage`. On disable, Cordis `ctx.effect` disposers remove styles, controls, listeners and observers, cancel queued work, close the audio context and restore the theme present at mount time. Re-enabling the plugin loads your saved preferences.

## Compatibility

Verified on Windows desktop with DeepSeek Harness `0.3.0-rc.4`. The plugin favors semantic attributes and ARIA hooks. Some effects depend on compiled DSH CSS module names and may need adjustments after host updates.

## Verification & interactive preview

- See the [release checklist](./docs/releasing.md) for the tag workflow, dry runs and archive verification.
- Run `npm test` in the project root. The built-in Node test runner covers preferences, keyboard navigation, interrupted animation, rapid switching and cleanup.
- Open [`demo/index.html`](./demo/index.html) in Chromium. Click the lake or the dial to change themes. The inspector starts with illustrative curves and samples live motion during a change. Try `0.25×` slow motion or start a simulated local reply.
- To serve the browser checks and demo from the same origin, run `python -m http.server 8080 --bind 127.0.0.1` from the project root. Open [the test directory](http://127.0.0.1:8080/test/) in Chromium with normal motion. Run `selection.html`, `dial.html`, `performance.html`, `bursts.html` and `long-list.html` one at a time. Press `Ctrl+C` to stop the local server.

## Design references

The Pixel Dial draws on the theme switch at [yezizhuang.top/about.html](https://yezizhuang.top/about.html). Its spring motion, theme integration, keyboard controls and title-bar placement were built for DSH.

## License

[MIT](./LICENSE) © 2026 Litinex
