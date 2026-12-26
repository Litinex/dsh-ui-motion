window.__ModuleLoader__.load({
  id: 'dsh-ui-motion',
  factory() {
    const OPTICAL_DUAL_CONTROLS = [
      'button[class*="_panelRow"]',
      'button[class*="_newSession"]',
      '[data-composer-card] button[class*="_add"]',
      '[data-composer-card] button[class*="_trigger"]',
      '[data-composer-card] button[class*="_primary"]',
      'button[aria-haspopup="menu"]:has(> [class*="_avatar"])',
      'button[class*="_iconButton"]:not(:disabled)',
      'button[data-context-menu-trigger]:not(:disabled)',
      'button[class*="_addTab"]:not(:disabled)',
      'button[class*="_tabClose"]:not(:disabled)',
      'button[class*="_searchButton"]:not(:disabled)',
      'button[class*="_button"][class*="_ghost"][class*="_sm"]:not(:disabled):not([class*="_trigger"])',
      '[role="treeitem"][data-row-key]',
      'li[data-files-entry] > div:first-child:has(> button)',
    ];
    const OPTICAL_DUAL_ENABLED = OPTICAL_DUAL_CONTROLS.map((sel) => (
      sel.startsWith('[data-composer-card] ') ? `${sel}:not(:disabled)` : sel
    ));
    const OPTICAL_DUAL_SURFACES = [...OPTICAL_DUAL_CONTROLS, 'pre', '.dsh-ui-motion-popover'];
    const OPTICAL_DUAL_SURFACES_ENABLED = [...OPTICAL_DUAL_ENABLED, 'pre', '.dsh-ui-motion-popover'];
    const OPTICAL_SINGLE_CONTROLS = [
      '[data-conversation-tabs] [role="tab"]',
      '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)',
    ];
    const OPTICAL_PROX_DUAL = [
      'button[class*="_panelRow"]',
      '[data-composer-card] button[class*="_add"]',
      '[data-composer-card] button[class*="_trigger"]',
      '[data-composer-card] button[class*="_primary"]',
      '[role="treeitem"][data-row-key]',
      'li[data-files-entry] > div:first-child:has(> button)',
    ];
    const selList = (items, suffix = '', indent = '  ') => items.map((s) => `${indent}${s}${suffix}`).join(',\n');
    const focusSel = (sel) => (
      sel === 'li[data-files-entry] > div:first-child:has(> button)'
        ? 'li[data-files-entry] > div:first-child:has(> button:focus-visible)'
        : `${sel}:focus-visible`
    );

    const SPEEDS = Object.freeze({ gentle: 0.8, standard: 1, quick: 1.25 });
    const DURATIONS = Object.freeze({
      press: 80, fast: 120, color: 160, base: 180, reveal: 260, slow: 300,
      expand: 280, cinematic: 220, tab: 240, session: 220, dial: 560,
    });
    const timingRules = Object.entries(SPEEDS).map(([speed, rate]) => {
      const selector = speed === 'standard' ? ':root' : `html[data-dsh-ui-motion-speed="${speed}"]`;
      const declarations = Object.entries(DURATIONS).map(([token, ms]) =>
        `    --dsh-ui-motion-${token}: ${Math.round(ms / rate)}ms;`
      );
      return `  ${selector} {\n${declarations.join('\n')}\n  }`;
    }).join('\n');

    const CSS = `
/*
 * DSH UI Motion 0.15 — Luminous Physics + Immersive Light Sense.
 * Rest is quiet. Interaction is alive: light follows the pointer, springs
 * settle with intent, and new content materialises instead of merely fading.
 * Every rule sits inside no-preference, so reduced-motion users see native DSH.
 */
@property --dsh-ui-motion-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}
@media (prefers-reduced-motion: no-preference) {
 ${timingRules}
  :root {
    --dsh-ui-motion-ease: cubic-bezier(0.16, 1, 0.3, 1);
    --dsh-ui-motion-glass-hover: inset 0 0 0 1px rgb(255 255 255 / 12%), 0 6px 18px -12px rgb(255 255 255 / 18%);
    --dsh-ui-motion-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
    --dsh-ui-motion-settle: cubic-bezier(0.22, 1.28, 0.36, 1);
  }

  /* DSH publishes theme tokens on <body>; derive all light from those values. */
  body {
    --dsh-ui-motion-accent: var(--dsw-alias-state-business-primary, #4176e6);
    --dsh-ui-motion-ink: var(--dsw-alias-label-primary, #0f1115);
    --dsh-ui-motion-hover: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));
    --dsh-ui-motion-active: var(--dsw-alias-interactive-bg-active, rgba(38, 49, 72, 0.1));
    --dsh-ui-motion-selected: color-mix(in srgb, var(--dsh-ui-motion-accent) 10%, transparent);
    --dsh-ui-motion-selection-rim: color-mix(in srgb, var(--dsh-ui-motion-accent) 16%, transparent);
  }

  /* 1. Baseline interpolation for controls DSH left with instant state flips. */
  :where(
    button:not(:disabled),
    summary,
    a[href],
    [role="button"]:not([aria-disabled="true"]),
    [role="menuitem"]:not([aria-disabled="true"]),
    [role="option"]:not([aria-disabled="true"]),
    [role="checkbox"]:not([aria-disabled="true"]),
    [role="radio"]:not([aria-disabled="true"]),
    [role="switch"]:not([aria-disabled="true"])
  ) {
    transition:
      color var(--dsh-ui-motion-color) ease,
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      border-color var(--dsh-ui-motion-color) ease,
      box-shadow var(--dsh-ui-motion-slow) var(--dsh-ui-motion-ease),
      opacity var(--dsh-ui-motion-color) ease,
      transform var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      translate var(--dsh-ui-motion-base) var(--dsh-ui-motion-settle),
      scale var(--dsh-ui-motion-base) var(--dsh-ui-motion-spring);
  }

  /*
   * Pointer light stacking contexts. Optical ::before/::after layers live in
   * section 16; controls stay quiet at rest and illuminate only on interaction.
   */
  button[class*="_panelRow"],
  button[class*="_newSession"],
  [data-composer-card] button[class*="_add"],
  [data-composer-card] button[class*="_trigger"],
  [data-composer-card] button[class*="_primary"],
  button[aria-haspopup="menu"]:has(> [class*="_avatar"]) {
    position: relative;
    isolation: isolate;
  }

  /* 2. Tabs: the conversation underline now carries a trace of light. */
  [data-conversation-tabs] {
    position: relative;
  }
  [data-conversation-tabs][data-dsh-ui-motion-ink-active] [role="tab"][aria-selected="true"]::after {
    opacity: 0;
  }
  .dsh-ui-motion-tab-ink {
    position: absolute;
    bottom: -1px;
    left: 0;
    height: 2px;
    border-radius: 999px;
    pointer-events: none;
    background: linear-gradient(90deg, var(--dsh-ui-motion-accent), color-mix(in srgb, var(--dsh-ui-motion-accent) 60%, #ffffff));
    box-shadow: 0 2px 6px color-mix(in srgb, var(--dsh-ui-motion-accent) 24%, transparent);
    transform-origin: left center;
    will-change: transform;
  }
  .dsh-ui-motion-sidebar-pill {
    position: absolute;
    left: 2px;
    top: 0;
    width: 3px;
    border-radius: 999px;
    pointer-events: none;
    background: var(--dsh-ui-motion-accent);
    box-shadow: 1px 0 6px color-mix(in srgb, var(--dsh-ui-motion-accent) 32%, transparent);
    transform-origin: center top;
    will-change: transform;
  }
  /* Subtle magnetic pull composes orthogonally with CSS translate/scale. */
  button[class*="_newSession"],
  [data-composer-card] button[class*="_primary"] {
    transform: translate3d(var(--dsh-ui-motion-mag-x, 0px), var(--dsh-ui-motion-mag-y, 0px), 0);
  }
  [data-conversation-tabs] [role="tab"]::after {
    transform-origin: left center;
    transition:
      opacity var(--dsh-ui-motion-color) ease,
      transform var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      box-shadow var(--dsh-ui-motion-slow) ease;
  }
  [data-conversation-tabs] [role="tab"][aria-selected="false"]::after {
    background: linear-gradient(90deg, var(--dsh-ui-motion-accent), color-mix(in srgb, var(--dsh-ui-motion-accent) 35%, transparent));
    opacity: 0;
    transform: scaleX(0.2);
  }
  [data-conversation-tabs] [role="tab"][aria-selected="true"]::after {
    opacity: 1;
    transform: scaleX(1);
    box-shadow: 0 2px 6px color-mix(in srgb, var(--dsh-ui-motion-accent) 24%, transparent);
  }
  [data-conversation-tabs] [role="tab"][aria-selected="false"]:focus-visible {
    color: var(--dsh-ui-motion-accent);
  }
  [data-conversation-tabs] [role="tab"][aria-selected="false"]:focus-visible::after {
    opacity: 1;
    transform: scaleX(1);
  }

  [role="tab"][data-dockkit-tab]:not([data-dockkit-tab-quiet]) {
    transition:
      color var(--dsh-ui-motion-color) ease,
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      opacity var(--dsh-ui-motion-color) ease,
      scale var(--dsh-ui-motion-fast) var(--dsh-ui-motion-ease);
  }
  @media (hover: hover) and (pointer: fine) {
    [data-conversation-tabs] [role="tab"][aria-selected="false"]:hover {
      color: var(--dsh-ui-motion-accent);
    }
    [data-conversation-tabs] [role="tab"][aria-selected="false"]:hover::after {
      opacity: 1;
      transform: scaleX(1);
    }
    [role="tab"][data-dockkit-tab]:not([data-dockkit-tab-quiet]):hover {
      color: var(--dsh-ui-motion-accent);
    }
  }
  [role="tab"][data-dockkit-tab]:not([data-dockkit-tab-quiet]):active {
    scale: 0.94;
  }

  /* 3. Tiny controls: a soft collapse on press. */
  :where(
    button[class*="_iconButton"]:not(:disabled),
    button[data-context-menu-trigger]:not(:disabled),
    button[class*="_addTab"]:not(:disabled),
    button[class*="_tabClose"]:not(:disabled)
  ):active {
    scale: 0.88;
  }

  /* 4. Sidebar workspaces and conversations. */
  [role="treeitem"][data-row-key] {
    transition:
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      box-shadow var(--dsh-ui-motion-slow) var(--dsh-ui-motion-ease),
      color var(--dsh-ui-motion-color) ease,
      translate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring);
  }
  [role="treeitem"][data-row-key^="session:"][aria-selected="true"] {
    background-color: var(--dsh-ui-motion-selected);
    box-shadow:
      inset 2px 0 0 var(--dsh-ui-motion-accent),
      inset 0 0 0 1px var(--dsh-ui-motion-selection-rim);
  }
  [data-dsh-ui-motion-pill-active] > [role="treeitem"][data-row-key^="session:"][aria-selected="true"] {
    box-shadow: inset 0 0 0 1px var(--dsh-ui-motion-selection-rim);
  }
  [role="treeitem"][data-row-key]:focus-visible {
    background-color: var(--dsh-ui-motion-hover);
  }
  [role="treeitem"][data-row-key][class*="_menuOpen"] {
    background-color: var(--dsh-ui-motion-hover);
  }

  [role="treeitem"][data-row-key^="workspace:"] > span:has(> svg[data-icon="dsw-icon-triangle-right-fill-regular"]) {
    transition: color var(--dsh-ui-motion-color) ease;
  }
  [role="treeitem"][data-row-key^="workspace:"] svg[data-icon="dsw-icon-triangle-right-fill-regular"] {
    transition: transform var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring);
  }
  [role="treeitem"][data-row-key][class*="_menuOpen"] > [class$="_rowActions"],
  html[data-input-modality="keyboard"] [role="treeitem"][data-row-key]:focus-within > [class$="_rowActions"] {
    display: inline-flex;
    animation: dsh-ui-motion-slide-in var(--dsh-ui-motion-reveal) var(--dsh-ui-motion-spring) both;
  }
  @keyframes dsh-ui-motion-slide-in {
    from {
      opacity: 0;
      translate: 8px 0;
      scale: 0.9;
      filter: blur(2px);
    }
    to {
      opacity: 1;
      translate: 0 0;
      scale: 1;
      filter: blur(0);
    }
  }
  @keyframes dsh-ui-motion-chevron-enter {
    from {
      opacity: 0;
      scale: 0.35;
      rotate: -110deg;
      filter: blur(2px);
    }
    to {
      opacity: 1;
      scale: 1;
      rotate: 0deg;
      filter: blur(0);
    }
  }

  /* 5. Workspace file tree: springy icons and a cascading nested reveal. */
  li[data-files-entry] > div:first-child:has(> button) {
    transition:
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      box-shadow var(--dsh-ui-motion-slow) var(--dsh-ui-motion-ease),
      translate var(--dsh-ui-motion-base) var(--dsh-ui-motion-settle);
  }
  li[data-files-entry] > div:first-child > button > svg[data-icon],
  li[data-files-entry] > div:first-child > button > svg[class*="_fileIcon"] {
    transition:
      color var(--dsh-ui-motion-color) ease,
      translate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      rotate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      filter var(--dsh-ui-motion-slow) ease;
  }
  li[data-files-entry="directory"] > div:first-child > button[aria-expanded="true"] > svg[data-icon^="dsw-icon-folder"] {
    color: var(--dsh-ui-motion-accent);
    scale: 1.06;
    filter: drop-shadow(0 1px 3px color-mix(in srgb, var(--dsh-ui-motion-accent) 20%, transparent));
  }
  li[data-files-entry] > div:first-child:has(> button:focus-visible) {
    background-color: var(--dsh-ui-motion-hover);
  }
  li[data-files-entry] > div:first-child > button:focus-visible > svg[data-icon],
  li[data-files-entry] > div:first-child > button:focus-visible > svg[class*="_fileIcon"] {
    color: var(--dsh-ui-motion-accent);
    translate: 0 -1px;
    scale: 1.1;
    filter: drop-shadow(0 0 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 55%, transparent));
  }

  @keyframes dsh-ui-motion-files-open {
    from {
      opacity: 0;
      clip-path: inset(0 0 45% 0 round 8px);
    }
    to {
      opacity: 1;
      clip-path: inset(0 0 0 0 round 0);
    }
  }
  @keyframes dsh-ui-motion-files-row {
    from {
      opacity: 0;
      translate: -6px 6px;
      scale: 0.96;
      filter: blur(3px);
    }
    to {
      opacity: 1;
      translate: 0 0;
      scale: 1;
      filter: blur(0);
    }
  }
  li[data-files-entry="directory"] > ul {
    animation: dsh-ui-motion-files-open var(--dsh-ui-motion-expand) var(--dsh-ui-motion-ease) backwards;
  }
  li[data-files-entry="directory"] > ul > li {
    animation: dsh-ui-motion-files-row var(--dsh-ui-motion-reveal) var(--dsh-ui-motion-ease) backwards;
  }
  li[data-files-entry="directory"] > ul > li:nth-child(2) { animation-delay: 24ms; }
  li[data-files-entry="directory"] > ul > li:nth-child(3) { animation-delay: 48ms; }
  li[data-files-entry="directory"] > ul > li:nth-child(4) { animation-delay: 72ms; }
  li[data-files-entry="directory"] > ul > li:nth-child(5) { animation-delay: 96ms; }
  li[data-files-entry="directory"] > ul > li:nth-child(6) { animation-delay: 120ms; }
  li[data-files-entry="directory"] > ul > li:nth-child(7) { animation-delay: 144ms; }
  li[data-files-entry="directory"] > ul > li:nth-child(8) { animation-delay: 168ms; }

  @media (hover: hover) and (pointer: fine) {
    [role="treeitem"][data-row-key]:hover {
      background-color: var(--dsh-ui-motion-hover);
      box-shadow:
        inset 0 0 0 1px rgba(15, 23, 42, 0.1),
        0 8px 20px -14px rgba(15, 23, 42, 0.2);
      translate: 3px 0;
    }
    [role="treeitem"][data-row-key^="session:"][aria-selected="true"]:hover {
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 14%, var(--dsh-ui-motion-active));
      box-shadow:
        inset 2px 0 0 var(--dsh-ui-motion-accent),
        inset 0 0 0 1px var(--dsh-ui-motion-selection-rim);
    }
    [role="treeitem"][data-row-key]:hover > [class$="_rowActions"] {
      display: inline-flex;
      animation: dsh-ui-motion-slide-in var(--dsh-ui-motion-reveal) var(--dsh-ui-motion-spring) both;
    }
    [role="treeitem"][data-row-key^="workspace:"]:hover > span:has(> svg[data-icon="dsw-icon-triangle-right-fill-regular"]) {
      color: var(--dsh-ui-motion-accent);
      animation: dsh-ui-motion-chevron-enter var(--dsh-ui-motion-base) var(--dsh-ui-motion-spring) both;
    }

    li[data-files-entry] > div:first-child:has(> button):hover {
      background-color: var(--dsh-ui-motion-hover);
      box-shadow:
        inset 0 0 0 1px rgba(15, 23, 42, 0.1),
        0 6px 16px -12px rgba(15, 23, 42, 0.18);
      translate: 2px 0;
    }
    li[data-files-entry="directory"]:hover > div:first-child > button > svg[data-icon^="dsw-icon-folder"] {
      color: var(--dsh-ui-motion-accent);
      translate: 0 -1px;
      rotate: -8deg;
      scale: 1.12;
      filter: drop-shadow(0 1px 4px color-mix(in srgb, var(--dsh-ui-motion-accent) 26%, transparent));
    }
    li[data-files-entry]:hover > div:first-child > button > svg[class*="_fileIcon"] {
      translate: 0 -1px;
      rotate: -4deg;
      scale: 1.08;
      filter: drop-shadow(0 2px 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 38%, transparent));
    }
  }

  li[data-files-entry] > div:first-child:has(> button[aria-current]:not([aria-current="false"])) {
    background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 10%, var(--dsh-ui-motion-active));
    box-shadow:
      inset 2px 0 0 var(--dsh-ui-motion-accent),
      0 2px 10px -6px color-mix(in srgb, var(--dsh-ui-motion-accent) 26%, transparent);
  }
  @media (hover: hover) and (pointer: fine) {
    li[data-files-entry] > div:first-child:has(> button[aria-current]:not([aria-current="false"])):hover {
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 16%, var(--dsh-ui-motion-active));
      box-shadow:
        inset 2px 0 0 var(--dsh-ui-motion-accent),
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 24%, transparent),
        0 4px 14px -8px color-mix(in srgb, var(--dsh-ui-motion-accent) 32%, transparent);
    }
  }

  [role="treeitem"][data-row-key]:active,
  [role="treeitem"][data-row-key]:hover:active {
    background-color: var(--dsh-ui-motion-active);
    translate: 0 0;
    scale: 0.985;
    transition-duration: var(--dsh-ui-motion-press);
  }
  li[data-files-entry] > div:first-child > button:active > svg[data-icon],
  li[data-files-entry] > div:first-child > button:active > svg[class*="_fileIcon"] {
    translate: 0 0;
    rotate: 0deg;
    scale: 0.88;
    transition-duration: var(--dsh-ui-motion-press);
  }

  /* 6. Global sidebar actions. */
  button[class*="_newSession"]:not(:disabled) {
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 2px 5px rgba(15, 23, 42, 0.07);
  }
  button[class*="_panelRow"],
  button[class*="_newSession"] {
    transition:
      color var(--dsh-ui-motion-color) ease,
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      border-color var(--dsh-ui-motion-color) ease,
      box-shadow var(--dsh-ui-motion-slow) var(--dsh-ui-motion-ease),
      transform var(--dsh-ui-motion-base) var(--dsh-ui-motion-settle),
      translate var(--dsh-ui-motion-base) var(--dsh-ui-motion-settle),
      scale var(--dsh-ui-motion-base) var(--dsh-ui-motion-spring);
  }
  button[class*="_panelRow"] > [class*="_panelGlyph"] svg,
  button[class*="_panelRow"] > [class*="_panelGlyph"]:not(:has(svg)),
  button[class*="_newSession"] svg {
    transition:
      color var(--dsh-ui-motion-color) ease,
      translate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      rotate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      filter var(--dsh-ui-motion-slow) ease;
  }
  button[class*="_panelUnpin"] {
    transition:
      opacity var(--dsh-ui-motion-color) ease,
      color var(--dsh-ui-motion-color) ease,
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      scale var(--dsh-ui-motion-fast) var(--dsh-ui-motion-spring);
  }
  button[class*="_panelRow"]:focus-visible {
    background-color: var(--dsh-ui-motion-hover);
  }
  button[class*="_newSession"]:focus-visible {
    border-color: var(--dsh-ui-motion-glass-rim, rgba(15, 23, 42, 0.22));
  }

  @media (hover: hover) and (pointer: fine) {
    button[class*="_panelRow"]:not(:disabled):hover {
      background-color: var(--dsh-ui-motion-hover);
      box-shadow:
        inset 0 0 0 1px rgba(15, 23, 42, 0.1),
        0 8px 20px -14px rgba(15, 23, 42, 0.2);
      translate: 2px 0;
    }
    button[class*="_panelRow"]:not(:disabled):hover > [class*="_panelGlyph"] svg {
      color: var(--dsh-ui-motion-accent);
      translate: 1px 0;
      rotate: -6deg;
      scale: 1.14;
      filter: drop-shadow(0 0 6px color-mix(in srgb, var(--dsh-ui-motion-accent) 58%, transparent));
    }
    button[class*="_panelRow"]:not(:disabled):hover > [class*="_panelGlyph"]:not(:has(svg)) {
      color: var(--dsh-ui-motion-accent);
      translate: 1px 0;
      rotate: -6deg;
      scale: 1.14;
      filter: drop-shadow(0 0 6px color-mix(in srgb, var(--dsh-ui-motion-accent) 58%, transparent));
    }
    button[class*="_panelUnpin"]:not(:disabled):hover {
      color: var(--dsh-ui-motion-accent);
      background-color: var(--dsh-ui-motion-hover);
      scale: 1.08;
    }
    button[class*="_newSession"]:not(:disabled):hover {
      translate: 0 -2px;
      scale: 1.015;
      border-color: rgba(15, 23, 42, 0.16);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.45),
        0 10px 26px -12px rgba(15, 23, 42, 0.24);
    }
    button[class*="_newSession"]:not(:disabled):hover svg {
      color: var(--dsh-ui-motion-accent);
      translate: 1px 0;
      rotate: -10deg;
      scale: 1.16;
      filter: drop-shadow(0 0 6px color-mix(in srgb, var(--dsh-ui-motion-accent) 55%, transparent));
    }
  }

  button[class*="_panelRow"][aria-current]:not([aria-current="false"]) {
    background-color: var(--dsh-ui-motion-selected);
    box-shadow: inset 0 0 0 1px var(--dsh-ui-motion-selection-rim);
    translate: 0 0;
  }
  button[class*="_panelRow"][aria-current]:not([aria-current="false"]) > [class*="_panelGlyph"] svg {
    color: var(--dsh-ui-motion-accent);
    rotate: 0deg;
    translate: 0 0;
    scale: 1.08;
    filter: none;
  }
  button[class*="_panelRow"][aria-current]:not([aria-current="false"]) > [class*="_panelGlyph"]:not(:has(svg)) {
    color: var(--dsh-ui-motion-accent);
    rotate: 0deg;
    translate: 0 0;
    scale: 1.08;
    filter: none;
  }
  @media (hover: hover) and (pointer: fine) {
    button[class*="_panelRow"][aria-current]:not([aria-current="false"]):not(:disabled):hover {
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 16%, var(--dsh-ui-motion-active));
      translate: 2px 0;
    }
    button[class*="_panelRow"][aria-current]:not([aria-current="false"]):not(:disabled):hover > [class*="_panelGlyph"] svg {
      translate: 1px 0;
      rotate: -6deg;
      scale: 1.14;
    }
    button[class*="_panelRow"][aria-current]:not([aria-current="false"]):not(:disabled):hover > [class*="_panelGlyph"]:not(:has(svg)) {
      translate: 1px 0;
      rotate: -6deg;
      scale: 1.14;
    }
  }

  button[class*="_panelRow"]:not(:disabled):active,
  button[class*="_panelRow"]:not(:disabled):hover:active {
    background-color: var(--dsh-ui-motion-active);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 28%, transparent);
    translate: 0 0;
    scale: 0.98;
    transition-duration: var(--dsh-ui-motion-press);
  }
  button[class*="_panelRow"]:not(:disabled):active > [class*="_panelGlyph"] svg,
  button[class*="_panelRow"]:not(:disabled):hover:active > [class*="_panelGlyph"] svg {
    translate: 0 0;
    rotate: 0deg;
    scale: 0.9;
    transition-duration: var(--dsh-ui-motion-press);
  }
  button[class*="_panelRow"]:not(:disabled):active > [class*="_panelGlyph"]:not(:has(svg)),
  button[class*="_panelRow"]:not(:disabled):hover:active > [class*="_panelGlyph"]:not(:has(svg)) {
    translate: 0 0;
    rotate: 0deg;
    scale: 0.9;
    transition-duration: var(--dsh-ui-motion-press);
  }
  button[class*="_panelUnpin"]:not(:disabled):active {
    scale: 0.84;
  }
  button[class*="_newSession"]:not(:disabled):active,
  button[class*="_newSession"]:not(:disabled):hover:active {
    translate: 0 0;
    scale: 0.965;
    background-color: var(--dsh-ui-motion-active);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 28%, transparent);
    transition-duration: var(--dsh-ui-motion-press);
  }
  button[class*="_newSession"]:not(:disabled):active svg,
  button[class*="_newSession"]:not(:disabled):hover:active svg {
    translate: 0 0;
    rotate: 0deg;
    scale: 0.94;
    transition-duration: var(--dsh-ui-motion-press);
  }

  /* 7. Composer tools: tactile controls with a concentrated core of light. */
  @keyframes dsh-ui-motion-conic-spin {
    to { --dsh-ui-motion-angle: 360deg; }
  }
  [data-composer-card] {
    position: relative;
    transition: border-color var(--dsh-ui-motion-color) ease, box-shadow var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }
  [data-composer-card]::after {
    content: "";
    position: absolute;
    inset: -1px;
    padding: 1.5px;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: conic-gradient(
      from var(--dsh-ui-motion-angle),
      transparent 0deg,
      color-mix(in srgb, var(--dsh-ui-motion-accent) 20%, transparent) 120deg,
      var(--dsh-ui-motion-accent) 180deg,
      color-mix(in srgb, var(--dsh-ui-motion-accent) 55%, #ffffff) 210deg,
      transparent 280deg
    );
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    transition: opacity var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }
  [data-composer-card]:focus-within::after {
    opacity: 0.42;
    animation: dsh-ui-motion-conic-spin 1.4s var(--dsh-ui-motion-ease) 1;
  }
  [data-composer-card][data-streaming="true"]::after,
  [data-composer-card]:has(button[class*="_primary"][data-state="stop"])::after,
  [data-composer-card]:has(button[class*="_primary"][aria-label*="Stop" i])::after,
  [data-composer-card]:has(button[class*="_primary"][aria-label*="停止"])::after {
    opacity: 0.96;
    animation: dsh-ui-motion-conic-spin 2.6s linear infinite;
  }
  [data-composer-card] button[class*="_add"],
  [data-composer-card] button[class*="_trigger"],
  [data-composer-card] button[class*="_primary"] {
    transition:
      color var(--dsh-ui-motion-color) ease,
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      box-shadow var(--dsh-ui-motion-slow) var(--dsh-ui-motion-ease),
      transform var(--dsh-ui-motion-base) var(--dsh-ui-motion-settle),
      translate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      scale var(--dsh-ui-motion-base) var(--dsh-ui-motion-spring);
  }
  [data-composer-card] button[class*="_add"] > svg,
  [data-composer-card] button[class*="_primary"] > svg,
  [data-composer-card] button[class*="_trigger"] > svg:not([class*="_chevron"]),
  [data-composer-card] button[class*="_trigger"] > [class*="_triggerIcon"] svg {
    transition:
      color var(--dsh-ui-motion-color) ease,
      translate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      rotate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      filter var(--dsh-ui-motion-slow) ease;
  }

  @media (hover: hover) and (pointer: fine) {
    [data-composer-card] button[class*="_add"]:not(:disabled):hover {
      translate: 0 -2px;
      scale: 1.08;
      background-color: color-mix(in srgb, var(--dsh-ui-motion-ink) 7%, var(--dsw-alias-interactive-bg-hover-solid, #f1f3f5));
      color: var(--dsh-ui-motion-ink);
      box-shadow:
        0 8px 20px -12px rgba(15, 23, 42, 0.22),
        inset 0 0 0 1px rgba(15, 23, 42, 0.12);
    }
    [data-composer-card] button[class*="_add"]:not(:disabled):hover > svg {
      rotate: 14deg;
      scale: 1.12;
    }
    [data-composer-card] button[class*="_trigger"]:not(:disabled):hover {
      translate: 0 -1px;
      scale: 1.045;
      background-color: var(--dsh-ui-motion-hover);
      color: var(--dsh-ui-motion-ink);
      box-shadow:
        0 6px 18px -12px rgba(15, 23, 42, 0.2),
        inset 0 0 0 1px rgba(15, 23, 42, 0.11);
    }
    [data-composer-card] button[class*="_trigger"]:not(:disabled):hover > svg:not([class*="_chevron"]),
    [data-composer-card] button[class*="_trigger"]:not(:disabled):hover > [class*="_triggerIcon"] svg {
      color: var(--dsh-ui-motion-accent);
      scale: 1.12;
      filter: drop-shadow(0 0 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 65%, transparent));
    }
    [data-composer-card] button[class*="_primary"]:not(:disabled):hover {
      translate: 0 -2px;
      scale: 1.06;
      box-shadow:
        0 12px 28px -10px rgba(15, 23, 42, 0.34),
        0 4px 12px -4px rgba(15, 23, 42, 0.2),
        inset 0 1px 0 rgba(255, 255, 255, 0.42);
    }
    [data-composer-card] button[class*="_primary"]:not(:disabled):hover > svg {
      translate: 1px -1px;
      scale: 1.12;
    }
  }

  /* Open plus: a luminous × spun into place. Its tint appears only while open. */
  [data-composer-card] button[class*="_add"][aria-expanded="true"],
  [data-composer-card] button[class*="_add"][aria-expanded="true"]:not(:disabled):hover {
    background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 18%, var(--dsw-alias-interactive-bg-hover-solid, #f1f3f5));
    color: var(--dsh-ui-motion-accent);
    box-shadow:
      0 8px 22px -10px color-mix(in srgb, var(--dsh-ui-motion-accent) 76%, transparent),
      inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 36%, transparent);
  }
  [data-composer-card] button[class*="_add"][aria-expanded="true"] > svg,
  [data-composer-card] button[class*="_add"][aria-expanded="true"]:not(:disabled):hover > svg {
    rotate: 135deg;
    scale: 1.08;
    filter: drop-shadow(0 0 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 56%, transparent));
  }
  [data-composer-card] button[class*="_trigger"][aria-expanded="true"] {
    background-color: var(--dsh-ui-motion-hover);
    color: var(--dsh-ui-motion-ink);
    box-shadow: inset 0 0 0 1px var(--dsh-ui-motion-glass-rim, rgba(15, 23, 42, 0.14));
  }

  [data-composer-card] button[class*="_add"]:not(:disabled):active,
  [data-composer-card] button[class*="_add"]:not(:disabled):hover:active {
    translate: 0 0;
    scale: 0.9;
    transition-duration: var(--dsh-ui-motion-press);
  }
  [data-composer-card] button[class*="_add"]:not(:disabled):active > svg,
  [data-composer-card] button[class*="_add"]:not(:disabled):hover:active > svg {
    rotate: 0deg;
    scale: 0.88;
    transition-duration: var(--dsh-ui-motion-press);
  }
  [data-composer-card] button[class*="_trigger"]:not(:disabled):active,
  [data-composer-card] button[class*="_trigger"]:not(:disabled):hover:active {
    translate: 0 0;
    scale: 0.93;
    background-color: var(--dsh-ui-motion-active);
    transition-duration: var(--dsh-ui-motion-press);
  }
  [data-composer-card] button[class*="_trigger"]:not(:disabled):active > svg:not([class*="_chevron"]),
  [data-composer-card] button[class*="_trigger"]:not(:disabled):hover:active > svg:not([class*="_chevron"]),
  [data-composer-card] button[class*="_trigger"]:not(:disabled):active > [class*="_triggerIcon"] svg,
  [data-composer-card] button[class*="_trigger"]:not(:disabled):hover:active > [class*="_triggerIcon"] svg {
    rotate: 0deg;
    scale: 0.86;
    transition-duration: var(--dsh-ui-motion-press);
  }
  [data-composer-card] button[class*="_primary"]:not(:disabled):active,
  [data-composer-card] button[class*="_primary"]:not(:disabled):hover:active {
    translate: 0 0;
    scale: 0.9;
    box-shadow: 0 2px 8px -3px color-mix(in srgb, var(--dsh-ui-motion-accent) 70%, transparent);
    transition-duration: var(--dsh-ui-motion-press);
  }
  [data-composer-card] button[class*="_primary"]:not(:disabled):active > svg,
  [data-composer-card] button[class*="_primary"]:not(:disabled):hover:active > svg {
    translate: 0 0;
    scale: 0.84;
    transition-duration: var(--dsh-ui-motion-press);
  }

  /* 8. Compact toolbar controls: crisp lift and frosted crystal glass feedback. */
  @media (hover: hover) and (pointer: fine) {
    button[class*="_iconButton"]:not(:disabled):hover,
    button[data-context-menu-trigger]:not(:disabled):hover,
    button[class*="_addTab"]:not(:disabled):hover,
    button[class*="_tabClose"]:not(:disabled):hover,
    button[class*="_searchButton"]:not(:disabled):hover,
    button[class*="_button"][class*="_ghost"][class*="_sm"]:not(:disabled):not([class*="_trigger"]):hover {
      background-color: var(--dsh-ui-motion-hover);
      box-shadow:
        0 5px 16px -10px rgba(15, 23, 42, 0.22),
        inset 0 0 0 1px rgba(15, 23, 42, 0.12);
      translate: 0 -1px;
      scale: 1.07;
    }
    body[data-ds-dark-theme] button[class*="_iconButton"]:not(:disabled):hover,
    body[data-ds-dark-theme] button[data-context-menu-trigger]:not(:disabled):hover,
    body[data-ds-dark-theme] button[class*="_addTab"]:not(:disabled):hover,
    body[data-ds-dark-theme] button[class*="_tabClose"]:not(:disabled):hover,
    body[data-ds-dark-theme] button[class*="_searchButton"]:not(:disabled):hover,
    body[data-ds-dark-theme] button[class*="_button"][class*="_ghost"][class*="_sm"]:not(:disabled):not([class*="_trigger"]):hover {
      background-color: rgba(255, 255, 255, 0.08);
      box-shadow:
        0 6px 18px -10px rgba(255, 255, 255, 0.22),
        inset 0 0 0 1px rgba(255, 255, 255, 0.16);
    }
  }
  button[class*="_iconButton"]:not(:disabled):active,
  button[data-context-menu-trigger]:not(:disabled):active,
  button[class*="_addTab"]:not(:disabled):active,
  button[class*="_tabClose"]:not(:disabled):active,
  button[class*="_searchButton"]:not(:disabled):active,
  button[class*="_button"][class*="_ghost"][class*="_sm"]:not(:disabled):not([class*="_trigger"]):active {
    translate: 0 0;
    scale: 0.88;
    background-color: var(--dsh-ui-motion-active);
    transition-duration: var(--dsh-ui-motion-press);
  }

  /*
   * 9. Task disclosure — spring-loaded height, cascading rows, and a single
   * ring of light around the lead icon. The header itself stays transparent:
   * no plate, no rounded box, no shadow, no fade over the list.
   */
  button[class*="_header"]:has(> [class*="_progress"]) {
    transition:
      color var(--dsh-ui-motion-color) ease,
      scale var(--dsh-ui-motion-fast) var(--dsh-ui-motion-spring);
  }
  button[class*="_header"]:has(> [class*="_progress"]) > [class*="_lead"] {
    position: relative;
  }
  button[class*="_header"]:has(> [class*="_progress"]) > [class*="_lead"]::after {
    content: "";
    position: absolute;
    inset: -3px;
    border-radius: 50%;
    border: 1.5px solid color-mix(in srgb, var(--dsh-ui-motion-accent) 72%, transparent);
    opacity: 0;
    pointer-events: none;
  }
  button[class*="_header"]:has(> [class*="_progress"]) > [class*="_lead"] svg,
  button[class*="_header"]:has(> [class*="_progress"]) > [class*="_chevron"] svg {
    transition:
      color var(--dsh-ui-motion-color) ease,
      rotate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      filter var(--dsh-ui-motion-slow) ease;
  }
  button[class*="_header"]:has(> [class*="_progress"]) > [class*="_lead"] svg {
    transform-origin: center;
  }
  button[class*="_header"]:has(> [class*="_progress"]) > [class*="_progress"] {
    transition: color var(--dsh-ui-motion-color) ease, text-shadow var(--dsh-ui-motion-slow) ease;
  }
  button[class*="_header"]:has(> [class*="_progress"])[aria-expanded="true"] > [class*="_lead"] svg {
    color: var(--dsh-ui-motion-accent);
    animation: dsh-ui-motion-task-icon var(--dsh-ui-motion-expand) var(--dsh-ui-motion-spring);
    filter: drop-shadow(0 0 6px color-mix(in srgb, var(--dsh-ui-motion-accent) 60%, transparent));
  }
  button[class*="_header"]:has(> [class*="_progress"])[aria-expanded="true"] > [class*="_lead"]::after {
    animation: dsh-ui-motion-task-ring var(--dsh-ui-motion-expand) var(--dsh-ui-motion-ease);
  }
  button[class*="_header"]:has(> [class*="_progress"])[aria-expanded="true"] > [class*="_progress"] {
    animation: dsh-ui-motion-progress-glow var(--dsh-ui-motion-expand) var(--dsh-ui-motion-ease) both;
  }
  @keyframes dsh-ui-motion-task-icon {
    0% { rotate: -22deg; scale: 0.72; }
    42% { rotate: 14deg; scale: 1.24; }
    68% { rotate: -6deg; scale: 0.96; }
    100% { rotate: 0deg; scale: 1; }
  }
  @keyframes dsh-ui-motion-task-ring {
    0% { opacity: 0.9; scale: 0.55; }
    55% { opacity: 0.55; scale: 1.35; }
    100% { opacity: 0; scale: 1.9; }
  }
  @keyframes dsh-ui-motion-celebrate-burst {
    0% { opacity: 0.95; scale: 0.4; rotate: 0deg; }
    65% { opacity: 0.7; scale: 1.85; rotate: 24deg; }
    100% { opacity: 0; scale: 2.3; rotate: 38deg; }
  }
  .dsh-ui-motion-celebrate::before {
    content: "";
    position: absolute;
    inset: -7px;
    border-radius: 50%;
    pointer-events: none;
    background: repeating-conic-gradient(
      from 0deg,
      var(--dsh-ui-motion-accent) 0deg 8deg,
      transparent 8deg 60deg
    );
    -webkit-mask: radial-gradient(circle, transparent 48%, #000 52%, #000 78%, transparent 82%);
    mask: radial-gradient(circle, transparent 48%, #000 52%, #000 78%, transparent 82%);
    animation: dsh-ui-motion-celebrate-burst 620ms var(--dsh-ui-motion-ease) forwards;
  }
  @keyframes dsh-ui-motion-progress-glow {
    0% { color: var(--dsh-ui-motion-accent); text-shadow: 0 0 12px color-mix(in srgb, var(--dsh-ui-motion-accent) 55%, transparent); }
    65% { color: var(--dsh-ui-motion-accent); text-shadow: 0 0 7px color-mix(in srgb, var(--dsh-ui-motion-accent) 32%, transparent); }
    100% { color: var(--dsw-alias-label-secondary); text-shadow: none; }
  }
  @keyframes dsh-ui-motion-chevron-swap {
    0% { opacity: 0; rotate: -135deg; scale: 0.35; filter: blur(2px); }
    62% { opacity: 1; rotate: 12deg; scale: 1.12; filter: blur(0); }
    100% { opacity: 1; rotate: 0deg; scale: 1; filter: blur(0); }
  }
  button[class*="_header"]:has(> [class*="_progress"])[aria-expanded="true"] > [class*="_chevron"] svg,
  button[class*="_header"]:has(> [class*="_progress"])[aria-expanded="false"] > [class*="_chevron"] svg {
    animation: dsh-ui-motion-chevron-swap var(--dsh-ui-motion-slow) var(--dsh-ui-motion-settle) backwards;
  }
  @keyframes dsh-ui-motion-task-row-in {
    from { opacity: 0; translate: 0 10px; scale: 0.96; filter: blur(3px); }
    to { opacity: 1; translate: 0 0; scale: 1; filter: blur(0); }
  }
  @keyframes dsh-ui-motion-task-row-out {
    from { opacity: 1; translate: 0 0; scale: 1; filter: blur(0); }
    to { opacity: 0; translate: 0 5px; scale: 0.975; filter: blur(2px); }
  }
  button[class*="_header"]:has(> [class*="_progress"]) + ul[class*="_list"] > li {
    animation: dsh-ui-motion-task-row-in var(--dsh-ui-motion-expand) var(--dsh-ui-motion-ease) backwards;
  }
  button[class*="_header"]:has(> [class*="_progress"]) + ul[class*="_list"] > li:nth-child(2) { animation-delay: 55ms; }
  button[class*="_header"]:has(> [class*="_progress"]) + ul[class*="_list"] > li:nth-child(3) { animation-delay: 105ms; }
  button[class*="_header"]:has(> [class*="_progress"]) + ul[class*="_list"] > li:nth-child(4) { animation-delay: 150ms; }
  button[class*="_header"]:has(> [class*="_progress"]) + ul[class*="_list"] > li:nth-child(5) { animation-delay: 190ms; }
  button[class*="_header"]:has(> [class*="_progress"]) + ul[class*="_list"] > li:nth-child(6) { animation-delay: 225ms; }
  button[class*="_header"]:has(> [class*="_progress"]) + ul[class*="_list"].dsh-ui-motion-closing > li {
    animation: dsh-ui-motion-task-row-out var(--dsh-ui-motion-fast) ease-in both;
  }
  @media (hover: hover) and (pointer: fine) {
    button[class*="_header"]:has(> [class*="_progress"]):hover > [class*="_lead"] svg {
      color: var(--dsh-ui-motion-accent);
      rotate: -10deg;
      scale: 1.16;
      filter: drop-shadow(0 0 7px color-mix(in srgb, var(--dsh-ui-motion-accent) 62%, transparent));
    }
    button[class*="_header"]:has(> [class*="_progress"]):hover > [class*="_chevron"] svg {
      color: var(--dsh-ui-motion-accent);
      scale: 1.12;
    }
    button[class*="_header"]:has(> [class*="_progress"]):hover > [class*="_progress"] {
      color: var(--dsw-alias-label-secondary);
    }
  }
  button[class*="_header"]:has(> [class*="_progress"]):active,
  button[class*="_header"]:has(> [class*="_progress"]):hover:active {
    scale: 0.97;
    transition-duration: var(--dsh-ui-motion-press);
  }
  button[class*="_header"]:has(> [class*="_progress"]):active > [class*="_lead"] svg,
  button[class*="_header"]:has(> [class*="_progress"]):hover:active > [class*="_lead"] svg {
    rotate: 0deg;
    scale: 0.88;
    transition-duration: var(--dsh-ui-motion-press);
  }

  /* Account trigger: the avatar floats, tilts, and glows; the open state breathes. */
  button[aria-haspopup="menu"]:has(> [class*="_avatar"]) {
    transition:
      color var(--dsh-ui-motion-color) ease,
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      box-shadow var(--dsh-ui-motion-slow) var(--dsh-ui-motion-ease),
      translate var(--dsh-ui-motion-base) var(--dsh-ui-motion-settle),
      scale var(--dsh-ui-motion-fast) var(--dsh-ui-motion-ease);
  }
  button[aria-haspopup="menu"]:has(> [class*="_avatar"]) > [class*="_avatar"] {
    transform-origin: center;
    transition:
      color var(--dsh-ui-motion-color) ease,
      rotate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      box-shadow var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }
  button[aria-haspopup="menu"]:has(> [class*="_avatar"]):focus-visible {
    background-color: var(--dsh-ui-motion-hover);
  }
  @media (hover: hover) and (pointer: fine) {
    button[aria-haspopup="menu"]:has(> [class*="_avatar"]):not(:disabled):hover {
      background-color: var(--dsh-ui-motion-hover);
      box-shadow:
        inset 0 0 0 1px rgba(15, 23, 42, 0.11),
        0 8px 20px -14px rgba(15, 23, 42, 0.22);
      translate: 0 -1px;
    }
    button[aria-haspopup="menu"]:has(> [class*="_avatar"]):not(:disabled):hover > [class*="_avatar"] {
      rotate: -5deg;
      scale: 1.1;
      box-shadow:
        0 0 0 1.5px rgba(15, 23, 42, 0.22),
        0 6px 16px -6px rgba(15, 23, 42, 0.28);
    }
    body[data-ds-dark-theme] button[aria-haspopup="menu"]:has(> [class*="_avatar"]):not(:disabled):hover > [class*="_avatar"] {
      box-shadow:
        0 0 0 1.5px rgba(255, 255, 255, 0.52),
        0 6px 18px -6px rgba(255, 255, 255, 0.24);
    }
  }
  button[aria-haspopup="menu"]:has(> [class*="_avatar"])[aria-expanded="true"] {
    background-color: var(--dsh-ui-motion-hover);
    box-shadow: inset 0 0 0 1px var(--dsh-ui-motion-glass-rim, rgba(15, 23, 42, 0.14));
  }
  button[aria-haspopup="menu"]:has(> [class*="_avatar"])[aria-expanded="true"] > [class*="_avatar"] {
    rotate: 0deg;
    scale: 1.07;
    animation: dsh-ui-motion-avatar-breathe 2200ms ease-in-out infinite;
  }
  @keyframes dsh-ui-motion-avatar-breathe {
    0%, 100% {
      box-shadow:
        0 0 0 1.5px color-mix(in srgb, var(--dsh-ui-motion-ink) 38%, transparent),
        0 0 0 5px color-mix(in srgb, var(--dsh-ui-motion-ink) 10%, transparent),
        0 8px 18px -6px rgba(15, 23, 42, 0.28);
    }
    50% {
      box-shadow:
        0 0 0 1.5px color-mix(in srgb, var(--dsh-ui-motion-ink) 52%, transparent),
        0 0 0 10px transparent,
        0 10px 24px -6px rgba(15, 23, 42, 0.2);
    }
  }
  button[aria-haspopup="menu"]:has(> [class*="_avatar"]):not(:disabled):active,
  button[aria-haspopup="menu"]:has(> [class*="_avatar"]):not(:disabled):hover:active {
    translate: 0 0;
    scale: 0.97;
    transition-duration: var(--dsh-ui-motion-press);
  }
  button[aria-haspopup="menu"]:has(> [class*="_avatar"]):not(:disabled):active > [class*="_avatar"],
  button[aria-haspopup="menu"]:has(> [class*="_avatar"]):not(:disabled):hover:active > [class*="_avatar"] {
    rotate: 0deg;
    scale: 0.92;
    transition-duration: var(--dsh-ui-motion-press);
  }

  /*
   * 10. Menus: spring the CONTENT in from its anchor and cascade its rows.
   * Never animate opacity/filter on [role="menu"] itself: DSH's context-menu
   * engine owns the translucent material surface and its backdrop-filter.
   * Putting our filter/opacity on that ancestor double-faded the material and
   * broke the frosted background. Animate the presentation viewport inside
   * the material instead, leaving the surface and its phase entirely native.
   */
  [role="menu"][data-anchor-side] > [role="presentation"] {
    transform-origin: var(--dsh-ui-motion-menu-origin, center);
  }
  [role="menu"] > [role="presentation"] {
    animation: dsh-ui-motion-menu-in var(--dsh-ui-motion-reveal) cubic-bezier(0.22, 1.32, 0.36, 1) backwards;
  }
  [role="menu"][data-menu-phase="dismiss"] > [role="presentation"] {
    animation: dsh-ui-motion-menu-out var(--dsh-menu-dismiss, var(--dsh-ui-motion-fast)) ease-in both;
  }
  [role="menu"][data-menu-phase="replace"] > [role="presentation"] {
    animation: dsh-ui-motion-menu-out var(--dsh-menu-replace, var(--dsh-ui-motion-fast)) ease-in both;
  }
  [role="menu"][data-anchor-side="top"] {
    --dsh-ui-motion-menu-origin: bottom left;
    --dsh-ui-motion-menu-x: 0px;
    --dsh-ui-motion-menu-y: 10px;
  }
  [role="menu"][data-anchor-side="top"][data-anchor-align="center"] { --dsh-ui-motion-menu-origin: bottom center; }
  [role="menu"][data-anchor-side="top"][data-anchor-align="end"] { --dsh-ui-motion-menu-origin: bottom right; }
  [role="menu"][data-anchor-side="bottom"] {
    --dsh-ui-motion-menu-origin: top left;
    --dsh-ui-motion-menu-x: 0px;
    --dsh-ui-motion-menu-y: -10px;
  }
  [role="menu"][data-anchor-side="bottom"][data-anchor-align="center"] { --dsh-ui-motion-menu-origin: top center; }
  [role="menu"][data-anchor-side="bottom"][data-anchor-align="end"] { --dsh-ui-motion-menu-origin: top right; }
  [role="menu"][data-anchor-side="left"] {
    --dsh-ui-motion-menu-origin: right top;
    --dsh-ui-motion-menu-x: 10px;
    --dsh-ui-motion-menu-y: 0px;
  }
  [role="menu"][data-anchor-side="left"][data-anchor-align="center"] { --dsh-ui-motion-menu-origin: right center; }
  [role="menu"][data-anchor-side="left"][data-anchor-align="end"] { --dsh-ui-motion-menu-origin: right bottom; }
  [role="menu"][data-anchor-side="right"] {
    --dsh-ui-motion-menu-origin: left top;
    --dsh-ui-motion-menu-x: -10px;
    --dsh-ui-motion-menu-y: 0px;
  }
  [role="menu"][data-anchor-side="right"][data-anchor-align="center"] { --dsh-ui-motion-menu-origin: left center; }
  [role="menu"][data-anchor-side="right"][data-anchor-align="end"] { --dsh-ui-motion-menu-origin: left bottom; }
  @keyframes dsh-ui-motion-menu-in {
    0% {
      opacity: 0;
      transform: translate3d(var(--dsh-ui-motion-menu-x, 0px), var(--dsh-ui-motion-menu-y, 10px), 0) scale(0.92);
      filter: blur(5px);
    }
    58% { opacity: 1; filter: blur(0); }
    100% {
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
      filter: blur(0);
    }
  }
  @keyframes dsh-ui-motion-menu-out {
    from { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0); }
    to {
      opacity: 0;
      transform: translate3d(
        calc(var(--dsh-ui-motion-menu-x, 0px) * 0.5),
        calc(var(--dsh-ui-motion-menu-y, 10px) * 0.5),
        0
      ) scale(0.95);
      filter: blur(3px);
    }
  }
  @keyframes dsh-ui-motion-menu-row {
    from { opacity: 0; translate: 0 8px; scale: 0.965; filter: blur(3px); }
    to { opacity: 1; translate: 0 0; scale: 1; filter: blur(0); }
  }
  [role="menuitem"]:not([aria-disabled="true"]):not(:disabled) {
    transition:
      color var(--dsh-ui-motion-color) ease,
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      translate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      scale var(--dsh-ui-motion-fast) var(--dsh-ui-motion-spring);
  }
  [role="menu"] [role="menuitem"]:not([aria-disabled="true"]):not(:disabled) {
    animation: dsh-ui-motion-menu-row var(--dsh-ui-motion-reveal) var(--dsh-ui-motion-ease) backwards;
  }
  [role="menu"] [role="presentation"] > *:nth-child(2) [role="menuitem"] { animation-delay: 24ms; }
  [role="menu"] [role="presentation"] > *:nth-child(3) [role="menuitem"] { animation-delay: 48ms; }
  [role="menu"] [role="presentation"] > *:nth-child(4) [role="menuitem"] { animation-delay: 72ms; }
  [role="menu"] [role="presentation"] > *:nth-child(5) [role="menuitem"] { animation-delay: 96ms; }
  [role="menu"] [role="presentation"] > *:nth-child(6) [role="menuitem"] { animation-delay: 120ms; }
  [role="menu"] [role="presentation"] > *:nth-child(7) [role="menuitem"] { animation-delay: 144ms; }
  [role="menu"] [role="presentation"] > *:nth-child(8) [role="menuitem"] { animation-delay: 168ms; }
  [role="menu"] [role="menuitem"]:nth-child(2) { animation-delay: 24ms; }
  [role="menu"] [role="menuitem"]:nth-child(3) { animation-delay: 48ms; }
  [role="menu"] [role="menuitem"]:nth-child(4) { animation-delay: 72ms; }
  [role="menu"] [role="menuitem"]:nth-child(5) { animation-delay: 96ms; }
  [role="menu"] [role="menuitem"]:nth-child(6) { animation-delay: 120ms; }
  [role="menu"] [role="menuitem"]:nth-child(7) { animation-delay: 144ms; }
  [role="menu"] [role="menuitem"]:nth-child(8) { animation-delay: 168ms; }
  [role="menuitem"]:not([aria-disabled="true"]):not(:disabled):not([class*="_danger"]) > [class*="_itemIcon"] svg {
    transition:
      color var(--dsh-ui-motion-color) ease,
      rotate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      filter var(--dsh-ui-motion-slow) ease;
  }
  @media (hover: hover) and (pointer: fine) {
    [role="menuitem"]:not([aria-disabled="true"]):not(:disabled):not([class*="_danger"]):hover {
      translate: 2px 0;
    }
    [role="menuitem"]:not([aria-disabled="true"]):not(:disabled):not([class*="_danger"]):hover > [class*="_itemIcon"] svg {
      color: var(--dsh-ui-motion-accent);
      rotate: -6deg;
      scale: 1.16;
      filter: drop-shadow(0 0 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 62%, transparent));
    }
  }
  [role="menuitem"]:not([aria-disabled="true"]):not(:disabled):not([class*="_danger"]):active,
  [role="menuitem"]:not([aria-disabled="true"]):not(:disabled):not([class*="_danger"]):hover:active {
    translate: 1px 0;
    scale: 0.975;
    transition-duration: var(--dsh-ui-motion-press);
  }

  /*
   * 11. Right session-panel details: a soft spring-open with content settling
   * through focus. Height remains real; no painted card is introduced.
   */
  section:has(button[data-section-collapse]) > [class*="_body"] {
    interpolate-size: allow-keywords;
    overflow: clip;
    height: auto;
    opacity: 1;
    visibility: visible;
    transition:
      height var(--dsh-ui-motion-slow) var(--dsh-ui-motion-settle),
      opacity var(--dsh-ui-motion-reveal) ease,
      visibility 0s linear 0s;
  }
  section[data-section-collapsed]:has(button[data-section-collapse]) > [class*="_body"] {
    display: block !important;
    height: 0;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition:
      height var(--dsh-ui-motion-base) cubic-bezier(0.4, 0, 0.2, 1),
      opacity var(--dsh-ui-motion-fast) ease,
      visibility 0s linear var(--dsh-ui-motion-base);
  }
  @keyframes dsh-ui-motion-fold-content {
    from { opacity: 0; translate: 0 8px; filter: blur(4px); }
    to { opacity: 1; translate: 0 0; filter: blur(0); }
  }
  section:not([data-section-collapsed]):has(button[data-section-collapse]) > [class*="_body"] > * {
    animation: dsh-ui-motion-fold-content var(--dsh-ui-motion-slow) var(--dsh-ui-motion-ease) backwards;
  }
  section:has(button[data-section-collapse]) > [class*="_head"] [data-section-fold-icon] {
    transition:
      color var(--dsh-ui-motion-color) ease,
      rotate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      filter var(--dsh-ui-motion-slow) ease;
  }
  button[data-section-collapse] {
    transition:
      color var(--dsh-ui-motion-color) ease,
      scale var(--dsh-ui-motion-fast) var(--dsh-ui-motion-spring);
  }
  button[data-section-collapse]:active {
    scale: 0.94;
    transition-duration: var(--dsh-ui-motion-press);
  }
  @media (hover: hover) and (pointer: fine) {
    button[data-section-collapse]:hover {
      color: var(--dsh-ui-motion-accent);
    }
    section:has(button[data-section-collapse]:hover) > [class*="_head"] [data-section-fold-icon] {
      color: var(--dsh-ui-motion-accent);
      rotate: -10deg;
      scale: 1.14;
      filter: drop-shadow(0 0 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 58%, transparent));
    }
  }

  /* 12. Conversation & code craft: code shimmer, disclosures, prose links & tables. */
  ::selection {
    background: color-mix(in srgb, var(--dsh-ui-motion-accent) 24%, transparent);
  }
  pre {
    transition:
      border-color var(--dsh-ui-motion-base) ease,
      box-shadow var(--dsh-ui-motion-slow) var(--dsh-ui-motion-ease);
  }
  @media (hover: hover) and (pointer: fine) {
    pre:hover {
      border-color: rgba(15, 23, 42, 0.18);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.52),
        0 14px 32px -18px rgba(15, 23, 42, 0.24);
    }
  }
  @keyframes dsh-ui-motion-copy-flash {
    0% {
      box-shadow:
        inset 0 0 0 1.5px color-mix(in srgb, var(--dsh-ui-motion-accent) 85%, #ffffff),
        0 0 24px -4px color-mix(in srgb, var(--dsh-ui-motion-accent) 72%, transparent);
    }
    100% {
      box-shadow:
        inset 0 0 0 1px transparent,
        0 0 0 0 transparent;
    }
  }
  .dsh-ui-motion-copy-flash {
    animation: dsh-ui-motion-copy-flash 460ms var(--dsh-ui-motion-ease);
  }
  details {
    interpolate-size: allow-keywords;
  }
  details::details-content {
    block-size: 0;
    opacity: 0;
    overflow: clip;
    transition:
      block-size var(--dsh-ui-motion-slow) var(--dsh-ui-motion-settle),
      opacity var(--dsh-ui-motion-reveal) ease,
      content-visibility var(--dsh-ui-motion-slow) allow-discrete;
  }
  details[open]::details-content {
    block-size: auto;
    opacity: 1;
  }
  details > summary {
    cursor: pointer;
  }
  details > summary svg {
    transition:
      color var(--dsh-ui-motion-color) ease,
      rotate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring),
      scale var(--dsh-ui-motion-base) var(--dsh-ui-motion-spring);
  }
  @media (hover: hover) and (pointer: fine) {
    details > summary:hover {
      color: var(--dsh-ui-motion-accent);
      translate: 2px 0;
    }
    details > summary:hover svg {
      color: var(--dsh-ui-motion-accent);
      scale: 1.12;
    }
  }
  details > summary:active {
    scale: 0.985;
    transition-duration: var(--dsh-ui-motion-press);
  }
  :where(p, li, td, th, blockquote, dd) a[href]:not([role]) {
    background-image: linear-gradient(
      90deg,
      var(--dsh-ui-motion-accent),
      color-mix(in srgb, var(--dsh-ui-motion-accent) 45%, transparent)
    );
    background-repeat: no-repeat;
    background-position: left bottom;
    background-size: 0% 1.5px;
    transition:
      color var(--dsh-ui-motion-color) ease,
      background-size var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }
  @media (hover: hover) and (pointer: fine) {
    :where(p, li, td, th, blockquote, dd) a[href]:not([role]):hover {
      color: var(--dsh-ui-motion-accent);
      background-size: 100% 1.5px;
    }
  }
  table tbody tr {
    transition:
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      box-shadow var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }
  @media (hover: hover) and (pointer: fine) {
    table tbody tr:hover {
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 6%, var(--dsh-ui-motion-hover));
      box-shadow: inset 2px 0 0 var(--dsh-ui-motion-accent);
    }
  }
  blockquote {
    transition:
      border-color var(--dsh-ui-motion-base) ease,
      box-shadow var(--dsh-ui-motion-slow) var(--dsh-ui-motion-ease);
  }
  @media (hover: hover) and (pointer: fine) {
    blockquote:hover {
      border-color: var(--dsh-ui-motion-accent);
      box-shadow: inset 3px 0 14px -8px color-mix(in srgb, var(--dsh-ui-motion-accent) 65%, transparent);
    }
  }

  /* 13. Dialogs, toasts, and form controls across settings & plugins. */
  @keyframes dsh-ui-motion-dialog-in {
    from {
      opacity: 0;
      translate: 0 8px;
      scale: 0.955;
      filter: blur(4px);
    }
    to {
      opacity: 1;
      translate: 0 0;
      scale: 1;
      filter: blur(0);
    }
  }
  @keyframes dsh-ui-motion-backdrop-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes dsh-ui-motion-toast-in {
    from {
      opacity: 0;
      translate: 0 10px;
      scale: 0.96;
      filter: blur(3px);
    }
    to {
      opacity: 1;
      translate: 0 0;
      scale: 1;
      filter: blur(0);
    }
  }
  [role="dialog"],
  [aria-modal="true"],
  dialog[open] {
    animation: dsh-ui-motion-dialog-in var(--dsh-ui-motion-reveal) var(--dsh-ui-motion-settle) backwards;
  }
  dialog[open]::backdrop {
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    animation: dsh-ui-motion-backdrop-in var(--dsh-ui-motion-base) ease backwards;
  }
  [role="alert"],
  [role="status"]:not(:empty) {
    animation: dsh-ui-motion-toast-in var(--dsh-ui-motion-reveal) var(--dsh-ui-motion-settle) backwards;
  }
  :where(
    input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="hidden"]),
    textarea,
    select
  ):not(:disabled) {
    transition:
      border-color var(--dsh-ui-motion-color) ease,
      box-shadow var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      background-color var(--dsh-ui-motion-base) ease;
  }
  :where(
    input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="hidden"]),
    textarea,
    select
  ):not(:disabled):focus-visible {
    border-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 68%, transparent);
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--dsh-ui-motion-accent) 18%, transparent),
      0 4px 16px -8px color-mix(in srgb, var(--dsh-ui-motion-accent) 42%, transparent);
  }
  [data-composer-card] :where(textarea, input):focus-visible {
    box-shadow: none;
  }
  [role="switch"]:not(.dsh-ui-motion-dial):not([aria-disabled="true"]),
  input[type="checkbox"]:not(:disabled),
  input[type="radio"]:not(:disabled) {
    transition:
      background-color var(--dsh-ui-motion-color) ease,
      border-color var(--dsh-ui-motion-color) ease,
      box-shadow var(--dsh-ui-motion-base) ease,
      scale var(--dsh-ui-motion-fast) var(--dsh-ui-motion-spring);
  }
  @media (hover: hover) and (pointer: fine) {
    [role="switch"]:not(.dsh-ui-motion-dial):not([aria-disabled="true"]):hover,
    input[type="checkbox"]:not(:disabled):hover,
    input[type="radio"]:not(:disabled):hover {
      scale: 1.04;
    }
    [role="option"]:not([aria-disabled="true"]):hover {
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 8%, var(--dsh-ui-motion-hover));
      translate: 2px 0;
    }
  }
  [role="switch"]:not(.dsh-ui-motion-dial):not([aria-disabled="true"]):active,
  input[type="checkbox"]:not(:disabled):active,
  input[type="radio"]:not(:disabled):active {
    scale: 0.92;
    transition-duration: var(--dsh-ui-motion-press);
  }
  [role="option"]:not([aria-disabled="true"]):active {
    scale: 0.985;
    transition-duration: var(--dsh-ui-motion-press);
  }
  :where(button:not(:disabled):not(.dsh-ui-motion-dial)):active {
    scale: 0.97;
    transition-duration: var(--dsh-ui-motion-press);
  }

  /* 14. Desktop chrome: slim floating scrollbars, resize glow, focus ring, click ripple. */
  ::-webkit-scrollbar {
    width: 7px;
    height: 7px;
  }
  ::-webkit-scrollbar-track,
  ::-webkit-scrollbar-corner {
    background: transparent;
  }
  ::-webkit-scrollbar-thumb {
    border: 2px solid transparent;
    border-radius: 999px;
    background-clip: content-box;
    background-color: color-mix(in srgb, var(--dsh-ui-motion-ink) 18%, transparent);
  }
  ::-webkit-scrollbar-thumb:hover {
    background-color: color-mix(in srgb, var(--dsh-ui-motion-ink) 34%, transparent);
  }
  ::-webkit-scrollbar-thumb:active {
    background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 56%, transparent);
  }
  [role="separator"][aria-orientation="vertical"],
  [data-resize-handle],
  [class*="_resizer"],
  [class*="_splitter"] {
    transition:
      background-color var(--dsh-ui-motion-base) ease,
      box-shadow var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }
  @media (hover: hover) and (pointer: fine) {
    [role="separator"][aria-orientation="vertical"]:hover,
    [data-resize-handle]:hover,
    [class*="_resizer"]:hover,
    [class*="_splitter"]:hover {
      background: linear-gradient(
        180deg,
        transparent 16%,
        var(--dsh-ui-motion-accent) 50%,
        transparent 84%
      ) center / 2px 100% no-repeat;
      box-shadow: 0 0 12px color-mix(in srgb, var(--dsh-ui-motion-accent) 62%, transparent);
    }
  }
  [role="separator"][aria-orientation="vertical"]:active,
  [data-resize-handle]:active,
  [class*="_resizer"]:active,
  [class*="_splitter"]:active {
    background: linear-gradient(
      180deg,
      transparent 8%,
      var(--dsh-ui-motion-accent) 50%,
      transparent 92%
    ) center / 2.5px 100% no-repeat;
    box-shadow: 0 0 16px color-mix(in srgb, var(--dsh-ui-motion-accent) 82%, transparent);
  }
  :where(
    button,
    a[href],
    summary,
    [role="button"],
    [role="menuitem"],
    [role="option"],
    [role="switch"],
    [role="checkbox"],
    [role="radio"],
    [tabindex]:not([tabindex="-1"])
  ):not(.dsh-ui-motion-dial):focus-visible {
    outline: 1.5px solid rgba(15, 23, 42, 0.44);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px rgba(148, 163, 184, 0.24);
  }
  body[data-ds-dark-theme] :where(
    button,
    a[href],
    summary,
    [role="button"],
    [role="menuitem"],
    [role="option"],
    [role="switch"],
    [role="checkbox"],
    [role="radio"],
    [tabindex]:not([tabindex="-1"])
  ):not(.dsh-ui-motion-dial):focus-visible {
    outline: 1.5px solid rgba(255, 255, 255, 0.78);
    outline-offset: 2px;
    box-shadow: 0 0 12px -2px rgba(255, 255, 255, 0.34);
  }
  .dsh-ui-motion-ripple {
    position: fixed;
    width: 96px;
    height: 96px;
    margin: -48px 0 0 -48px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 2147482999;
    background: radial-gradient(
      circle,
      rgba(255, 255, 255, 0.62) 0%,
      rgba(255, 255, 255, 0.28) 34%,
      rgba(255, 255, 255, 0.08) 60%,
      transparent 78%
    );
    will-change: transform, opacity;
  }
  .dsh-ui-motion-ripple::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 38px;
    height: 38px;
    margin: -19px 0 0 -19px;
    border-radius: 50%;
    pointer-events: none;
    background: radial-gradient(
      circle,
      rgba(255, 255, 255, 0.94) 0%,
      rgba(255, 255, 255, 0.42) 46%,
      transparent 78%
    );
  }

  /* 15. Overhead silver-white skylight veil gliding with pointer X, breathing during AI streaming. */
  .dsh-ui-motion-ambient {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 64px;
    overflow: hidden;
    pointer-events: none;
    z-index: 2147482998;
    opacity: 0.58;
    -webkit-mask-image: linear-gradient(
      90deg,
      #000 0%,
      #000 calc(100% - var(--dsh-ui-motion-wco-right, 0px) - 120px),
      transparent calc(100% - var(--dsh-ui-motion-wco-right, 0px) - 8px),
      transparent 100%
    );
    mask-image: linear-gradient(
      90deg,
      #000 0%,
      #000 calc(100% - var(--dsh-ui-motion-wco-right, 0px) - 120px),
      transparent calc(100% - var(--dsh-ui-motion-wco-right, 0px) - 8px),
      transparent 100%
    );
    transition: opacity 420ms var(--dsh-ui-motion-ease);
  }
  .dsh-ui-motion-ambient::before {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(
        90deg,
        transparent 6%,
        rgba(148, 163, 184, 0.24) 32%,
        rgba(255, 255, 255, 0.82) 50%,
        rgba(148, 163, 184, 0.24) 68%,
        transparent 94%
      ) top / 100% 1px no-repeat,
      radial-gradient(
        38% 100% at 50% 0%,
        rgba(148, 163, 184, 0.12) 0%,
        transparent 100%
      );
    transform: translate3d(calc(var(--dsh-ui-motion-ambient-x, 50%) - 50%), 0, 0);
    will-change: transform;
  }
  body[data-ds-dark-theme] .dsh-ui-motion-ambient {
    opacity: 0.82;
  }
  body[data-ds-dark-theme] .dsh-ui-motion-ambient::before {
    background:
      linear-gradient(
        90deg,
        transparent 6%,
        rgba(255, 255, 255, 0.16) 32%,
        rgba(255, 255, 255, 0.72) 50%,
        rgba(255, 255, 255, 0.16) 68%,
        transparent 94%
      ) top / 100% 1px no-repeat,
      radial-gradient(
        38% 100% at 50% 0%,
        rgba(255, 255, 255, 0.11) 0%,
        rgba(255, 255, 255, 0.03) 52%,
        transparent 100%
      );
  }
  html[data-dsh-ui-motion-light="weak"] .dsh-ui-motion-ambient {
    opacity: 0.4;
  }
  html[data-dsh-ui-motion-light="strong"] .dsh-ui-motion-ambient {
    height: 82px;
    opacity: 0.96;
  }
  @keyframes dsh-ui-motion-aurora-breathe {
    0%, 100% { opacity: 0.68; }
    50% { opacity: 1; }
  }
  body:has(
    [data-composer-card][data-streaming="true"],
    [data-composer-card] button[data-state="stop"],
    [data-composer-card] button[aria-label*="Stop" i],
    [data-composer-card] button[aria-label*="停止"]
  ) .dsh-ui-motion-ambient {
    animation: dsh-ui-motion-aurora-breathe 3.2s ease-in-out infinite;
  }

  /*
   * 16. Immersive Light Sense — HarmonyOS Frosted Crystal Optics.
   * Pure achromatic physical light scattered inside smoked/frosted glass with
   * razor-sharp 1px–1.5px pure-white total-internal-reflection bevel rims.
   */
  :root,
  html[data-dsh-ui-motion-light="balanced"] {
    --dsh-ui-motion-light-radius: 176px;
    --dsh-ui-motion-rim-radius: 152px;
    --dsh-ui-motion-press-radius: 184px;
    --dsh-ui-motion-rim-width: 1px;
    --dsh-ui-motion-surface-opacity: 0.78;
    --dsh-ui-motion-rim-opacity: 0.88;
    --dsh-ui-motion-prox-opacity: 0.72;
    --dsh-ui-motion-press-opacity: 0.92;
  }
  html[data-dsh-ui-motion-light="weak"] {
    --dsh-ui-motion-light-radius: 128px;
    --dsh-ui-motion-rim-radius: 108px;
    --dsh-ui-motion-press-radius: 136px;
    --dsh-ui-motion-rim-width: 1px;
    --dsh-ui-motion-surface-opacity: 0.45;
    --dsh-ui-motion-rim-opacity: 0.56;
    --dsh-ui-motion-prox-opacity: 0;
    --dsh-ui-motion-press-opacity: 0.68;
  }
  html[data-dsh-ui-motion-light="strong"] {
    --dsh-ui-motion-light-radius: 236px;
    --dsh-ui-motion-rim-radius: 204px;
    --dsh-ui-motion-press-radius: 248px;
    --dsh-ui-motion-rim-width: 1.5px;
    --dsh-ui-motion-surface-opacity: 1;
    --dsh-ui-motion-rim-opacity: 1;
    --dsh-ui-motion-prox-opacity: 0.96;
    --dsh-ui-motion-press-opacity: 1;
  }
  body {
    --dsh-ui-motion-specular-core: #ffffff;
    --dsh-ui-motion-specular-mid: rgba(148, 163, 184, 0.58);
    --dsh-ui-motion-diffuse-core: rgba(255, 255, 255, 0.96);
    --dsh-ui-motion-diffuse-tint: rgba(203, 213, 225, 0.44);
    --dsh-ui-motion-press-core: #ffffff;
    --dsh-ui-motion-press-mid: rgba(226, 232, 240, 0.78);
    --dsh-ui-motion-press-edge: rgba(148, 163, 184, 0.24);
    --dsh-ui-motion-glass-bg: rgba(241, 245, 249, 0.72);
    --dsh-ui-motion-glass-rim: rgba(15, 23, 42, 0.11);
  }
  body[data-ds-dark-theme] {
    --dsh-ui-motion-specular-core: #ffffff;
    --dsh-ui-motion-specular-mid: rgba(255, 255, 255, 0.56);
    --dsh-ui-motion-diffuse-core: rgba(255, 255, 255, 0.36);
    --dsh-ui-motion-diffuse-tint: rgba(255, 255, 255, 0.14);
    --dsh-ui-motion-press-core: rgba(255, 255, 255, 0.68);
    --dsh-ui-motion-press-mid: rgba(255, 255, 255, 0.36);
    --dsh-ui-motion-press-edge: rgba(255, 255, 255, 0.12);
    --dsh-ui-motion-glass-bg: rgba(42, 44, 50, 0.58);
    --dsh-ui-motion-glass-rim: rgba(255, 255, 255, 0.16);
  }
  html[data-dsh-ui-motion-light="strong"] body[data-ds-dark-theme] {
    --dsh-ui-motion-diffuse-core: rgba(255, 255, 255, 0.44);
    --dsh-ui-motion-diffuse-tint: rgba(255, 255, 255, 0.18);
    --dsh-ui-motion-press-core: rgba(255, 255, 255, 0.78);
    --dsh-ui-motion-press-mid: rgba(255, 255, 255, 0.44);
  }

  /* Smoked / frosted crystal surfaces with crisp 1px silver glass perimeter. */
  [data-composer-card],
  [role="dialog"] {
    backdrop-filter: blur(24px) saturate(1.35);
    -webkit-backdrop-filter: blur(24px) saturate(1.35);
  }
  [data-composer-card],
  pre,
  [role="dialog"] {
    background: var(--dsh-ui-motion-glass-bg);
    border-color: var(--dsh-ui-motion-glass-rim);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.42),
      0 10px 28px -16px rgba(15, 23, 42, 0.18);
  }
  body[data-ds-dark-theme] [data-composer-card],
  body[data-ds-dark-theme] pre,
  body[data-ds-dark-theme] [role="dialog"] {
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.16),
      inset 0 -1px 0 rgba(255, 255, 255, 0.06),
      0 14px 36px -14px rgba(0, 0, 0, 0.56);
  }
  body [data-composer-card] {
    background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, var(--dsh-ui-motion-glass-bg)) 68%, var(--dsh-ui-motion-glass-bg));
    box-shadow: inset 0 1px 0 rgba(255,255,255,.58), 0 2px 5px rgba(18,39,74,.04), 0 12px 30px -14px rgba(18,39,74,.16);
  }
  body [data-composer-card]:focus-within,
  body[data-ds-dark-theme] [data-composer-card]:focus-within {
    border-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 58%, var(--dsh-ui-motion-glass-rim));
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--dsh-ui-motion-accent) 10%, transparent),
      0 14px 32px -16px rgba(15, 23, 42, 0.28);
  }
  /* Pure crystal-white + cool ice-silver AI streaming conic beam. */
  [data-composer-card]::after {
    z-index: 2;
    padding: 1.5px;
    background: conic-gradient(
      from var(--dsh-ui-motion-angle),
      transparent 0deg,
      rgba(255, 255, 255, 0.22) 110deg,
      #ffffff 172deg,
      color-mix(in srgb, var(--dsh-ui-motion-accent) 48%, #ffffff) 216deg,
      rgba(255, 255, 255, 0.18) 268deg,
      transparent 316deg
    );
  }
  [data-composer-card]:focus-within::after {
    opacity: 0.56;
  }
  [data-composer-card][data-streaming="true"]::after,
  [data-composer-card]:has(button[class*="_primary"][data-state="stop"])::after,
  [data-composer-card]:has(button[class*="_primary"][aria-label*="Stop" i])::after,
  [data-composer-card]:has(button[class*="_primary"][aria-label*="停止"])::after {
    opacity: 1;
    filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.45));
  }

  /* Optical stacking contexts (popover retains position: fixed in THEME_CSS; compact controls use 0-specificity :where so DSH position: absolute stays intact). */
  [role="treeitem"][data-row-key],
  li[data-files-entry] > div:first-child:has(> button),
  pre,
  [data-composer-card],
  [data-conversation-tabs] [role="tab"],
  [role="menuitem"]:not([aria-disabled="true"]):not(:disabled) {
    position: relative;
    isolation: isolate;
  }
  :where(
    button[class*="_iconButton"]:not(:disabled),
    button[data-context-menu-trigger]:not(:disabled),
    button[class*="_addTab"]:not(:disabled),
    button[class*="_tabClose"]:not(:disabled),
    button[class*="_searchButton"]:not(:disabled),
    button[class*="_button"][class*="_ghost"][class*="_sm"]:not(:disabled):not([class*="_trigger"])
  ) {
    position: relative;
    isolation: isolate;
  }

  /* Layer 1: Internal frosted-glass Gaussian white light scattering (clipped cleanly to radius). */
${selList([...OPTICAL_DUAL_SURFACES, OPTICAL_SINGLE_CONTROLS[1]], '::before')} {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      var(--dsh-ui-motion-light-radius, 176px) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
      var(--dsh-ui-motion-diffuse-core) 0%,
      var(--dsh-ui-motion-diffuse-tint) 36%,
      transparent 76%
    );
    transition: opacity var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }
  [data-composer-card] button[class*="_primary"]::before {
    z-index: 0;
    background: radial-gradient(
      110px circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
      rgba(255, 255, 255, 0.34) 0%,
      rgba(255, 255, 255, 0.12) 44%,
      transparent 76%
    );
  }
  [data-composer-card] button[class*="_primary"]:not(:disabled):hover {
    text-shadow: 0 1px 3px rgba(9, 14, 25, 0.42);
  }
  [data-conversation-tabs] [role="tab"]::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background:
      radial-gradient(
        var(--dsh-ui-motion-rim-radius, 152px) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
        var(--dsh-ui-motion-specular-core) 0%,
        var(--dsh-ui-motion-specular-mid) 36%,
        transparent 74%
      ) top / 100% var(--dsh-ui-motion-rim-width, 1px) no-repeat,
      radial-gradient(
        var(--dsh-ui-motion-light-radius, 176px) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
        var(--dsh-ui-motion-diffuse-core) 0%,
        var(--dsh-ui-motion-diffuse-tint) 38%,
        transparent 76%
      );
    transition: opacity var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }

  /* Layer 2: Razor-sharp 1px–1.5px pure-white crystal total-internal-reflection bevel rim. */
${selList(OPTICAL_DUAL_SURFACES, '::after')},
  [data-composer-card]::before {
    content: "";
    position: absolute;
    inset: 0;
    padding: var(--dsh-ui-motion-rim-width, 1px);
    z-index: 1;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      var(--dsh-ui-motion-rim-radius, 152px) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
      var(--dsh-ui-motion-specular-core) 0%,
      var(--dsh-ui-motion-specular-mid) 34%,
      rgba(255, 255, 255, 0.14) 58%,
      transparent 80%
    );
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    mask-composite: exclude;
    transition: opacity var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }
  [data-composer-card] button[class*="_primary"]::after {
    background: radial-gradient(
      var(--dsh-ui-motion-rim-radius, 152px) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
      #ffffff 0%,
      rgba(255, 255, 255, 0.68) 38%,
      transparent 78%
    );
  }

  @media (hover: hover) and (pointer: fine) {
${selList([...OPTICAL_DUAL_SURFACES_ENABLED, ...OPTICAL_SINGLE_CONTROLS], ':hover::before', '    ')} {
      opacity: var(--dsh-ui-motion-surface-opacity, 0.78);
      transition-duration: var(--dsh-ui-motion-fast);
    }
${selList(OPTICAL_DUAL_SURFACES_ENABLED, ':hover::after', '    ')},
    [data-composer-card]:hover::before {
      opacity: var(--dsh-ui-motion-rim-opacity, 0.88);
      transition-duration: var(--dsh-ui-motion-fast);
    }
    body[data-ds-dark-theme] button[class*="_panelRow"]:not(:disabled):not([aria-current]:not([aria-current="false"])):not([data-dsh-ui-motion-press-flash="1"]):hover,
    body[data-ds-dark-theme] [role="treeitem"][data-row-key]:not([data-row-key^="session:"][aria-selected="true"]):not([data-dsh-ui-motion-press-flash="1"]):hover,
    body[data-ds-dark-theme] li[data-files-entry] > div:first-child:has(> button):not(:has(> button[aria-current]:not([aria-current="false"]))):not([data-dsh-ui-motion-press-flash="1"]):hover {
      background-color: rgba(255, 255, 255, 0.06);
      box-shadow: var(--dsh-ui-motion-glass-hover);
    }
    body[data-ds-dark-theme] pre:hover {
      border-color: rgba(255, 255, 255, 0.26);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        inset 0 -1px 0 rgba(255, 255, 255, 0.08),
        0 14px 36px -14px rgba(0, 0, 0, 0.62);
    }
    body[data-ds-dark-theme] button[class*="_panelRow"][aria-current]:not([aria-current="false"]):not(:disabled):not([data-dsh-ui-motion-press-flash="1"]):hover {
      box-shadow:
        inset 2px 0 0 var(--dsh-ui-motion-accent),
        var(--dsh-ui-motion-glass-hover);
    }
    button[class*="_newSession"]:not(:disabled):not([data-dsh-ui-motion-press-flash="1"]):hover {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.45),
        0 10px 26px -12px rgba(15, 23, 42, 0.24);
    }
    body[data-ds-dark-theme] button[class*="_newSession"]:not(:disabled):not([data-dsh-ui-motion-press-flash="1"]):hover {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.24),
        0 10px 28px -10px rgba(255, 255, 255, 0.22);
    }
    body[data-ds-dark-theme] [data-composer-card] button[class*="_add"]:not(:disabled):not([aria-expanded="true"]):not([data-dsh-ui-motion-press-flash="1"]):hover,
    body[data-ds-dark-theme] [data-composer-card] button[class*="_trigger"]:not(:disabled):not([data-dsh-ui-motion-press-flash="1"]):hover,
    body[data-ds-dark-theme] button[aria-haspopup="menu"]:has(> [class*="_avatar"]):not(:disabled):not([data-dsh-ui-motion-press-flash="1"]):hover {
      background-color: rgba(255, 255, 255, 0.08);
      box-shadow:
        inset 0 0 0 1px rgba(255, 255, 255, 0.16),
        0 8px 22px -12px rgba(255, 255, 255, 0.22);
    }
    body[data-ds-dark-theme] [data-composer-card] button[class*="_primary"]:not(:disabled):not([data-dsh-ui-motion-press-flash="1"]):hover {
      box-shadow:
        0 12px 28px -10px rgba(0, 0, 0, 0.56),
        0 0 18px -6px rgba(255, 255, 255, 0.28),
        inset 0 1px 0 rgba(255, 255, 255, 0.48);
    }
  }

  /* Keyboard focus-visible: illuminate centered crystal bloom & 1px–1.5px bevel rim. */
${selList([...OPTICAL_DUAL_ENABLED, ...OPTICAL_SINGLE_CONTROLS].map(focusSel), ':not(:hover)')} {
    --dsh-ui-motion-pointer-x: 50%;
    --dsh-ui-motion-pointer-y: 50%;
  }
${selList([...OPTICAL_DUAL_ENABLED, ...OPTICAL_SINGLE_CONTROLS].map(focusSel), '::before')} {
    opacity: calc(var(--dsh-ui-motion-surface-opacity, 0.78) * 0.85);
  }
${selList(OPTICAL_DUAL_ENABLED.map(focusSel), '::after')} {
    opacity: var(--dsh-ui-motion-rim-opacity, 0.88);
  }

  /* Neighbor spatial spill: silver-white bevel reflection + soft frosted bleed. */
${selList(OPTICAL_PROX_DUAL, '[data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::after')},
  [data-conversation-tabs] [role="tab"][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::before {
    opacity: calc(var(--dsh-ui-motion-prox-opacity, 0.72) * var(--dsh-ui-motion-prox-strength, 0));
  }
${selList(OPTICAL_PROX_DUAL, '[data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::before')} {
    opacity: calc(var(--dsh-ui-motion-prox-opacity, 0.72) * var(--dsh-ui-motion-prox-strength, 0) * 0.36);
  }

  /*
   * Hero HarmonyOS Press Effect: hold-aware pure-white Gaussian frosted-glass
   * internal scattering bloom (::before) + blazing #ffffff bevel refraction (::after)
   * + whisper transmitted glow underneath, keeping icons crisp on top.
   */
${selList(OPTICAL_DUAL_ENABLED.filter((sel) => !sel.includes('"_primary"')), '[data-dsh-ui-motion-press-flash="1"]::before')} {
    opacity: var(--dsh-ui-motion-press-opacity, 0.92);
    background: radial-gradient(
      var(--dsh-ui-motion-press-radius, 184px) circle at var(--dsh-ui-motion-pointer-x, 50%) var(--dsh-ui-motion-pointer-y, 50%),
      var(--dsh-ui-motion-press-core) 0%,
      var(--dsh-ui-motion-press-mid) 28%,
      var(--dsh-ui-motion-press-edge) 56%,
      transparent 82%
    );
    transition: opacity var(--dsh-ui-motion-press) var(--dsh-ui-motion-ease);
  }
  [data-composer-card] button[class*="_primary"]:not(:disabled)[data-dsh-ui-motion-press-flash="1"]::before {
    opacity: 0.72;
    background: radial-gradient(
      128px circle at var(--dsh-ui-motion-pointer-x, 50%) var(--dsh-ui-motion-pointer-y, 50%),
      rgba(255, 255, 255, 0.56) 0%,
      rgba(255, 255, 255, 0.2) 44%,
      transparent 78%
    );
    transition: opacity var(--dsh-ui-motion-press) var(--dsh-ui-motion-ease);
  }
${selList(OPTICAL_DUAL_ENABLED, '[data-dsh-ui-motion-press-flash="1"]::after')},
${selList(OPTICAL_SINGLE_CONTROLS, '[data-dsh-ui-motion-press-flash="1"]::before')} {
    opacity: 1;
    background: radial-gradient(
      var(--dsh-ui-motion-press-radius, 184px) circle at var(--dsh-ui-motion-pointer-x, 50%) var(--dsh-ui-motion-pointer-y, 50%),
      #ffffff 0%,
      rgba(255, 255, 255, 0.82) 30%,
      rgba(255, 255, 255, 0.26) 62%,
      transparent 84%
    );
    filter: brightness(1.22);
    transition-duration: var(--dsh-ui-motion-press);
  }
  body[data-ds-dark-theme] [data-dsh-ui-motion-press-flash="1"] {
    color: #ffffff;
    text-shadow: 0 1px 5px rgba(0, 0, 0, 0.68);
    box-shadow:
      0 6px 24px -6px rgba(255, 255, 255, 0.26),
      inset 0 0 0 1px rgba(255, 255, 255, 0.28);
  }
  body[data-ds-dark-theme] [data-dsh-ui-motion-press-flash="1"] svg {
    filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.45));
  }
}
`;

    /*
     * Pixel Dial — reference-inspired titlebar day/night switch.
     * A paper capsule, a sliding glass disc and a 9×9 lattice of square pixels
     * that rearrange between a crescent and a sun. The disc follows a numeric
     * damped spring; the pixel cloud follows a slower spring of its own, with
     * paired paths, curvature and small per-pixel delays. It lives directly in
     * the native caption row, left of minimize/maximize, as a no-drag control.
     */
    const themeStyles = (allowMotion) => `
  /* Shared tokens stay defined in dial-only and reduced-motion modes. */
  body {
    --dsh-ui-motion-accent: var(--dsw-alias-state-business-primary, #4176e6);
    --dsh-ui-motion-ink: var(--dsw-alias-label-primary, #0f1115);
  }
  @media (prefers-reduced-motion: reduce) {
    .dsh-ui-motion-ambient {
      display: none;
    }
  }
  html[data-dsh-ui-motion-no-stream] [data-composer-card]::after {
    animation: none !important;
    opacity: 0 !important;
  }
  html[data-dsh-ui-motion-paused] .dsh-ui-motion-dial__stars rect,
  html[data-dsh-ui-motion-paused] .dsh-ui-motion-ambient,
  html[data-dsh-ui-motion-paused] [data-composer-card]::after,
  html[data-dsh-ui-motion-paused] button[aria-haspopup="menu"] > [class*="_avatar"] {
    animation-play-state: paused !important;
  }
  .dsh-ui-motion-dial {
    --dsh-ui-motion-dial-x: 0px;
    appearance: none;
    -webkit-appearance: none;
    position: fixed;
    top: 1px;
    right: var(--dsh-ui-motion-dial-right, 148px);
    z-index: 2147483000;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    width: 76px;
    height: 38px;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--dsh-ui-motion-ink);
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-app-region: no-drag;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    outline: none;
    overflow: visible;
    font: inherit;
    line-height: 1;
    transform: translate3d(var(--dsh-ui-motion-mag-x, 0px), var(--dsh-ui-motion-mag-y, 0px), 0);
  }
  .dsh-ui-motion-dial:focus-visible {
    outline: 1.5px solid rgba(15, 23, 42, 0.44);
    outline-offset: 3px;
  }
  .dsh-ui-motion-dial[data-mode="dark"]:focus-visible {
    outline-color: rgba(255, 255, 255, 0.78);
  }
  .dsh-ui-motion-dial__track {
    position: relative;
    box-sizing: border-box;
    display: block;
    width: 76px;
    height: 34px;
    border: 1px solid color-mix(in srgb, var(--dsh-ui-motion-ink) 14%, transparent);
    border-radius: 999px;
    background: linear-gradient(155deg, #36507b, #122349 86%);
    box-shadow:
      inset 0 1px 2px rgba(15, 23, 42, 0.13),
      inset 0 -1px 0 rgba(255, 255, 255, 0.9);
    pointer-events: none;
  }
  /* The night sky stays behind the other layers throughout a reversal. */
  .dsh-ui-motion-dial__day,
  .dsh-ui-motion-dial__twilight {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    pointer-events: none;
  }
  .dsh-ui-motion-dial__day {
    fill: #fff;
    background: linear-gradient(150deg, #82b6ee 6%, #bfdffe 53%, #ffe7c6);
    box-shadow: inset 0 1px 2px #294c7940, inset 0 -1px 0 #ffffffaa;
  }
  .dsh-ui-motion-dial__twilight {
    background: linear-gradient(176deg, #585caa 4%, #ce89af 47%, #ffba83 78%, #ffe8b2);
  }
  .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__track {
    border-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 34%, transparent);
    background: color-mix(in srgb, var(--dsh-ui-motion-accent) 14%, #0a1020);
    box-shadow:
      inset 0 1px 3px rgba(0, 0, 0, 0.62),
      inset 0 -1px 0 rgba(255, 255, 255, 0.08);
  }
  .dsh-ui-motion-dial__stars {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    fill: #fff3c8;
  }
  .dsh-ui-motion-dial__stars rect {
    opacity: 0;
    transform-box: fill-box;
    transform-origin: center;
    transform: scale(0.2);
  }
  .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__stars rect {
    opacity: 0.72;
    transform: scale(1);
  }
  @keyframes dsh-ui-motion-star-twinkle {
    0%, 100% { opacity: 0.34; transform: scale(0.85); }
    50% { opacity: 0.92; transform: scale(1.12); }
  }
  .dsh-ui-motion-dial__thumb {
    position: absolute;
    box-sizing: border-box;
    left: 4.75px;
    top: 2px;
    display: block;
    width: 28px;
    height: 28px;
    border: 1px solid color-mix(in srgb, var(--dsh-ui-motion-accent) 46%, transparent);
    border-radius: 999px;
    background: #ffffff;
    box-shadow:
      0 1px 2px rgba(15, 23, 42, 0.22),
      inset 0 1px 0 rgba(255, 255, 255, 0.96);
    transform: translate3d(var(--dsh-ui-motion-dial-x, 0px), 0, 0);
    will-change: transform;
    pointer-events: none;
  }
  .dsh-ui-motion-dial__pixels {
    position: absolute;
    top: 8%;
    left: 8%;
    display: block;
    width: 84%;
    height: 84%;
    fill: #cd6507;
    overflow: visible;
    pointer-events: none;
  }
  /* Dark mode: a raised slate-blue key inside the recessed midnight trough. */
  .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__thumb {
    border-color: rgba(200, 222, 255, 0.42);
    background: linear-gradient(150deg, #587db8, #233e74);
    box-shadow:
      0 2px 4px rgba(0, 0, 0, 0.5),
      inset 0 1px 0 rgba(255, 255, 255, 0.2);
  }
  .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__pixels {
    fill: #fff9dc;
  }
  .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__pixels rect[data-shade] {
    fill: #c1d9fd;
  }
  .dsh-ui-motion-dial[data-mode="light"] .dsh-ui-motion-dial__pixels rect[data-ray] {
    fill: #ed930d;
  }
  .dsh-ui-motion-dial[data-mode="light"] .dsh-ui-motion-dial__thumb {
    border-color: rgba(212, 133, 39, 0.38);
    background: linear-gradient(165deg, #ffffff, #ffedc1);
    box-shadow:
      0 0 9px 2px rgba(255, 223, 143, 0.6),
      0 2px 3px rgba(24, 34, 48, 0.18),
      inset 0 1px 0 #ffffff;
  }

  @media ${allowMotion ? '(prefers-reduced-motion: no-preference)' : 'not all'} {
    .dsh-ui-motion-dial__track {
      backdrop-filter: blur(18px) saturate(1.3);
      -webkit-backdrop-filter: blur(18px) saturate(1.3);
      box-shadow:
        inset 0 1px 2px rgba(15, 23, 42, 0.14),
        inset 0 -1px 0 rgba(255, 255, 255, 0.92),
        0 0 10px -4px rgba(255, 255, 255, 0.55);
      transition:
        border-color var(--dsh-ui-motion-base) ease,
        background-color var(--dsh-ui-motion-base) ease,
        box-shadow var(--dsh-ui-motion-base) ease;
    }
    .dsh-ui-motion-dial__track::after {
      content: "";
      position: absolute;
      inset: -1px;
      padding: var(--dsh-ui-motion-rim-width, 1px);
      border-radius: inherit;
      pointer-events: none;
      opacity: 0;
      background: radial-gradient(
        96px circle at var(--dsh-ui-motion-pointer-x, 50%) var(--dsh-ui-motion-pointer-y, 50%),
        #ffffff 0%,
        rgba(255, 255, 255, 0.56) 38%,
        transparent 78%
      );
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
      transition: opacity var(--dsh-ui-motion-fast) var(--dsh-ui-motion-ease);
    }
    .dsh-ui-motion-dial:focus-visible:not(:hover) {
      --dsh-ui-motion-pointer-x: 50%;
      --dsh-ui-motion-pointer-y: 50%;
    }
    .dsh-ui-motion-dial:hover .dsh-ui-motion-dial__track::after,
    .dsh-ui-motion-dial:focus-visible .dsh-ui-motion-dial__track::after {
      opacity: var(--dsh-ui-motion-rim-opacity, 0.88);
      transition-duration: var(--dsh-ui-motion-fast);
    }
    .dsh-ui-motion-dial:active {
      scale: 0.96;
      transition-duration: var(--dsh-ui-motion-press, 80ms);
    }
    .dsh-ui-motion-dial:active .dsh-ui-motion-dial__track::after {
      opacity: 1;
      filter: brightness(1.2);
      transition-duration: var(--dsh-ui-motion-press);
    }
    .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__track {
      border-color: rgba(255, 255, 255, 0.2);
      background: linear-gradient(145deg, rgba(54, 78, 122, 0.94), rgba(14, 29, 57, 0.94));
      box-shadow:
        inset 0 1px 3px rgba(0, 0, 0, 0.62),
        inset 0 -1px 0 rgba(255, 255, 255, 0.18),
        0 0 10px -4px rgba(255, 255, 255, 0.28);
    }
    .dsh-ui-motion-dial:hover .dsh-ui-motion-dial__track,
    .dsh-ui-motion-dial:focus-visible .dsh-ui-motion-dial__track {
      border-color: rgba(15, 23, 42, 0.22);
      box-shadow:
        inset 0 1px 3px rgba(15, 23, 42, 0.16),
        inset 0 -1px 0 rgba(255, 255, 255, 0.96),
        0 0 12px -4px rgba(255, 255, 255, 0.72);
    }
    .dsh-ui-motion-dial__day path,
    .dsh-ui-motion-dial__stars {
      transition: translate var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
    }
    .dsh-ui-motion-dial:hover .dsh-ui-motion-dial__day path:first-child { translate: 2px -1px; }
    .dsh-ui-motion-dial:hover .dsh-ui-motion-dial__day path:last-child,
    .dsh-ui-motion-dial:hover .dsh-ui-motion-dial__stars { translate: -1px 1px; }
    .dsh-ui-motion-dial[data-mode="dark"]:hover .dsh-ui-motion-dial__track,
    .dsh-ui-motion-dial[data-mode="dark"]:focus-visible .dsh-ui-motion-dial__track {
      border-color: rgba(255, 255, 255, 0.32);
      background: rgba(58, 61, 70, 0.72);
      box-shadow:
        inset 0 1px 3px rgba(0, 0, 0, 0.62),
        inset 0 -1px 0 rgba(255, 255, 255, 0.26),
        0 0 12px -4px rgba(255, 255, 255, 0.36);
    }
    .dsh-ui-motion-dial[data-mode="light"]:hover .dsh-ui-motion-dial__thumb,
    .dsh-ui-motion-dial[data-mode="light"]:focus-visible .dsh-ui-motion-dial__thumb {
      box-shadow:
        0 0 10px 3px rgba(255, 223, 143, 0.76),
        0 2px 4px rgba(24, 34, 48, 0.2),
        inset 0 1px 0 #ffffff;
    }
    .dsh-ui-motion-dial[data-mode="dark"]:hover .dsh-ui-motion-dial__thumb,
    .dsh-ui-motion-dial[data-mode="dark"]:focus-visible .dsh-ui-motion-dial__thumb {
      border-color: rgba(255, 255, 255, 0.36);
      background: linear-gradient(150deg, #7195cd, #304f84);
      box-shadow:
        0 3px 6px rgba(0, 0, 0, 0.52),
        inset 0 1px 0 rgba(255, 255, 255, 0.28);
    }
    .dsh-ui-motion-dial__stars rect {
      transition: opacity var(--dsh-ui-motion-expand) ease, transform var(--dsh-ui-motion-expand) var(--dsh-ui-motion-settle);
    }
    .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__stars rect:nth-child(1) {
      transition-delay: 120ms;
      animation: dsh-ui-motion-star-twinkle 3.4s ease-in-out 0.4s infinite;
    }
    .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__stars rect:nth-child(2) {
      transition-delay: 200ms;
      animation: dsh-ui-motion-star-twinkle 4.6s ease-in-out 1.1s infinite;
    }
    .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__stars rect:nth-child(3) {
      transition-delay: 260ms;
      animation: dsh-ui-motion-star-twinkle 3.9s ease-in-out 1.8s infinite;
    }
    .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__stars rect:nth-child(4) {
      transition-delay: 320ms;
      animation: dsh-ui-motion-star-twinkle 4.2s ease-in-out 0.9s infinite;
    }
    .dsh-ui-motion-dial__thumb,
    .dsh-ui-motion-dial__pixels {
      transition:
        border-color var(--dsh-ui-motion-base) ease,
        background-color var(--dsh-ui-motion-base) ease,
        box-shadow var(--dsh-ui-motion-base) ease,
        fill var(--dsh-ui-motion-base) ease;
    }
  }
  /* Preferences popover anchored beneath the Pixel Dial. */
  .dsh-ui-motion-popover {
    position: fixed;
    isolation: isolate;
    transform-origin: calc(100% - 38px) top;
    top: 44px;
    right: clamp(8px, var(--dsh-ui-motion-dial-right, 148px), max(8px, calc(100vw - 252px)));
    z-index: 2147483001;
    width: min(244px, calc(100vw - 16px));
    box-sizing: border-box;
    max-height: calc(100dvh - 52px);
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 14px 12px 10px;
    border: 1px solid var(--dsh-ui-motion-glass-rim, color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 13%, transparent));
    border-radius: 18px;
    background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #fff) 92%, transparent);
    backdrop-filter: blur(24px) saturate(1.35);
    -webkit-backdrop-filter: blur(24px) saturate(1.35);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.42),
      0 14px 36px -12px rgba(0, 0, 0, 0.32),
      0 2px 8px -2px rgba(0, 0, 0, 0.12);
    color: var(--dsh-ui-motion-ink, var(--dsw-alias-label-primary, #0f1115));
    font: 500 13px/1.4 "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    -webkit-app-region: no-drag;
    user-select: none;
    -webkit-user-select: none;
  }
  body[data-ds-dark-theme] .dsh-ui-motion-popover {
    background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #202732) 76%, rgba(62, 72, 88, 0.66));
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.16),
      inset 0 -1px 0 rgba(255, 255, 255, 0.06),
      0 14px 36px -14px rgba(0, 0, 0, 0.56);
  }
  .dsh-ui-motion-popover__title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 5px 14px;
    font-size: 15px;
    font-weight: 650;
  }
  .dsh-ui-motion-popover__title svg {
    color: var(--dsh-ui-motion-accent);
  }
  .dsh-ui-motion-popover__section {
    margin: 0 0 8px;
  }
  .dsh-ui-motion-popover__hint:not(:empty) {
    margin: 0 6px 6px;
    font-size: 12px;
    color: color-mix(in srgb, currentColor 80%, transparent);
  }
  .dsh-ui-motion-popover__label {
    margin: 0 5px 7px;
    font-size: 12px;
    font-weight: 600;
    color: color-mix(in srgb, currentColor 78%, transparent);
  }
  .dsh-ui-motion-popover__segmented {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 2px;
    padding: 3px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 6%, transparent);
    border: 1px solid color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 8%, transparent);
  }
  .dsh-ui-motion-popover__seg {
    appearance: none;
    padding: 7px 1px;
    display: grid;
    justify-items: center;
    gap: 5px;
    border: 1px solid transparent;
    border-radius: 9px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 12px;
    text-align: center;
    white-space: nowrap;
    cursor: pointer;
    opacity: 0.85;
  }
  .dsh-ui-motion-popover__seg[data-light-level]::before {
    content: "";
    width: 8px;
    height: 8px;
    margin: 4px;
    border-radius: 50%;
    background: currentColor;
    box-shadow: 0 0 0 var(--dsh-ui-motion-halo, 2px) color-mix(in srgb, currentColor 14%, transparent);
  }
  .dsh-ui-motion-popover__seg[data-light-level="balanced"] { --dsh-ui-motion-halo: 4px; }
  .dsh-ui-motion-popover__seg[data-light-level="strong"] { --dsh-ui-motion-halo: 6px; }
  .dsh-ui-motion-popover__seg:hover:not(:disabled):not([aria-checked="true"]) {
    opacity: 1;
    background: color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 6%, transparent);
  }
  .dsh-ui-motion-popover__seg[aria-checked="true"] {
    opacity: 1;
    font-weight: 600;
    color: color-mix(in srgb, var(--dsh-ui-motion-accent) 78%, var(--dsh-ui-motion-ink));
    background: var(--dsw-alias-bg-layer-2, #fff);
    border-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 24%, transparent);
    box-shadow: 0 2px 6px rgba(12, 25, 46, 0.1);
  }
  body[data-ds-dark-theme] .dsh-ui-motion-popover__seg[aria-checked="true"] {
    background: color-mix(in srgb, var(--dsh-ui-motion-accent) 16%, #182238);
  }
  .dsh-ui-motion-popover__divider {
    height: 1px;
    margin: 12px 4px 6px;
    background: color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 10%, transparent);
  }
  .dsh-ui-motion-popover__row {
    appearance: none;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 9px;
    width: 100%;
    min-height: 42px;
    padding: 6px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .dsh-ui-motion-popover__row:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 6%, transparent);
  }
  .dsh-ui-motion-popover__row:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }
  .dsh-ui-motion-popover [hidden],
  .dsh-ui-motion-ambient[hidden] { display: none !important; }
  .dsh-ui-motion-popover { scrollbar-width: thin; }
  .dsh-ui-motion-popover [data-speed-section] { margin: 10px 0 4px; }
  .dsh-ui-motion-popover [data-pref-group="soundMode"] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-bottom: 6px;
  }
  .dsh-ui-motion-popover__seg:disabled {
    opacity: 0.52;
    cursor: not-allowed;
  }
  .dsh-ui-motion-popover__row > svg { flex: 0 0 auto; opacity: 0.78; }
  .dsh-ui-motion-popover [data-advanced] > svg:last-child { margin-left: auto; }
  .dsh-ui-motion-popover [data-advanced][aria-expanded="true"] > svg:last-child { rotate: 180deg; }
  .dsh-ui-motion-popover__volume {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 6px;
    padding: 7px 7px 10px;
  }
  .dsh-ui-motion-popover__volume output {
    font-variant-numeric: tabular-nums;
    font-size: 12px;
  }
  .dsh-ui-motion-popover__volume input {
    accent-color: var(--dsh-ui-motion-accent);
    grid-column: 1 / -1;
    width: 100%;
    margin: 0;
    cursor: pointer;
  }
  .dsh-ui-motion-popover__confirm {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    padding: 6px;
    font-size: 12px;
  }
  .dsh-ui-motion-popover__confirm span { grid-column: 1 / -1; }
  .dsh-ui-motion-popover__confirm button {
    color: inherit;
    border: 1px solid color-mix(in srgb, currentColor 15%, transparent);
    border-radius: 8px;
    padding: 6px 0;
    background: transparent;
    font: inherit;
    cursor: pointer;
  }
  .dsh-ui-motion-popover__confirm button:hover {
    background: color-mix(in srgb, currentColor 9%, transparent);
  }
  .dsh-ui-motion-popover__confirm [data-confirm-reset] {
    font-weight: 600;
    background: color-mix(in srgb, var(--dsh-ui-motion-accent) 14%, transparent);
  }
  .dsh-ui-motion-popover__confirm button:focus-visible,
  .dsh-ui-motion-popover__volume input:focus-visible {
    outline: 2px solid var(--dsh-ui-motion-accent);
    outline-offset: 1px;
  }
  .dsh-ui-motion-popover__pill {
    position: relative;
    flex: 0 0 auto;
    margin-left: auto;
    width: 34px;
    height: 20px;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, .1);
    border-radius: 999px;
    background: color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 20%, transparent);
  }
  .dsh-ui-motion-popover__pill::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);
  }
  @media ${allowMotion ? '(prefers-reduced-motion: no-preference)' : 'not all'} {
    .dsh-ui-motion-dial {
      transition:
        transform var(--dsh-ui-motion-base) var(--dsh-ui-motion-settle),
        scale var(--dsh-ui-motion-base) var(--dsh-ui-motion-spring);
    }
    .dsh-ui-motion-popover [data-advanced] > svg:last-child {
      transition: rotate var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
    }
    .dsh-ui-motion-popover__pill {
      transition: background-color var(--dsh-ui-motion-fast) ease;
    }
    .dsh-ui-motion-popover__pill::after {
      transition: transform var(--dsh-ui-motion-base) var(--dsh-ui-motion-settle);
    }
  }
  .dsh-ui-motion-popover__row[aria-checked="true"] .dsh-ui-motion-popover__pill {
    background: var(--dsh-ui-motion-accent, #4176e6);
  }
  .dsh-ui-motion-popover__row[aria-checked="true"] .dsh-ui-motion-popover__pill::after {
    transform: translate3d(14px, 0, 0);
  }
  .dsh-ui-motion-popover__row:focus-visible,
  .dsh-ui-motion-popover__seg:focus-visible {
    outline: 1.5px solid rgba(15, 23, 42, 0.44);
    outline-offset: -1px;
  }
  body[data-ds-dark-theme] .dsh-ui-motion-popover__row:focus-visible,
  body[data-ds-dark-theme] .dsh-ui-motion-popover__seg:focus-visible {
    outline-color: rgba(255, 255, 255, 0.78);
  }
  /* Captured elements cannot receive clicks. Leave the button live and capture only its track. */
  html[data-dsh-ui-motion-radial] { view-transition-name: none; }
  html[data-dsh-ui-motion-radial] #root { view-transition-name: root; }
  html[data-dsh-ui-motion-radial]::view-transition { pointer-events: none; }
  html[data-dsh-ui-motion-radial] .dsh-ui-motion-dial__track {
    view-transition-name: dsh-ui-motion-dial;
  }
  html[data-dsh-ui-motion-radial]::view-transition-group(dsh-ui-motion-dial) {
    z-index: 3;
    animation: none;
  }
  html[data-dsh-ui-motion-radial]::view-transition-old(dsh-ui-motion-dial) { display: none; }
  html[data-dsh-ui-motion-radial]::view-transition-new(dsh-ui-motion-dial) {
    mix-blend-mode: normal;
    animation: none;
  }
  /* Radial View Transition reveal centered on the Pixel Dial. */
  html[data-dsh-ui-motion-radial]::view-transition-old(root),
  html[data-dsh-ui-motion-radial]::view-transition-new(root) {
    animation: none;
    mix-blend-mode: normal;
  }
  html[data-dsh-ui-motion-radial]::view-transition-old(root) {
    z-index: 1;
  }
  html[data-dsh-ui-motion-radial]::view-transition-new(root) {
    z-index: 2;
  }
  /* One-paint palette swap fence: no mass color transitions on the whole app. */
  html[data-dsh-ui-motion-theme-switching] *,
  html[data-dsh-ui-motion-theme-switching] *::before,
  html[data-dsh-ui-motion-theme-switching] *::after,
  html[data-dsh-ui-motion-theme-switching]::before,
  html[data-dsh-ui-motion-theme-switching]::after {
    transition-property: none !important;
  }
`;

    const TASK_HEADER = 'button[class*="_header"]:has(> [class*="_progress"])';
    const TASK_LIST = 'ul[class*="_list"]';

    const STRINGS = {
      zh: {
        dialAriaLabel: '浅色外观',
        popoverTitle: '界面动效',
        popoverAriaLabel: '界面动效偏好设置',
        lightLevelLabel: '光感强度',
        lightWeak: '弱',
        lightBalanced: '均衡',
        lightStrong: '强',
        toggleTactileSound: '轻触音效',
        toggleFollowSystem: '跟随系统外观',
        followNotice: '手动切换主题会关闭「跟随系统外观」。',
        speed: '动效速度', gentle: '舒缓', standard: '标准', quick: '轻快',
        soundMode: '音效模式', touch: '轻触', immersive: '沉浸', volume: '音量',
        touchHint: '点击时播放音效。', immersiveHint: '点击和悬停时播放音效。',
        lessMotion: '减弱动效', systemReduced: '系统已要求减弱动效。',
        advanced: '高级设置', magnetic: '按钮磁吸', nearbyLight: '邻近高光',
        streamBorder: '生成时边框流光', pageMotion: '页面切换', ambient: '鼠标环境光',
        reset: '恢复默认设置', resetPrompt: '恢复所有动效设置？当前外观会保留。',
        confirm: '恢复', cancel: '取消',
      },
      en: {
        dialAriaLabel: 'Light appearance',
        popoverTitle: 'UI Motion',
        popoverAriaLabel: 'UI Motion preferences',
        lightLevelLabel: 'Light intensity',
        lightWeak: 'Subtle',
        lightBalanced: 'Balanced',
        lightStrong: 'Vivid',
        toggleTactileSound: 'Tactile sound',
        toggleFollowSystem: 'Follow system',
        followNotice: 'Switching themes manually turns off “Follow system”.',
        speed: 'Motion speed', gentle: 'Gentle', standard: 'Standard', quick: 'Quick',
        soundMode: 'Sound mode', touch: 'Touch', immersive: 'Immersive', volume: 'Volume',
        touchHint: 'Sounds on click.', immersiveHint: 'Sounds on click and hover.',
        lessMotion: 'Reduce motion', systemReduced: 'Reduced motion is on in system settings.',
        advanced: 'Advanced', magnetic: 'Magnetic buttons', nearbyLight: 'Nearby highlights',
        streamBorder: 'Streaming glow', pageMotion: 'Page transitions', ambient: 'Pointer glow',
        reset: 'Reset to defaults', resetPrompt: 'Reset all effects? Your current theme will stay.',
        confirm: 'Reset', cancel: 'Cancel',
      },
    };

    function detectIsZh() {
      const htmlLang = (document.documentElement.lang || '').trim();
      if (htmlLang) return /^zh\b/i.test(htmlLang);
      const navLang = (navigator.language || navigator.languages?.[0] || '').trim();
      return /^zh\b/i.test(navLang);
    }

    function createTranslator(ctx) {
      let hostTranslate = null;
      const listeners = new Set();
      const notify = () => {
        for (const fn of [...listeners]) fn();
      };
      const attachLocale = (host, locale) => {
        if (!locale || typeof locale.register !== 'function' || typeof locale.bind !== 'function') return;
        const runEffect = typeof host?.effect === 'function' ? host.effect.bind(host) : ctx.effect.bind(ctx);
        runEffect(() => locale.register('dsh-ui-motion', { zh: STRINGS.zh, en: STRINGS.en }), 'ui-motion: locale');
        hostTranslate = locale.bind('dsh-ui-motion');
        if (typeof host?.on === 'function') {
          host.on('locale/change', notify);
          host.on('locale', notify);
        }
        notify();
      };

      if (typeof ctx.inject === 'function') {
        ctx.inject(['locale'], (host) => {
          const locale = host?.get?.('locale') ?? host?.locale;
          attachLocale(host, locale);
        });
      } else {
        const direct = ctx.get?.('locale') ?? ctx.locale;
        if (direct) attachLocale(ctx, direct);
      }

      const t = (key) => {
        if (typeof hostTranslate === 'function') {
          try {
            const hit = hostTranslate(key);
            if (typeof hit === 'string' && hit && hit !== key && hit !== `dsh-ui-motion.${key}`) {
              return hit;
            }
          } catch {
            // Fall through to browser/DOM heuristic.
          }
        }
        return (detectIsZh() ? STRINGS.zh : STRINGS.en)[key] ?? key;
      };
      return {
        t,
        subscribe(fn) {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
      };
    }

    function computeTitlebarInsets() {
      const wco = navigator.windowControlsOverlay;
      if (wco && wco.visible && typeof wco.getTitlebarAreaRect === 'function') {
        try {
          const rect = wco.getTitlebarAreaRect();
          if (rect && rect.width > 0) {
            const rightInset = Math.max(0, window.innerWidth - (rect.x + rect.width));
            return rightInset >= 40
              ? { dialRight: `${Math.round(rightInset + 12)}px`, wcoRight: Math.round(rightInset) }
              : { dialRight: '16px', wcoRight: 0 };
          }
        } catch {
          // Fall through to platform heuristic.
        }
      }
      const platform = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '';
      return /mac/i.test(platform)
        ? { dialRight: '16px', wcoRight: 0 }
        : { dialRight: '148px', wcoRight: 138 };
    }
    function computeDialRight() {
      return computeTitlebarInsets().dialRight;
    }

    // User speed and the demo's slow-motion multiplier are independent.
    function createTiming(prefsStore) {
      const system = window.matchMedia('(prefers-reduced-motion: reduce)');
      const rate = () => {
        const raw = Number(window.__DSH_UI_MOTION_TIME_SCALE__);
        const multiplier = Number.isFinite(raw) && raw > 0 ? Math.min(2, Math.max(0.1, raw)) : 1;
        return SPEEDS[prefsStore.get().speed] * multiplier;
      };
      return {
        get reduced() { return system.matches || prefsStore.get().lessMotion; },
        get systemReduced() { return system.matches; },
        rate,
        ms(duration) { return Math.round(duration / rate()); },
        onReductionChange(listener) {
          const unsubscribe = prefsStore.subscribe((next, prev) => {
            if (next.lessMotion !== prev.lessMotion) listener();
          });
          system.addEventListener('change', listener);
          return () => {
            system.removeEventListener('change', listener);
            unsubscribe();
          };
        },
      };
    }

    function animateMorphBar(bar, from, to, axis, duration) {
      if (axis === 'x') {
        bar.style.left = `${to.left}px`;
        bar.style.width = `${to.width}px`;
        if (typeof to.top === 'number') bar.style.top = `${to.top}px`;
        if (typeof to.height === 'number') bar.style.height = `${to.height}px`;
      } else {
        bar.style.top = `${to.top}px`;
        bar.style.height = `${to.height}px`;
      }
      if (!from || typeof bar.animate !== 'function') return;
      if (axis === 'x') {
        const dx = from.left - to.left;
        const sx = to.width > 0 ? Math.max(0.2, from.width / to.width) : 1;
        if (Math.abs(dx) < 0.5 && Math.abs(sx - 1) < 0.02) return;
        return bar.animate([
          { transform: `translate3d(${dx.toFixed(2)}px, 0, 0) scaleX(${sx.toFixed(3)})` },
          { transform: `translate3d(${(dx * 0.14).toFixed(2)}px, 0, 0) scaleX(${(1 + Math.min(0.14, Math.abs(dx) / 900)).toFixed(3)})`, offset: 0.58 },
          { transform: 'translate3d(0, 0, 0) scaleX(1)' },
        ], {
          duration,
          easing: 'cubic-bezier(0.22, 1.28, 0.36, 1)',
        });
      } else {
        const dy = from.top - to.top;
        const sy = to.height > 0 ? Math.max(0.2, from.height / to.height) : 1;
        if (Math.abs(dy) < 0.5 && Math.abs(sy - 1) < 0.02) return;
        return bar.animate([
          { transform: `translate3d(0, ${dy.toFixed(2)}px, 0) scaleY(${sy.toFixed(3)})` },
          { transform: `translate3d(0, ${(dy * 0.14).toFixed(2)}px, 0) scaleY(${(1 + Math.min(0.18, Math.abs(dy) / 600)).toFixed(3)})`, offset: 0.58 },
          { transform: 'translate3d(0, 0, 0) scaleY(1)' },
        ], {
          duration,
          easing: 'cubic-bezier(0.22, 1.28, 0.36, 1)',
        });
      }
    }

    const PREFS_KEY = 'dsh-ui-motion.prefs';
    const LIGHT_LEVELS = Object.freeze(['weak', 'balanced', 'strong']);
    const SOUND_MODES = Object.freeze(['touch', 'immersive']);
    const DEFAULT_PREFS = Object.freeze({
      lightLevel: 'balanced', speed: 'standard', lessMotion: false,
      tactileSound: false, soundMode: 'touch', volume: 100, followSystem: false,
      magnetic: true, nearbyLight: true, streamBorder: true, pageMotion: true, ambient: true,
    });

    function preferenceIcon(path) {
      return `<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
    }

    function preferenceGroup(key, label, labels) {
      const radios = Object.entries(labels).map(([value, text]) => {
        const level = key === 'lightLevel' ? ` data-light-level="${value}"` : '';
        return `<button type="button" class="dsh-ui-motion-popover__seg" role="radio" value="${value}"${level} data-label="${text}"></button>`;
      });
      return `<div class="dsh-ui-motion-popover__segmented" role="radiogroup" data-pref-group="${key}" data-aria="${label}">${radios.join('')}</div>`;
    }

    function preferenceSwitch(key, label, icon, hint = '') {
      const description = hint ? ` aria-describedby="dsh-ui-motion-${hint}"` : '';
      return `<button type="button" class="dsh-ui-motion-popover__row" role="switch" data-pref="${key}"${description}>
        ${preferenceIcon(icon)}<span data-label="${label}"></span>
        <span class="dsh-ui-motion-popover__pill" aria-hidden="true"></span>
      </button>`;
    }

    const DETAIL_OPTIONS = {
      magnetic: 'M5 4v9a7 7 0 0 0 14 0V4h-4v9a3 3 0 0 1-6 0V4H5Z M5 9h4m6 0h4',
      nearbyLight: 'M5 4h14M5 20h14M2 9h20v6H2Z',
      streamBorder: 'M11 5H5q-2 0-2 2v10q0 2 2 2h14q2 0 2-2v-5 M18 2l1.5 3.5L23 7l-3.5 1.5L18 12l-1.5-3.5L13 7l3.5-1.5Z',
      pageMotion: 'M8 4h12v16H8z M4 7v10 M11 8h6 M11 12h4',
      ambient: 'M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
    };

    function advancedSettings() {
      return `<button type="button" class="dsh-ui-motion-popover__row" data-advanced aria-expanded="false" aria-controls="dsh-ui-motion-details">
          ${preferenceIcon('M3 6h6m4 0h8M9 4h4v4H9z M3 17h11m4 0h3 M14 15h4v4h-4z')}
          <span data-label="advanced"></span>${preferenceIcon('M6 9l6 6 6-6')}
        </button>
        <div id="dsh-ui-motion-details" hidden>
          <label class="dsh-ui-motion-popover__volume" data-sound-only>
            <span data-label="volume"></span><output></output>
            <input type="range" min="0" max="100" step="1" data-volume data-aria="volume">
          </label>
          ${Object.entries(DETAIL_OPTIONS).map(([key, icon]) => preferenceSwitch(key, key, icon)).join('')}
          <div class="dsh-ui-motion-popover__divider" aria-hidden="true"></div>
          <button type="button" class="dsh-ui-motion-popover__row" data-reset>
            ${preferenceIcon('M3 5v6h6 M3 11a9 9 0 1 1 2 7')}<span data-label="reset"></span>
          </button>
          <div class="dsh-ui-motion-popover__confirm" data-confirmation hidden>
            <span data-label="resetPrompt"></span>
            <button type="button" data-cancel-reset data-label="cancel"></button>
            <button type="button" data-confirm-reset data-label="confirm"></button>
          </div>
        </div>`;
    }

    function preferencesMarkup() {
      return `<div class="dsh-ui-motion-popover__title">
          ${preferenceIcon('M2 12h4l3-8 5 16 3-8h5')}<span data-label="popoverTitle"></span>
        </div>
        <div class="dsh-ui-motion-popover__section" data-light-section>
          <div class="dsh-ui-motion-popover__label" data-label="lightLevelLabel"></div>
          ${preferenceGroup('lightLevel', 'lightLevelLabel', { weak: 'lightWeak', balanced: 'lightBalanced', strong: 'lightStrong' })}
        </div>
        <div class="dsh-ui-motion-popover__divider" aria-hidden="true"></div>
        ${preferenceSwitch('tactileSound', 'toggleTactileSound', 'M11 4 5.5 9H2v6h3.5l5.5 5z M15 9q3 3 0 6 M18 6q6 6 0 12', 'sound-hint')}
        <div data-sound-only>
          ${preferenceGroup('soundMode', 'soundMode', { touch: 'touch', immersive: 'immersive' })}
          <div class="dsh-ui-motion-popover__hint" id="dsh-ui-motion-sound-hint" role="status"></div>
        </div>
        ${preferenceSwitch('followSystem', 'toggleFollowSystem', 'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Z M12 17v4 M8 21h8', 'follow-hint')}
        <div class="dsh-ui-motion-popover__hint" id="dsh-ui-motion-follow-hint" role="status"></div>
        <div class="dsh-ui-motion-popover__section" data-speed-section>
          <div class="dsh-ui-motion-popover__label" data-label="speed"></div>
          ${preferenceGroup('speed', 'speed', { gentle: 'gentle', standard: 'standard', quick: 'quick' })}
        </div>
        ${preferenceSwitch('lessMotion', 'lessMotion', 'M3 12h3m3 0h2M4 7h6M4 17h6M15 5v14m5-14v14', 'motion-hint')}
        <div class="dsh-ui-motion-popover__hint" id="dsh-ui-motion-motion-hint" role="status"></div>
        <div class="dsh-ui-motion-popover__divider" aria-hidden="true"></div>
        ${advancedSettings()}`;
    }

    // Update labels in place so a language change keeps the focused control and scroll position.
    function localizePreferences(panel, t) {
      panel.setAttribute('aria-label', t('popoverAriaLabel'));
      for (const el of panel.querySelectorAll('[data-label]')) el.textContent = t(el.dataset.label);
      for (const el of panel.querySelectorAll('[data-aria]')) el.setAttribute('aria-label', t(el.dataset.aria));
    }

    function syncPreferenceControls(panel, prefs, timing, t) {
      for (const group of panel.querySelectorAll('[data-pref-group]')) {
        const key = group.dataset.prefGroup;
        for (const radio of group.querySelectorAll('[role="radio"]')) {
          const selected = radio.getAttribute('value') === prefs[key];
          radio.setAttribute('aria-checked', String(selected));
          radio.setAttribute('tabindex', selected ? '0' : '-1');
          radio.disabled = key === 'speed' && timing.reduced;
        }
      }
      for (const sw of panel.querySelectorAll('[role="switch"][data-pref]')) {
        const key = sw.dataset.pref;
        sw.setAttribute('aria-checked', String(key === 'lessMotion' ? timing.reduced : prefs[key]));
        sw.disabled = key === 'lessMotion' ? timing.systemReduced : timing.reduced && Object.hasOwn(DETAIL_OPTIONS, key);
      }
      for (const section of panel.querySelectorAll('[data-sound-only]')) section.hidden = !prefs.tactileSound;
      const volume = panel.querySelector('[data-volume]');
      volume.value = String(prefs.volume);
      volume.setAttribute('aria-valuetext', `${prefs.volume}%`);
      panel.querySelector('output').textContent = `${prefs.volume}%`;
      const hint = (id, message) => {
        const el = panel.querySelector('#dsh-ui-motion-' + id + '-hint');
        if (el.textContent !== message) el.textContent = message;
      };
      hint('follow', prefs.followSystem ? t('followNotice') : '');
      hint('motion', timing.systemReduced ? t('systemReduced') : '');
      hint('sound', prefs.tactileSound ? t(prefs.soundMode === 'touch' ? 'touchHint' : 'immersiveHint') : '');
    }

    function showResetConfirmation(panel, open) {
      panel.querySelector('[data-reset]').hidden = open;
      panel.querySelector('[data-confirmation]').hidden = !open;
      panel.querySelector(open ? '[data-cancel-reset]' : '[data-reset]').focus();
    }

    function toggleAdvanced(panel) {
      const details = panel.querySelector('#dsh-ui-motion-details');
      const opening = details.hidden;
      panel.querySelector('[data-advanced]').setAttribute('aria-expanded', String(opening));
      details.hidden = !opening;
      if (opening) {
        details.scrollIntoView?.({ block: 'nearest' });
      } else {
        panel.querySelector('[data-reset]').hidden = false;
        panel.querySelector('[data-confirmation]').hidden = true;
      }
    }

    function handleRadioArrows(event, selectRadio) {
      if (!(event.target instanceof Element)) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const step = event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0);
      if (!step) return;
      const group = event.target.closest('[role="radiogroup"][data-pref-group]');
      if (!group) return;
      const radios = [...group.querySelectorAll('[role="radio"]:not(:disabled)')];
      const current = radios.indexOf(event.target.closest('[role="radio"]'));
      if (current === -1) return;
      event.preventDefault();
      event.stopPropagation();
      const next = radios[(current + step + radios.length) % radios.length];
      selectRadio(next);
      next.focus();
    }

    function sanitizePrefs(raw) {
      const prefs = { ...DEFAULT_PREFS };
      if (!raw || typeof raw !== 'object') return prefs;
      for (const key of Object.keys(DEFAULT_PREFS)) {
        if (typeof prefs[key] === 'boolean' && typeof raw[key] === 'boolean') prefs[key] = raw[key];
      }
      if (LIGHT_LEVELS.includes(raw.lightLevel)) prefs.lightLevel = raw.lightLevel;
      if (typeof raw.speed === 'string' && Object.hasOwn(SPEEDS, raw.speed)) prefs.speed = raw.speed;
      if (SOUND_MODES.includes(raw.soundMode)) prefs.soundMode = raw.soundMode;
      // Earlier releases played hover sounds whenever the single sound switch was on.
      else if (raw.soundMode === undefined && raw.tactileSound === true) prefs.soundMode = 'immersive';
      if (Number.isInteger(raw.volume) && raw.volume >= 0 && raw.volume <= 100) prefs.volume = raw.volume;
      return prefs;
    }

    function createSoundEngine(prefsStore) {
      let audioCtx = null;
      const getCtx = () => {
        const prefs = prefsStore.get();
        if (!prefs.tactileSound || !prefs.volume) return null;
        if (audioCtx !== null && audioCtx.state === 'closed') audioCtx = null;
        if (audioCtx === null) {
          const Ctor = window.AudioContext || window.webkitAudioContext;
          if (typeof Ctor !== 'function') return null;
          try {
            audioCtx = new Ctor();
          } catch {
            return null;
          }
        }
        try {
          if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
            audioCtx.resume().catch?.(() => {});
          }
        } catch {
          // Ignore resume errors on restricted hosts.
        }
        return audioCtx;
      };
      const tone = (ctx, type, f0, f1, peak, dur, delay = 0) => {
        const now = (ctx.currentTime || 0) + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), now + dur);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peak * prefsStore.get().volume / 100, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.005);
      };
      return {
        playHover(step = 0) {
          const ctx = getCtx();
          if (!ctx) return;
          try {
            const base = 1380 + (step % 5) * 65;
            tone(ctx, 'sine', base, base * 0.86, 0.015, 0.011);
          } catch { /* silent fallback */ }
        },
        playPress(primary = false) {
          const ctx = getCtx();
          if (!ctx) return;
          try {
            tone(ctx, 'sine', 440, 240, 0.036, 0.024);
            tone(ctx, 'triangle', 1850, 820, 0.02, 0.009);
            if (primary) tone(ctx, 'sine', 540, 760, 0.02, 0.036, 0.008);
          } catch { /* silent fallback */ }
        },
        playDial(toLight) {
          const ctx = getCtx();
          if (!ctx) return;
          try {
            tone(ctx, 'triangle', 1200, 480, 0.042, 0.016);
            tone(ctx, 'sine', toLight ? 520 : 480, toLight ? 690 : 340, 0.032, 0.044, 0.006);
          } catch { /* silent fallback */ }
        },
        playTick() {
          const ctx = getCtx();
          if (!ctx) return;
          try {
            tone(ctx, 'sine', 920, 600, 0.03, 0.015);
          } catch { /* silent fallback */ }
        },
        playCopy() {
          const ctx = getCtx();
          if (!ctx) return;
          try {
            tone(ctx, 'sine', 1180, 1240, 0.022, 0.042);
            tone(ctx, 'sine', 1560, 1620, 0.018, 0.06, 0.032);
          } catch { /* silent fallback */ }
        },
        playComplete() {
          const ctx = getCtx();
          if (!ctx) return;
          try {
            tone(ctx, 'sine', 660, 680, 0.028, 0.075);
            tone(ctx, 'sine', 990, 1020, 0.024, 0.095, 0.055);
          } catch { /* silent fallback */ }
        },
        dispose() {
          const current = audioCtx;
          audioCtx = null;
          if (current !== null) {
            try { current.close?.()?.catch?.(() => {}); } catch { /* already closed */ }
          }
        },
      };
    }

    function createPrefsStore() {
      let current = { ...DEFAULT_PREFS };
      try {
        const stored = window.localStorage.getItem(PREFS_KEY);
        if (stored) current = sanitizePrefs(JSON.parse(stored));
      } catch {
        current = { ...DEFAULT_PREFS };
      }
      const listeners = new Set();
      const save = () => {
        try {
          window.localStorage.setItem(PREFS_KEY, JSON.stringify(current));
        } catch {
          // Session-only prefs when storage is unavailable.
        }
      };
      return {
        get() { return current; },
        update(patch) {
          const prev = current;
          current = sanitizePrefs({ ...current, ...patch });
          save();
          for (const listener of [...listeners]) listener(current, prev);
        },
        subscribe(fn) {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
      };
    }

    return {
      apply(ctx) {
        const prefsStore = createPrefsStore();
        const sound = createSoundEngine(prefsStore);
        const timing = createTiming(prefsStore);
        const i18n = createTranslator(ctx);
        let cachedWcoRight = computeTitlebarInsets().wcoRight;
        const pruneDisconnected = (set) => {
          for (const el of set) {
            if (!el.isConnected) set.delete(el);
          }
        };

        ctx.effect(() => {
          const html = document.documentElement;
          let windowBlurred = false;
          const syncPaused = () => {
            if (windowBlurred || document.hidden) {
              html.setAttribute('data-dsh-ui-motion-paused', '1');
            } else {
              html.removeAttribute('data-dsh-ui-motion-paused');
            }
          };
          const onWindowBlur = () => { windowBlurred = true; syncPaused(); };
          const onWindowFocus = () => { windowBlurred = false; syncPaused(); };
          const onVisibilityChange = () => syncPaused();
          const syncHtmlAttrs = (prefs) => {
            html.setAttribute('data-dsh-ui-motion-light', prefs.lightLevel);
            html.setAttribute('data-dsh-ui-motion-speed', prefs.speed);
            html.toggleAttribute('data-dsh-ui-motion-no-stream', !prefs.streamBorder);
          };
          syncHtmlAttrs(prefsStore.get());
          syncPaused();
          const unsubPrefs = prefsStore.subscribe((next, prev) => {
            syncHtmlAttrs(next);
            if (prev.tactileSound && (!next.tactileSound || !next.volume)) sound.dispose();
          });
          window.addEventListener('blur', onWindowBlur);
          window.addEventListener('focus', onWindowFocus);
          document.addEventListener('visibilitychange', onVisibilityChange);
          return () => {
            unsubPrefs();
            window.removeEventListener('blur', onWindowBlur);
            window.removeEventListener('focus', onWindowFocus);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            html.removeAttribute('data-dsh-ui-motion-light');
            html.removeAttribute('data-dsh-ui-motion-speed');
            html.removeAttribute('data-dsh-ui-motion-no-stream');
            html.removeAttribute('data-dsh-ui-motion-paused');
            sound.dispose();
          };
        }, 'ui-motion: preferences');

        /*
         * Tactile micro-sound interactions (opt-in via popover) & copy shimmer:
         * airy watch-crown hover detents across sidebar/menus/controls/dialogs
         * with 42ms sweep throttling, a deeper two-layer click sound on press,
         * and a bright chime + luminous flash on code copy buttons.
         */
        ctx.effect(() => {
          const SOUND_TARGETS = [
            'button[class*="_panelRow"]',
            'button[class*="_newSession"]',
            '[role="treeitem"][data-row-key]',
            'li[data-files-entry] > div:first-child > button',
            '[data-conversation-tabs] [role="tab"]',
            '[data-composer-card] button[class*="_add"]',
            '[data-composer-card] button[class*="_trigger"]',
            '[data-composer-card] button[class*="_primary"]',
            'button[aria-haspopup="menu"]:has(> [class*="_avatar"])',
            '[role="menuitem"]',
            '[role="option"]',
            '[role="switch"]',
            '[role="checkbox"]',
            '[role="radio"]',
            '[role="dialog"] button',
            'pre button',
            'summary',
            'button[data-section-collapse]',
            TASK_HEADER,
          ].join(', ');
          const PRIMARY_TARGETS = '[data-composer-card] button[class*="_primary"], button[class*="_newSession"]';
          const isDisabledTarget = (el) => Boolean(el.disabled) || el.getAttribute('aria-disabled') === 'true';
          const isCopyButton = (el) => {
            if (!el || el.tagName !== 'BUTTON') return false;
            if (el.hasAttribute('data-copy')) return true;
            const meta = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''} ${el.className || ''}`;
            if (/copy|复制/i.test(meta)) return true;
            const label = (el.textContent || '').trim();
            return label.length > 0 && label.length <= 12 && /^(copy|copied|复制|已复制)$/i.test(label);
          };

          const copyTimers = new Map();
          let lastHovered = null;
          let lastHoverAt = 0;
          let sweepStep = 0;

          const flashCopied = (surface) => {
            if (timing.reduced || !surface) return;
            const existing = copyTimers.get(surface);
            if (existing !== undefined) clearTimeout(existing);
            surface.classList.remove('dsh-ui-motion-copy-flash');
            void surface.offsetWidth;
            surface.classList.add('dsh-ui-motion-copy-flash');
            const tid = setTimeout(() => {
              copyTimers.delete(surface);
              surface.classList.remove('dsh-ui-motion-copy-flash');
            }, timing.ms(480));
            copyTimers.set(surface, tid);
          };

          const onPointerOver = (event) => {
            const prefs = prefsStore.get();
            if (!prefs.tactileSound || prefs.soundMode !== 'immersive' || event.pointerType === 'touch') return;
            if (!(event.target instanceof Element)) {
              lastHovered = null;
              return;
            }
            if (event.target.closest('.dsh-ui-motion-dial, .dsh-ui-motion-popover')) {
              lastHovered = null;
              return;
            }
            const target = event.target.closest(SOUND_TARGETS);
            if (target === null || isDisabledTarget(target)) {
              lastHovered = null;
              return;
            }
            if (target === lastHovered) return;
            lastHovered = target;
            const now = performance.now();
            if (now - lastHoverAt < 42) return;
            sweepStep = now - lastHoverAt > 220 ? 0 : sweepStep + 1;
            lastHoverAt = now;
            sound.playHover(sweepStep);
          };

          const onPointerOut = (event) => {
            if (!event.relatedTarget) lastHovered = null;
          };

          const onClick = (event) => {
            if (!(event.target instanceof Element)) return;
            if (event.target.closest('.dsh-ui-motion-dial, .dsh-ui-motion-popover')) return;
            const clickedBtn = event.target.closest('button');
            if (clickedBtn !== null && !isDisabledTarget(clickedBtn) && isCopyButton(clickedBtn)) {
              flashCopied(clickedBtn.closest('pre') || clickedBtn);
              if (prefsStore.get().tactileSound) sound.playCopy();
              return;
            }
            if (!prefsStore.get().tactileSound) return;
            const target = event.target.closest(SOUND_TARGETS);
            if (target === null || isDisabledTarget(target)) return;
            if (target.matches(TASK_HEADER) && target.getAttribute('aria-expanded') === 'false') {
              const prog = target.querySelector('[class*="_progress"]');
              const m = (prog?.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
              if (m && Number(m[2]) > 0 && Number(m[1]) === Number(m[2])) return;
            }
            sound.playPress(target.matches(PRIMARY_TARGETS));
          };

          window.addEventListener('pointerover', onPointerOver, { passive: true });
          window.addEventListener('pointerout', onPointerOut, { passive: true });
          window.addEventListener('click', onClick, { capture: true, passive: true });
          return () => {
            window.removeEventListener('pointerover', onPointerOver);
            window.removeEventListener('pointerout', onPointerOut);
            window.removeEventListener('click', onClick, { capture: true });
            for (const [surface, tid] of copyTimers) {
              clearTimeout(tid);
              surface.classList.remove('dsh-ui-motion-copy-flash');
            }
            copyTimers.clear();
            lastHovered = null;
          };
        }, 'ui-motion: tactile sound');

        /*
         * Desktop chrome polish: WCO-masked overhead skylight veil, frosted-white
         * press bloom ripple, and hold-aware contact-point rim flare on direct
         * interactive optical targets (excluding container surfaces).
         */
        ctx.effect(() => {
          const RIPPLE_TARGETS = [
            'button',
            'a[href]',
            'summary',
            '[role="button"]',
            '[role="tab"]',
            '[role="menuitem"]',
            '[role="option"]',
            '[role="treeitem"]',
            '[role="switch"]',
            '[role="checkbox"]',
            '[role="radio"]',
          ].join(', ');
          const PRESS_FLASH_TARGETS = [...OPTICAL_DUAL_CONTROLS, ...OPTICAL_SINGLE_CONTROLS].join(', ');
          const activeRipples = new Set();
          const pressFlashTimers = new Map();
          const pressTouched = new Set();

          const ambient = document.createElement('div');
          ambient.className = 'dsh-ui-motion-ambient';
          ambient.setAttribute('aria-hidden', 'true');
          document.body.appendChild(ambient);

          let heldPressEl = null;
          let heldPressRect = null;
          let ambientFrame = 0;
          let ambientClientX = 0;
          let ambientClientY = 0;

          const removeRipple = (entry) => {
            if (!activeRipples.delete(entry)) return;
            try { entry.anim?.cancel(); } catch { /* already finished */ }
            entry.node.remove();
          };
          const invalidateHeldRect = () => {
            heldPressRect = null;
          };
          const cancelAmbientFrame = () => {
            if (ambientFrame !== 0) {
              cancelAnimationFrame(ambientFrame);
              ambientFrame = 0;
            }
          };
          const clearAllPressFlashes = () => {
            heldPressRect = null;
            if (heldPressEl !== null) {
              heldPressEl.removeAttribute('data-dsh-ui-motion-press-flash');
              heldPressEl = null;
            }
            for (const [el, tid] of pressFlashTimers) {
              clearTimeout(tid);
              el.removeAttribute('data-dsh-ui-motion-press-flash');
            }
            pressFlashTimers.clear();
          };
          const stampPressCoords = (el, clientX, clientY, cachedRect = null) => {
            const rect = cachedRect || el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              el.style.setProperty('--dsh-ui-motion-pointer-x', `${Math.round(clientX - rect.left)}px`);
              el.style.setProperty('--dsh-ui-motion-pointer-y', `${Math.round(clientY - rect.top)}px`);
              pressTouched.add(el);
            }
            return rect;
          };
          const startPressHold = (el, clientX, clientY) => {
            if (heldPressEl !== null && heldPressEl !== el) {
              const prevEl = heldPressEl;
              heldPressEl = null;
              heldPressRect = null;
              schedulePressDecay(prevEl);
            }
            heldPressRect = stampPressCoords(el, clientX, clientY);
            const existing = pressFlashTimers.get(el);
            if (existing !== undefined) {
              clearTimeout(existing);
              pressFlashTimers.delete(el);
            }
            el.setAttribute('data-dsh-ui-motion-press-flash', '1');
            heldPressEl = el;
          };
          const schedulePressDecay = (el) => {
            if (el === null) return;
            const existing = pressFlashTimers.get(el);
            if (existing !== undefined) clearTimeout(existing);
            const tid = setTimeout(() => {
              pressFlashTimers.delete(el);
              if (heldPressEl !== el) el.removeAttribute('data-dsh-ui-motion-press-flash');
            }, timing.ms(260));
            pressFlashTimers.set(el, tid);
          };

          const paintAmbient = () => {
            ambientFrame = 0;
            if (timing.reduced) return;
            if (heldPressEl !== null && heldPressEl.isConnected) {
              heldPressRect = stampPressCoords(heldPressEl, ambientClientX, ambientClientY, heldPressRect);
            }
            if (ambient.hidden) return;
            const vw = Math.max(1, Number(window.innerWidth) || 1280);
            const maxPct = cachedWcoRight > 0
              ? Math.max(24, Math.min(76, ((vw - cachedWcoRight - 140) / vw) * 100))
              : 88;
            const pct = Math.min(maxPct, Math.max(10, (ambientClientX / vw) * 100));
            ambient.style.setProperty('--dsh-ui-motion-ambient-x', `${pct.toFixed(1)}%`);
          };
          const onAmbientMove = (event) => {
            if (timing.reduced || (ambient.hidden && !heldPressEl)) return;
            ambientClientX = event.clientX;
            ambientClientY = event.clientY;
            if (ambientFrame === 0) ambientFrame = requestAnimationFrame(paintAmbient);
          };
          const onPointerUp = () => {
            pruneDisconnected(pressTouched);
            heldPressRect = null;
            if (heldPressEl === null) return;
            const released = heldPressEl;
            heldPressEl = null;
            schedulePressDecay(released);
          };
          const onPointerCancel = () => {
            cancelAmbientFrame();
            pruneDisconnected(pressTouched);
            clearAllPressFlashes();
          };

          const onPointerDown = (event) => {
            if (timing.reduced || event.button !== 0) return;
            if (!(event.target instanceof Element)) return;
            if (event.target.closest('.dsh-ui-motion-dial')) return;
            const target = event.target.closest(RIPPLE_TARGETS);
            if (target === null || target.disabled || target.getAttribute('aria-disabled') === 'true') return;

            const flashEl = target.closest(PRESS_FLASH_TARGETS);
            if (flashEl !== null) {
              // Keep optical press light strictly clipped inside frosted controls.
              startPressHold(flashEl, event.clientX, event.clientY);
              return;
            }

            const prefs = prefsStore.get();

            if (activeRipples.size >= 6) {
              removeRipple(activeRipples.values().next().value);
            }
            const node = document.createElement('span');
            node.className = 'dsh-ui-motion-ripple';
            node.setAttribute('aria-hidden', 'true');
            node.style.left = `${Math.round(event.clientX)}px`;
            node.style.top = `${Math.round(event.clientY)}px`;
            document.body.appendChild(node);

            const peakOpacity = prefs.lightLevel === 'weak' ? 0.52 : (prefs.lightLevel === 'strong' ? 0.9 : 0.72);
            const duration = timing.ms(380);
            const keyframes = [
              { transform: 'scale(0.18)', opacity: peakOpacity },
              { transform: 'scale(1.26)', opacity: 0 },
            ];

            const entry = { node, anim: null };
            activeRipples.add(entry);
            if (typeof node.animate === 'function') {
              const anim = node.animate(
                keyframes,
                {
                  duration,
                  easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                },
              );
              entry.anim = anim;
              anim.finished.then(() => removeRipple(entry), () => removeRipple(entry));
            } else {
              removeRipple(entry);
            }
          };

          const syncAmbient = () => {
            ambient.hidden = timing.reduced || !prefsStore.get().ambient;
          };
          syncAmbient();
          const unsubscribeAmbient = prefsStore.subscribe(syncAmbient);
          const onReducedMotionChange = () => {
            syncAmbient();
            if (timing.reduced) {
              cancelAmbientFrame();
              clearAllPressFlashes();
              for (const entry of [...activeRipples]) removeRipple(entry);
            }
          };

          const unsubscribeMotion = timing.onReductionChange(onReducedMotionChange);
          window.addEventListener('pointerdown', onPointerDown, { passive: true });
          window.addEventListener('pointerup', onPointerUp, { passive: true });
          window.addEventListener('pointercancel', onPointerCancel, { passive: true });
          window.addEventListener('pointermove', onAmbientMove, { passive: true });
          window.addEventListener('scroll', invalidateHeldRect, { capture: true, passive: true });
          window.addEventListener('resize', invalidateHeldRect, { passive: true });
          window.addEventListener('blur', onPointerCancel);
          return () => {
            unsubscribeMotion();
            window.removeEventListener('pointerdown', onPointerDown);
            window.removeEventListener('pointerup', onPointerUp);
            window.removeEventListener('pointercancel', onPointerCancel);
            window.removeEventListener('pointermove', onAmbientMove);
            window.removeEventListener('scroll', invalidateHeldRect, { capture: true });
            window.removeEventListener('resize', invalidateHeldRect);
            window.removeEventListener('blur', onPointerCancel);
            cancelAmbientFrame();
            clearAllPressFlashes();
            for (const el of pressTouched) {
              el.style.removeProperty('--dsh-ui-motion-pointer-x');
              el.style.removeProperty('--dsh-ui-motion-pointer-y');
            }
            pressTouched.clear();
            for (const entry of [...activeRipples]) removeRipple(entry);
            unsubscribeAmbient();
            ambient.remove();
          };
        }, 'ui-motion: chrome polish');

        ctx.effect(() => {
          const sheet = document.createElement('style');
          sheet.setAttribute('data-dsh-ui-motion', '');
          const render = () => {
            document.documentElement.toggleAttribute('data-dsh-ui-motion-reduced', timing.reduced);
            sheet.textContent = timing.reduced ? themeStyles(false) : CSS + themeStyles(true);
          };
          render();
          document.head.appendChild(sheet);
          const unsubscribe = timing.onReductionChange(render);
          return () => {
            unsubscribe();
            document.documentElement.removeAttribute('data-dsh-ui-motion-reduced');
            sheet.remove();
          };
        }, 'ui-motion: stylesheet');

        /*
         * The task list is conditionally mounted by React: CSS alone can
         * ease its appearance, but closing would remove the node immediately.
         * This one delegated capture listener lets the collapse finish as a
         * real height animation, then replays the click so React updates its
         * own aria-expanded state. No timers or polling are involved.
         */
        ctx.effect(() => {
          const activeAnimations = new Map();
          const collapsing = new WeakSet();
          const resuming = new WeakSet();
          const openWatchers = new Set();
          const celebrateTimers = new Map();
          let disposed = false;

          const maybeCelebrate = (trigger) => {
            const progress = trigger.querySelector('[class*="_progress"]');
            const lead = trigger.querySelector('[class*="_lead"]');
            if (!(progress instanceof Element) || !(lead instanceof Element)) return;
            const m = (progress.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
            if (!m) return;
            const done = Number(m[1]);
            const total = Number(m[2]);
            if (total <= 0 || done !== total) return;
            const existing = celebrateTimers.get(lead);
            if (existing !== undefined) clearTimeout(existing);
            lead.classList.remove('dsh-ui-motion-celebrate');
            void lead.offsetWidth;
            lead.classList.add('dsh-ui-motion-celebrate');
            sound.playComplete();
            const tid = setTimeout(() => {
              celebrateTimers.delete(lead);
              lead.classList.remove('dsh-ui-motion-celebrate');
            }, timing.ms(650));
            celebrateTimers.set(lead, tid);
          };

          const restoreList = (list, entry) => {
            if (activeAnimations.get(list) !== entry) return;
            activeAnimations.delete(list);
            list.style.overflowY = entry.overflowY;
            list.classList.remove('dsh-ui-motion-closing');
          };

          const animateList = (list, opening) => {
            const previous = activeAnimations.get(list);
            const measured = list.getBoundingClientRect().height;
            const current = getComputedStyle(list);
            const parent = list.parentElement;
            const gap = parent === null ? 0 : (parseFloat(getComputedStyle(parent).rowGap) || 0);

            const overflowY = previous?.overflowY ?? list.style.overflowY;
            previous?.animation.cancel();
            list.style.overflowY = 'hidden';
            list.classList.toggle('dsh-ui-motion-closing', !opening);

            const start = opening
              ? {
                  height: '0px',
                  marginTop: `${-gap}px`,
                }
              : {
                  height: `${measured}px`,
                  marginTop: current.marginTop,
                };
            const end = opening
              ? {
                  height: `${measured}px`,
                  marginTop: '0px',
                }
              : {
                  height: '0px',
                  marginTop: `${-gap}px`,
                };

            const animation = list.animate([start, end], {
              duration: timing.ms(opening ? DURATIONS.expand : DURATIONS.base),
              easing: opening
                ? 'cubic-bezier(0.22, 1.28, 0.36, 1)'
                : 'cubic-bezier(0.4, 0, 0.2, 1)',
            });
            const entry = { animation, overflowY };
            activeAnimations.set(list, entry);
            const finish = () => restoreList(list, entry);
            return animation.finished.then(finish, finish);
          };

          const animateAfterOpen = (trigger) => {
            const parent = trigger.parentElement;
            if (parent === null || disposed) return;
            let attempts = 0;
            let raf = 0;
            let finished = false;
            const observer = new MutationObserver(() => {
              start();
            });
            const cleanup = () => {
              finished = true;
              if (raf !== 0) cancelAnimationFrame(raf);
              raf = 0;
              observer.disconnect();
              openWatchers.delete(cleanup);
            };
            const start = () => {
              if (finished) return true;
              if (disposed || timing.reduced || !trigger.isConnected) {
                finished = true;
                cleanup();
                return true;
              }
              if (trigger.getAttribute('aria-expanded') !== 'true') return false;
              const list = trigger.nextElementSibling;
              if (
                !(list instanceof HTMLElement)
                || !list.matches(TASK_LIST)
                || list.getBoundingClientRect().height <= 0
              ) {
                return false;
              }
              finished = true;
              cleanup();
              if (!activeAnimations.has(list)) animateList(list, true);
              return true;
            };
            const poll = () => {
              if (start()) return;
              attempts += 1;
              if (attempts <= 10) {
                raf = requestAnimationFrame(poll);
              } else {
                cleanup();
              }
            };
            openWatchers.add(cleanup);
            // The observer fires in the microtask right after React inserts
            // the list, before the first paint, so no full-height frame leaks.
            observer.observe(parent, { childList: true });
            queueMicrotask(() => {
              if (!start()) raf = requestAnimationFrame(poll);
            });
          };

          const onClick = (event) => {
            if (!(event.target instanceof Element)) return;
            const trigger = event.target.closest(TASK_HEADER);
            if (trigger === null) return;

            if (resuming.has(trigger)) {
              resuming.delete(trigger);
              return;
            }
            if (timing.reduced) return;

            const expanded = trigger.getAttribute('aria-expanded');
            if (expanded === 'false') {
              maybeCelebrate(trigger);
              animateAfterOpen(trigger);
              return;
            }
            if (expanded !== 'true') return;

            const list = trigger.nextElementSibling;
            if (!(list instanceof HTMLElement) || !list.matches(TASK_LIST)) return;
            if (typeof list.animate !== 'function') return;
            if (list.getBoundingClientRect().height <= 0) return;

            if (collapsing.has(trigger)) {
              event.preventDefault();
              event.stopImmediatePropagation();
              return;
            }

            event.preventDefault();
            event.stopImmediatePropagation();
            collapsing.add(trigger);
            animateList(list, false).then(() => {
              collapsing.delete(trigger);
              // Do not replay an old gesture into a different list or after the host has handled it.
              if (disposed || !trigger.isConnected || trigger.nextElementSibling !== list) return;
              if (trigger.getAttribute('aria-expanded') !== 'true') return;
              resuming.add(trigger);
              trigger.click();
            });
          };

          const stopTaskMotion = () => {
            for (const cleanup of [...openWatchers]) cleanup();
            for (const [list, entry] of activeAnimations) {
              entry.animation.cancel();
              restoreList(list, entry);
            }
            for (const [lead, tid] of celebrateTimers) {
              clearTimeout(tid);
              lead.classList.remove('dsh-ui-motion-celebrate');
            }
            celebrateTimers.clear();
          };
          const unsubscribeMotion = timing.onReductionChange(() => {
            if (timing.reduced) stopTaskMotion();
          });
          window.addEventListener('click', onClick, true);
          return () => {
            disposed = true;
            window.removeEventListener('click', onClick, true);
            unsubscribeMotion();
            stopTaskMotion();
          };
        }, 'ui-motion: task disclosure animation');

        /*
         * Pointer light & spatial proximity rim engine: one passive delegated
         * listener feeds cursor coordinates, nested container sync, magnetic
         * pull, and bounded sibling proximity rims. Rects are cached in a
         * WeakMap invalidated on scroll/resize/click/input; nothing runs while
         * the pointer is still, and all state clears on teardown.
         */
        ctx.effect(() => {
          const TARGETS = [
            ...OPTICAL_DUAL_CONTROLS,
            '.dsh-ui-motion-dial',
            ...OPTICAL_SINGLE_CONTROLS,
            '[data-composer-card]',
            'pre',
            '.dsh-ui-motion-popover',
          ].join(', ');
          const OPTICAL_CONTAINERS = '[data-composer-card], .dsh-ui-motion-popover';
          const COMPOSER_BUTTONS = 'button[class*="_add"], button[class*="_trigger"], button[class*="_primary"]';
          const FILE_ROW_SEL = 'li[data-files-entry] > div:first-child:has(> button)';
          const magneticMaxFor = (el) => {
            if (el.matches('[data-composer-card] button[class*="_primary"]')) return 3;
            if (el.matches('button[class*="_newSession"], .dsh-ui-motion-dial')) return 2.5;
            return 0;
          };

          const touched = new Set();
          const magTouched = new Set();
          const proxLit = new Set();
          let rectCache = new WeakMap();
          let frame = 0;
          let active = null;
          let activeAncestor = null;
          let proxHit = null;
          let lastGroupContainer = null;
          let lastGroupAnchorIdx = -1;
          let pointerX = 0;
          let pointerY = 0;

          const getCachedRect = (el) => {
            let rect = rectCache.get(el);
            if (rect === undefined) {
              rect = el.getBoundingClientRect();
              rectCache.set(el, rect);
            }
            return rect;
          };
          const invalidateBounds = () => {
            rectCache = new WeakMap();
            pruneDisconnected(touched);
            pruneDisconnected(magTouched);
          };
          const clearProximity = (keepSet = null) => {
            for (const el of [...proxLit]) {
              if (keepSet !== null && keepSet.has(el)) continue;
              el.removeAttribute('data-dsh-ui-motion-prox');
              el.style.removeProperty('--dsh-ui-motion-prox-strength');
              if (el !== active && el !== activeAncestor) {
                el.style.removeProperty('--dsh-ui-motion-pointer-x');
                el.style.removeProperty('--dsh-ui-motion-pointer-y');
              }
              proxLit.delete(el);
            }
          };
          const sliceNeighbors = (list, anchorIdx, excludeEl) => {
            const cap = 12;
            const extra = excludeEl !== null && anchorIdx >= 0 ? 1 : 0;
            let start = 0;
            let end = list.length;
            if (list.length > cap) {
              const center = anchorIdx >= 0 ? anchorIdx : 0;
              start = Math.max(0, center - 6);
              end = Math.min(list.length, start + cap + extra);
              if (end - start < cap + extra) {
                start = Math.max(0, end - (cap + extra));
              }
            }
            const out = [];
            for (let i = start; i < end; i += 1) {
              if (list[i] !== excludeEl) out.push(list[i]);
              if (out.length >= cap) break;
            }
            return out;
          };
          const resolveProximityGroup = (hitEl, activeEl) => {
            if (hitEl === null || !hitEl.isConnected) return null;
            const composer = hitEl.closest('[data-composer-card]');
            if (composer !== null) {
              const items = [...composer.querySelectorAll(COMPOSER_BUTTONS)];
              if (items.length > 0) {
                const idx = activeEl ? items.indexOf(activeEl) : -1;
                return { container: composer, items: sliceNeighbors(items, idx, activeEl), anchorIdx: idx };
              }
            }
            const tablist = hitEl.closest('[data-conversation-tabs]');
            if (tablist !== null) {
              const items = [...tablist.querySelectorAll('[role="tab"]')];
              if (items.length > 0) {
                const idx = activeEl ? items.indexOf(activeEl) : -1;
                return { container: tablist, items: sliceNeighbors(items, idx, activeEl), anchorIdx: idx };
              }
            }
            const directFileList = hitEl.tagName === 'UL' && [...hitEl.children].some((c) => c.hasAttribute('data-files-entry'))
              ? hitEl
              : null;
            const fileList = directFileList || hitEl.closest('li[data-files-entry]')?.parentElement || null;
            if (fileList !== null) {
              const items = [];
              for (const li of fileList.children) {
                if (!li.hasAttribute('data-files-entry')) continue;
                const row = li.firstElementChild;
                if (row && row.matches(FILE_ROW_SEL)) items.push(row);
              }
              if (items.length > 0) {
                const idx = activeEl ? items.indexOf(activeEl) : (fileList === lastGroupContainer ? lastGroupAnchorIdx : -1);
                return { container: fileList, items: sliceNeighbors(items, idx, activeEl), anchorIdx: idx };
              }
            }
            if (activeEl !== null && activeEl.parentElement !== null) {
              if (activeEl.matches('[role="treeitem"][data-row-key]')) {
                const parent = activeEl.parentElement;
                const items = [...parent.children].filter((c) => c.matches('[role="treeitem"][data-row-key]'));
                const idx = items.indexOf(activeEl);
                return { container: parent, items: sliceNeighbors(items, idx, activeEl), anchorIdx: idx };
              }
              if (activeEl.matches('button[class*="_panelRow"]')) {
                const parent = activeEl.parentElement;
                const items = [...parent.children].filter((c) => c.matches('button[class*="_panelRow"]'));
                const idx = items.indexOf(activeEl);
                return { container: parent, items: sliceNeighbors(items, idx, activeEl), anchorIdx: idx };
              }
            }
            // Gap hit directly on a sidebar container holding treeitems or panelRows
            if (hitEl !== document.body && hitEl !== document.documentElement) {
              const children = [...hitEl.children];
              if (children.length > 0) {
                const treeItems = children.filter((c) => c.matches('[role="treeitem"][data-row-key]'));
                if (treeItems.length > 0) {
                  const idx = hitEl === lastGroupContainer ? lastGroupAnchorIdx : -1;
                  return { container: hitEl, items: sliceNeighbors(treeItems, idx, null), anchorIdx: idx };
                }
                const panelRows = children.filter((c) => c.matches('button[class*="_panelRow"]'));
                if (panelRows.length > 0) {
                  const idx = hitEl === lastGroupContainer ? lastGroupAnchorIdx : -1;
                  return { container: hitEl, items: sliceNeighbors(panelRows, idx, null), anchorIdx: idx };
                }
              }
            }
            return null;
          };

          const paint = () => {
            frame = 0;
            const prefs = prefsStore.get();

            if (active !== null && !active.isConnected) {
              active = null;
              activeAncestor = null;
            }
            if (activeAncestor !== null && !activeAncestor.isConnected) {
              activeAncestor = null;
            }
            if (active !== null) {
              const activeBounds = getCachedRect(active);
              active.style.setProperty('--dsh-ui-motion-pointer-x', `${Math.round(pointerX - activeBounds.left)}px`);
              active.style.setProperty('--dsh-ui-motion-pointer-y', `${Math.round(pointerY - activeBounds.top)}px`);
              if (activeAncestor !== null) {
                const ancBounds = getCachedRect(activeAncestor);
                activeAncestor.style.setProperty('--dsh-ui-motion-pointer-x', `${Math.round(pointerX - ancBounds.left)}px`);
                activeAncestor.style.setProperty('--dsh-ui-motion-pointer-y', `${Math.round(pointerY - ancBounds.top)}px`);
              }
              const maxPull = prefs.magnetic ? magneticMaxFor(active) : 0;
              if (maxPull > 0 && activeBounds.width > 0 && activeBounds.height > 0) {
                const cx = activeBounds.left + activeBounds.width / 2;
                const cy = activeBounds.top + activeBounds.height / 2;
                const nx = Math.max(-1, Math.min(1, (pointerX - cx) / (activeBounds.width / 2)));
                const ny = Math.max(-1, Math.min(1, (pointerY - cy) / (activeBounds.height / 2)));
                active.style.setProperty('--dsh-ui-motion-mag-x', `${(nx * maxPull).toFixed(2)}px`);
                active.style.setProperty('--dsh-ui-motion-mag-y', `${(ny * maxPull).toFixed(2)}px`);
                magTouched.add(active);
              }
            }

            if (!prefs.nearbyLight || prefs.lightLevel === 'weak') {
              clearProximity();
              return;
            }

            const group = resolveProximityGroup(proxHit, active);
            if (group === null) {
              clearProximity();
              lastGroupContainer = null;
              lastGroupAnchorIdx = -1;
              return;
            }
            lastGroupContainer = group.container;
            if (group.anchorIdx >= 0) lastGroupAnchorIdx = group.anchorIdx;

            const proxRadius = prefs.lightLevel === 'strong' ? 240 : 164;
            const nextLit = new Set();
            for (const candidate of group.items) {
              if (!candidate.isConnected) continue;
              const rect = getCachedRect(candidate);
              if (rect.width <= 0 || rect.height <= 0) continue;
              const dx = Math.max(rect.left - pointerX, 0, pointerX - rect.right);
              const dy = Math.max(rect.top - pointerY, 0, pointerY - rect.bottom);
              const dist = Math.hypot(dx, dy);
              if (dist <= proxRadius) {
                candidate.style.setProperty('--dsh-ui-motion-pointer-x', `${Math.round(pointerX - rect.left)}px`);
                candidate.style.setProperty('--dsh-ui-motion-pointer-y', `${Math.round(pointerY - rect.top)}px`);
                candidate.style.setProperty('--dsh-ui-motion-prox-strength', (1 - dist / proxRadius).toFixed(3));
                candidate.setAttribute('data-dsh-ui-motion-prox', '1');
                touched.add(candidate);
                proxLit.add(candidate);
                nextLit.add(candidate);
              }
            }
            clearProximity(nextLit);
          };

          const onPointerMove = (event) => {
            if (timing.reduced || !(event.target instanceof Element)) return;
            const prefs = prefsStore.get();
            const target = event.target.closest(TARGETS);
            if (target === null) {
              const gapGroup = !prefs.nearbyLight || prefs.lightLevel === 'weak' ? null : resolveProximityGroup(event.target, null);
              if (gapGroup === null) {
                active = null;
                activeAncestor = null;
                proxHit = null;
                clearProximity();
                return;
              }
              active = null;
              activeAncestor = null;
              proxHit = event.target;
              pointerX = event.clientX;
              pointerY = event.clientY;
              if (frame === 0) frame = requestAnimationFrame(paint);
              return;
            }
            active = target;
            activeAncestor = target.parentElement
              ? target.parentElement.closest(OPTICAL_CONTAINERS)
              : null;
            proxHit = event.target;
            touched.add(target);
            if (activeAncestor !== null) touched.add(activeAncestor);
            pointerX = event.clientX;
            pointerY = event.clientY;
            if (frame === 0) frame = requestAnimationFrame(paint);
          };
          const resetAllMagnetic = () => {
            if (frame !== 0) {
              cancelAnimationFrame(frame);
              frame = 0;
            }
            pruneDisconnected(touched);
            pruneDisconnected(magTouched);
            for (const element of magTouched) {
              element.style.setProperty('--dsh-ui-motion-mag-x', '0px');
              element.style.setProperty('--dsh-ui-motion-mag-y', '0px');
            }
            active = null;
            activeAncestor = null;
            proxHit = null;
            clearProximity();
          };
          const onPointerLeave = (event) => {
            if (!(event.target instanceof Element)) return;
            if (event.target === document.documentElement || event.target === document.body) {
              resetAllMagnetic();
              return;
            }
            if (magTouched.has(event.target)) {
              event.target.style.setProperty('--dsh-ui-motion-mag-x', '0px');
              event.target.style.setProperty('--dsh-ui-motion-mag-y', '0px');
              if (active === event.target) {
                active = null;
                activeAncestor = null;
              }
            }
          };

          const unsubPrefs = prefsStore.subscribe((next, prev) => {
            if (!next.nearbyLight || next.lightLevel === 'weak') clearProximity();
            if (!next.magnetic && prev.magnetic) resetAllMagnetic();
          });
          const onReducedMotionChange = () => {
            if (timing.reduced) resetAllMagnetic();
          };

          const unsubscribeMotion = timing.onReductionChange(onReducedMotionChange);
          window.addEventListener('pointermove', onPointerMove, { passive: true });
          window.addEventListener('pointerleave', onPointerLeave, { capture: true, passive: true });
          window.addEventListener('pointercancel', onPointerLeave, { capture: true, passive: true });
          window.addEventListener('blur', resetAllMagnetic);
          window.addEventListener('scroll', invalidateBounds, { capture: true, passive: true });
          window.addEventListener('resize', invalidateBounds, { passive: true });
          window.addEventListener('click', invalidateBounds, { capture: true, passive: true });
          window.addEventListener('input', invalidateBounds, { capture: true, passive: true });
          return () => {
            unsubPrefs();
            unsubscribeMotion();
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerleave', onPointerLeave, { capture: true });
            window.removeEventListener('pointercancel', onPointerLeave, { capture: true });
            window.removeEventListener('blur', resetAllMagnetic);
            window.removeEventListener('scroll', invalidateBounds, { capture: true });
            window.removeEventListener('resize', invalidateBounds);
            window.removeEventListener('click', invalidateBounds, { capture: true });
            window.removeEventListener('input', invalidateBounds, { capture: true });
            if (frame !== 0) cancelAnimationFrame(frame);
            active = null;
            activeAncestor = null;
            proxHit = null;
            lastGroupContainer = null;
            lastGroupAnchorIdx = -1;
            clearProximity();
            for (const element of touched) {
              element.style.removeProperty('--dsh-ui-motion-pointer-x');
              element.style.removeProperty('--dsh-ui-motion-pointer-y');
            }
            for (const element of magTouched) {
              element.style.removeProperty('--dsh-ui-motion-mag-x');
              element.style.removeProperty('--dsh-ui-motion-mag-y');
            }
            touched.clear();
            magTouched.clear();
            proxLit.clear();
          };
        }, 'ui-motion: pointer light');

        /*
         * Shared-element morphing indicators for conversation tabs and sidebar
         * active selections. Mounted lazily on user navigation and removed on
         * dial-only or teardown so idle DOM stays untouched.
         */
        ctx.effect(() => {
          const SESSION_SELECTED = '[role="treeitem"][data-row-key^="session:"][aria-selected="true"]';
          const watchedHosts = new Map();
          const originalPositions = new WeakMap();
          const hostSelected = new WeakMap();
          const lastRects = new WeakMap();
          const pendingSync = new Map();
          let syncFrame = 0;

          const relativeRect = (host, item) => {
            const hr = host.getBoundingClientRect();
            const ir = item.getBoundingClientRect();
            return {
              left: ir.left - hr.left + (host.scrollLeft || 0),
              top: ir.top - hr.top + (host.scrollTop || 0),
              width: ir.width,
              height: ir.height,
            };
          };

          // A host can stay mounted while its selection is empty between renders.
          const clearIndicator = (host) => {
            const entry = watchedHosts.get(host);
            if (!entry?.bar) return;
            entry.animation?.cancel();
            entry.animation = null;
            entry.bar.remove();
            entry.bar = null;
            host.removeAttribute(entry.kind === 'tab' ? 'data-dsh-ui-motion-ink-active' : 'data-dsh-ui-motion-pill-active');
            hostSelected.delete(host);
            if (originalPositions.has(host)) {
              host.style.position = originalPositions.get(host);
              originalPositions.delete(host);
            }
          };

          const detachHost = (host) => {
            const entry = watchedHosts.get(host);
            entry?.mo.disconnect();
            entry?.ro?.disconnect();
            clearIndicator(host);
            watchedHosts.delete(host);
            lastRects.delete(host);
            pendingSync.delete(host);
          };

          const cleanupIndicators = () => {
            if (syncFrame !== 0) {
              cancelAnimationFrame(syncFrame);
              syncFrame = 0;
            }
            pendingSync.clear();
            for (const host of watchedHosts.keys()) detachHost(host);
          };

          const watchHost = (host, kind, bar) => {
            const existing = watchedHosts.get(host);
            if (existing) {
              existing.bar = bar;
              return;
            }
            const mo = new MutationObserver(() => {
              scheduleHostSync(host, kind, null, null);
            });
            mo.observe(host, {
              childList: true,
              subtree: true,
              attributes: true,
              attributeFilter: ['aria-selected'],
            });
            let ro = null;
            if (typeof ResizeObserver === 'function') {
              ro = new ResizeObserver(() => {
                scheduleHostSync(host, kind, null, false);
              });
              ro.observe(host);
            }
            watchedHosts.set(host, { kind, bar, mo, ro });
          };

          const moveIndicator = (host, from, to, axis) => {
            const entry = watchedHosts.get(host);
            if (from && entry.animation) {
              // A fast reversal must start at the visible box, not the last requested destination.
              const visible = relativeRect(host, entry.bar);
              if (visible.width > 0 && visible.height > 0) from = visible;
              entry.animation.cancel();
              entry.animation = null;
            }
            const duration = timing.ms(axis === 'x' ? DURATIONS.tab : DURATIONS.session);
            const animation = animateMorphBar(entry.bar, from, to, axis, duration);
            if (!animation) return;
            entry.animation = animation;
            const release = () => {
              if (entry.animation === animation) entry.animation = null;
            };
            animation.finished.then(release, release);
          };

          const syncTabInk = (tablist, prevRect, animate = true) => {
            if (!tablist.isConnected || timing.reduced) {
              if (!tablist.isConnected) detachHost(tablist);
              return;
            }
            const selected = tablist.querySelector('[role="tab"][aria-selected="true"]');
            if (!(selected instanceof HTMLElement)) {
              clearIndicator(tablist);
              return;
            }
            let bar = tablist.querySelector('.dsh-ui-motion-tab-ink');
            if (bar === null) {
              bar = document.createElement('span');
              bar.className = 'dsh-ui-motion-tab-ink';
              bar.setAttribute('aria-hidden', 'true');
              tablist.appendChild(bar);
              tablist.setAttribute('data-dsh-ui-motion-ink-active', '');
              watchHost(tablist, 'tab', bar);
            }
            const raw = relativeRect(tablist, selected);
            // Only write left & width so CSS keeps bottom: -1px and height: 2px.
            const to = { left: raw.left, width: raw.width };
            const from = prevRect || lastRects.get(tablist) || null;
            lastRects.set(tablist, to);
            hostSelected.set(tablist, selected);
            moveIndicator(tablist, animate ? from : null, to, 'x');
          };

          const syncSidebarPill = (container, selector, prevRect, animate = true) => {
            if (!container.isConnected || timing.reduced) {
              if (!container.isConnected) detachHost(container);
              return;
            }
            const selected = container.querySelector(selector);
            if (!(selected instanceof HTMLElement)) {
              clearIndicator(container);
              return;
            }
            for (const [other, entry] of watchedHosts) {
              if (other !== container && entry.kind === 'sidebar') detachHost(other);
            }
            let bar = container.querySelector('.dsh-ui-motion-sidebar-pill');
            if (bar === null) {
              if (getComputedStyle(container).position === 'static') {
                if (!originalPositions.has(container)) originalPositions.set(container, container.style.position);
                container.style.position = 'relative';
              }
              bar = document.createElement('span');
              bar.className = 'dsh-ui-motion-sidebar-pill';
              bar.setAttribute('aria-hidden', 'true');
              container.appendChild(bar);
              container.setAttribute('data-dsh-ui-motion-pill-active', '');
              watchHost(container, 'sidebar', bar);
            }
            const raw = relativeRect(container, selected);
            const to = { left: 2, top: raw.top + 6, width: 3, height: Math.max(12, raw.height - 12) };
            const from = prevRect || lastRects.get(container) || null;
            lastRects.set(container, to);
            hostSelected.set(container, selected);
            moveIndicator(container, animate ? from : null, to, 'y');
          };

          const flushSync = () => {
            syncFrame = 0;
            for (const host of watchedHosts.keys()) {
              if (!host.isConnected) detachHost(host);
            }
            for (const [host, item] of pendingSync) {
              pendingSync.delete(host);
              if (!host.isConnected) {
                detachHost(host);
                continue;
              }
              const selector = item.kind === 'tab' ? '[role="tab"][aria-selected="true"]' : SESSION_SELECTED;
              const nextSelected = host.querySelector(selector);
              const shouldAnimate = item.animate === null
                ? (nextSelected !== null && nextSelected !== hostSelected.get(host))
                : item.animate;
              if (item.kind === 'tab') syncTabInk(host, item.prev, shouldAnimate);
              else syncSidebarPill(host, SESSION_SELECTED, item.prev, shouldAnimate);
            }
          };

          const scheduleHostSync = (host, kind, prev, animate) => {
            if (timing.reduced) return;
            const existing = pendingSync.get(host);
            if (existing) {
              if (existing.prev === null && prev !== null) existing.prev = prev;
              if (animate === true || existing.animate === true) existing.animate = true;
              else if (animate === null && existing.animate === false) existing.animate = null;
            } else {
              pendingSync.set(host, { kind, prev, animate });
            }
            if (syncFrame === 0) syncFrame = requestAnimationFrame(flushSync);
          };

          const onResize = () => {
            if (timing.reduced) return;
            for (const [host, entry] of watchedHosts) {
              if (!host.isConnected) detachHost(host);
              else scheduleHostSync(host, entry.kind, null, false);
            }
          };

          const onNavigate = (event) => {
            if (timing.reduced || !(event.target instanceof Element)) return;
            if (event.type === 'keydown' && !['Enter', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
              return;
            }
            const tab = event.target.closest('[data-conversation-tabs] [role="tab"]');
            if (tab !== null) {
              const tablist = tab.closest('[data-conversation-tabs]');
              if (tablist !== null) {
                const currentSelected = tablist.querySelector('[role="tab"][aria-selected="true"]');
                const prev = currentSelected instanceof HTMLElement
                  ? (() => { const r = relativeRect(tablist, currentSelected); return { left: r.left, width: r.width }; })()
                  : lastRects.get(tablist) || null;
                scheduleHostSync(tablist, 'tab', prev, true);
              }
              return;
            }
            const sessionRow = event.target.closest('[role="treeitem"][data-row-key^="session:"]');
            if (sessionRow !== null && sessionRow.parentElement) {
              const host = sessionRow.parentElement;
              const current = host.querySelector(SESSION_SELECTED);
              const prev = current instanceof HTMLElement
                ? (() => { const r = relativeRect(host, current); return { left: 2, top: r.top + 6, width: 3, height: Math.max(12, r.height - 12) }; })()
                : lastRects.get(host) || null;
              scheduleHostSync(host, 'sidebar', prev, true);
            }
          };

          const onReducedMotionChange = () => {
            if (timing.reduced) cleanupIndicators();
          };
          const unsubscribeMotion = timing.onReductionChange(onReducedMotionChange);
          window.addEventListener('resize', onResize, { passive: true });
          window.addEventListener('click', onNavigate, true);
          window.addEventListener('keydown', onNavigate, true);
          return () => {
            unsubscribeMotion();
            window.removeEventListener('resize', onResize);
            window.removeEventListener('click', onNavigate, true);
            window.removeEventListener('keydown', onNavigate, true);
            cleanupIndicators();
          };
        }, 'ui-motion: morphing indicators');

        /*
         * Pixel Dial theme switch. DSH's palette is selected by
         * body[data-ds-dark-theme], so that one attribute is the only theme
         * mutation. Do not touch html[data-ds-theme-source] or inline
         * color-scheme here: the former wakes DSH's theme coordinator and the
         * latter forces a UA-wide color-scheme repaint, together stalling the
         * main thread for hundreds of milliseconds. The capsule lives in the
         * native caption row and marks itself no-drag. Its disc is driven by an
         * exact damped-spring integrator at display refresh rate; a 9×9 lattice
         * of SVG pixel blocks independently animates between moon and sun with
         * paired destinations, curved trajectories and staggered arrival. The
         * pixel cloud is intentionally slower than the disc, as on the reference.
         * Reduced motion or a hidden page settles both springs immediately.
         */
        ctx.effect(() => {
          const STORAGE_KEY = 'dsh-ui-motion.theme';
          const html = document.documentElement;
          const body = document.body;
          const systemDarkMedia = window.matchMedia('(prefers-color-scheme: dark)');
          const originalDark = body.hasAttribute('data-ds-dark-theme');
          const originalDarkValue = body.getAttribute('data-ds-dark-theme');
          const namespace = 'http://www.w3.org/2000/svg';

          let stored = null;
          try {
            stored = window.localStorage.getItem(STORAGE_KEY);
          } catch {
            // Storage can be unavailable on locked-down hosts; toggling still works.
          }
          let mode = prefsStore.get().followSystem
            ? (systemDarkMedia.matches ? 'dark' : 'light')
            : (stored === 'dark' || stored === 'light'
                ? stored
                : (originalDark ? 'dark' : 'light'));

          const initialPosition = mode === 'light' ? 1 : 0;
          const motion = { position: initialPosition, velocity: 0, target: initialPosition, frameId: 0, lastTime: 0 };
          const pixelMotion = { position: initialPosition, velocity: 0, target: initialPosition };
          let button = null;
          let thumb = null;
          let daylight = null;
          let twilight = null;
          let popover = null;
          let pixels = [];
          let fenceFrame = 0;
          let modeTicket = 0;
          let radialTicket = 0;
          let disposed = false;
          let activeViewTransition = null;
          let activeRadialAnim = null;

          // A 9×9 lattice keeps every pixel legible inside the titlebar capsule.
          const gridSize = 9;
          const gridScale = gridSize / 13;
          const shapePoints = (shape) => {
            const points = [];
            const center = (gridSize + 1) / 2;
            for (let row = 1; row <= gridSize; row += 1) {
              for (let column = 1; column <= gridSize; column += 1) {
                const x = column - center;
                const y = row - center;
                const distance = Math.hypot(x, y);
                const rayDistance = Math.abs(Math.sin(Math.atan2(y, x) * 4));
                const ring = Math.abs(distance - 3 * gridScale) < 0.05;
                const visible = shape === 'moon'
                  ? distance < 5.8 * gridScale
                    && Math.hypot(x - 3 * gridScale, y + 2 * gridScale) > 5.2 * gridScale
                  : distance < 2.9 * gridScale || ring
                    || (distance > 4.2 * gridScale && distance < 6.3 * gridScale && rayDistance < 0.36);
                if (visible) points.push({ x: column * 2 + 1, y: row * 2 + 1 });
              }
            }
            return points;
          };
          const pairPixels = (moon, sun) => {
            const candidates = moon.flatMap((from, moonIndex) => sun.map((to, sunIndex) => ({
              from,
              to,
              moonIndex,
              sunIndex,
              distance: Math.hypot(to.x - from.x, to.y - from.y),
            })));
            candidates.sort((a, b) => a.distance - b.distance);
            const usedMoon = new Set();
            const usedSun = new Set();
            const pairs = [];
            for (const candidate of candidates) {
              if (usedMoon.has(candidate.moonIndex) || usedSun.has(candidate.sunIndex)) continue;
              usedMoon.add(candidate.moonIndex);
              usedSun.add(candidate.sunIndex);
              pairs.push(candidate);
              if (pairs.length === moon.length) break;
            }
            return pairs;
          };
          const createPixels = (svg) => pairPixels(shapePoints('moon'), shapePoints('sun')).map((pair, index) => {
            const dot = document.createElementNS(namespace, 'rect');
            dot.setAttribute('width', '1.7');
            dot.setAttribute('height', '1.7');
            dot.setAttribute('rx', '0.2');
            if (pair.from.y >= 17 || pair.from.x <= 5) dot.setAttribute('data-shade', '');
            if (Math.hypot(pair.to.x - 11, pair.to.y - 11) >= 6) dot.setAttribute('data-ray', '');
            svg.appendChild(dot);
            const direction = pair.distance
              ? Math.atan2(pair.to.y - pair.from.y, pair.to.x - pair.from.x)
              : index * 2.4;
            const bend = pair.distance ? (index % 2 ? 1 : -1) * 2.2 : 0.8;
            return {
              ...pair,
              dot,
              arcX: -Math.sin(direction) * bend,
              arcY: Math.cos(direction) * bend,
              delay: index % 7 * 0.018,
            };
          });
          const renderPixels = (progress) => {
            for (const pixel of pixels) {
              const local = Math.min(1, Math.max(0, (progress - pixel.delay) / (1 - pixel.delay)));
              const eased = local * local * (3 - 2 * local);
              const arc = 4 * eased * (1 - eased);
              const x = pixel.from.x + (pixel.to.x - pixel.from.x) * eased + pixel.arcX * arc;
              const y = pixel.from.y + (pixel.to.y - pixel.from.y) * eased + pixel.arcY * arc;
              pixel.dot.setAttribute('transform', 'translate(' + x.toFixed(3) + ' ' + y.toFixed(3) + ')');
            }
          };
          const renderMotion = () => {
            if (button === null || thumb === null) return;
            // One GPU-friendly transform on the already-promoted thumb; no
            // inherited custom properties or layout reads on the parent.
            thumb.style.transform = 'translate3d(' + (motion.position * 36.48).toFixed(3) + 'px, 0, 0)';
            // Keep the sky on the same spring as the pixels, even when the switch reverses.
            const day = Math.min(1, Math.max(0, pixelMotion.position));
            daylight.style.opacity = day.toFixed(3);
            twilight.style.opacity = (4 * day * (1 - day)).toFixed(3);
            renderPixels(day);
          };
          const settleMotion = () => {
            if (motion.frameId) cancelAnimationFrame(motion.frameId);
            motion.frameId = 0;
            motion.position = motion.target;
            motion.velocity = 0;
            pixelMotion.position = pixelMotion.target;
            pixelMotion.velocity = 0;
            renderMotion();
          };
          const advanceSpring = (state, elapsed, frequency, dampingRatio) => {
            const decayRate = frequency * dampingRatio;
            const dampedFrequency = frequency * Math.sqrt(1 - dampingRatio ** 2);
            const displacement = state.position - state.target;
            const decay = Math.exp(-decayRate * elapsed);
            const cosine = Math.cos(dampedFrequency * elapsed);
            const sine = Math.sin(dampedFrequency * elapsed);
            state.position = state.target + decay * (
              displacement * cosine
              + (state.velocity + decayRate * displacement) / dampedFrequency * sine
            );
            state.velocity = decay * (
              state.velocity * cosine
              - (decayRate * state.velocity + frequency ** 2 * displacement) / dampedFrequency * sine
            );
          };
          const isAtRest = (state) => Math.abs(state.position - state.target) < 0.0005
            && Math.abs(state.velocity) < 0.005;
          const animateMotion = (timestamp) => {
            motion.frameId = 0;
            const elapsed = Math.min(0.05, Math.max(0, (timestamp - motion.lastTime) / 1000)) * timing.rate();
            motion.lastTime = timestamp;
            // The glass disc is quick and critically settled; the pixel cloud
            // floats after it with a softer spring so the rearrangement reads.
            advanceSpring(motion, elapsed, 18, 0.86);
            advanceSpring(pixelMotion, elapsed, 10, 0.92);
            if (isAtRest(motion) && isAtRest(pixelMotion)) {
              settleMotion();
              return;
            }
            renderMotion();
            motion.frameId = requestAnimationFrame(animateMotion);
          };
          const persist = (value) => {
            try {
              window.localStorage.setItem(STORAGE_KEY, value);
            } catch {
              // Session-only theme is an acceptable fallback.
            }
          };

          button = document.createElement('button');
          button.type = 'button';
          button.className = 'dsh-ui-motion-dial';
          button.setAttribute('role', 'switch');
          button.setAttribute('aria-label', i18n.t('dialAriaLabel'));
          button.setAttribute('aria-haspopup', 'dialog');
          button.setAttribute('aria-keyshortcuts', 'Shift+F10');
          button.setAttribute('data-mode', mode);
          button.innerHTML = [
            '<span class="dsh-ui-motion-dial__track" aria-hidden="true">',
            '<svg class="dsh-ui-motion-dial__day" viewBox="0 0 74 32" shape-rendering="crispEdges">',
            '<path d="M6 14h3v-3h3V8h6v3h3v2h3v3H6Z"/>',
            '<path d="M21 22h3v-3h4v-2h5v3h3v4H21Z" opacity=".84"/>',
            '</svg>',
            '<span class="dsh-ui-motion-dial__twilight"></span>',
            '<svg class="dsh-ui-motion-dial__stars" viewBox="0 0 76 34">',
            '<rect x="45" y="8" width="2.2" height="2.2" rx="0.25"/>',
            '<rect x="59" y="12" width="2.7" height="2.7" rx="0.35"/>',
            '<rect x="50" y="21" width="1.5" height="1.5" rx="0.2"/>',
            '<rect x="64" y="22" width="1.9" height="1.9" rx="0.25"/>',
            '</svg>',
            '<span class="dsh-ui-motion-dial__thumb">',
            '<svg class="dsh-ui-motion-dial__pixels" viewBox="0 0 24 24"></svg>',
            '</span>',
            '</span>',
          ].join('');
          pixels = createPixels(button.querySelector('.dsh-ui-motion-dial__pixels'));
          thumb = button.querySelector('.dsh-ui-motion-dial__thumb');
          daylight = button.querySelector('.dsh-ui-motion-dial__day');
          twilight = button.querySelector('.dsh-ui-motion-dial__twilight');

          const cancelFenceRelease = () => {
            if (fenceFrame) cancelAnimationFrame(fenceFrame);
            fenceFrame = 0;
          };

          const scheduleFenceRelease = (frames = 2) => {
            cancelFenceRelease();
            const release = () => {
              fenceFrame = 0;
              html.removeAttribute('data-dsh-ui-motion-theme-switching');
            };
            fenceFrame = requestAnimationFrame(frames === 1 ? release : () => {
              fenceFrame = requestAnimationFrame(release);
            });
          };

          const cancelRadialTransition = (clearFence = true) => {
            radialTicket += 1;
            const prevAnim = activeRadialAnim;
            activeRadialAnim = null;
            if (prevAnim !== null) {
              try { prevAnim.cancel(); } catch { /* already finished */ }
            }
            const prevTransition = activeViewTransition;
            activeViewTransition = null;
            if (prevTransition !== null) {
              try { prevTransition.skipTransition?.(); } catch { /* already finished */ }
            }
            html.removeAttribute('data-dsh-ui-motion-radial');
            cancelFenceRelease();
            if (clearFence) {
              html.removeAttribute('data-dsh-ui-motion-theme-switching');
            }
          };

          const computeRadialGeometry = () => {
            const vw = Math.max(1, Number(window.innerWidth) || 1280);
            const vh = Math.max(1, Number(window.innerHeight) || 800);
            let cx = Math.max(0, vw - 186);
            let cy = 20;
            try {
              const rect = button.getBoundingClientRect();
              if (rect && rect.width > 0 && rect.height > 0) {
                cx = Math.min(vw, Math.max(0, Math.round(rect.left + rect.width / 2)));
                cy = Math.min(vh, Math.max(0, Math.round(rect.top + rect.height / 2)));
              }
            } catch {
              // Keep viewport top-right fallback.
            }
            const endRadius = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));
            return { cx, cy, endRadius };
          };

          const syncDialLabels = () => {
            if (button === null) return;
            button.setAttribute('aria-label', i18n.t('dialAriaLabel'));
          };

          const applyMode = (next, options = {}) => {
            const myModeTicket = ++modeTicket;
            const animate = options.animate === true;
            const save = options.save === true;
            const radial = options.radial === true;
            const normalized = next === 'light' ? 'light' : 'dark';
            const isLight = normalized === 'light';
            mode = normalized;

            const commitThemeDom = () => {
              if (disposed) return;
              if (body.hasAttribute('data-ds-dark-theme') === isLight) {
                body.toggleAttribute('data-ds-dark-theme', !isLight);
              }
              button.dataset.mode = normalized;
              button.setAttribute('aria-checked', String(isLight));
              syncDialLabels();
              motion.target = isLight ? 1 : 0;
              pixelMotion.target = motion.target;
              if (save) persist(normalized);
              if (!animate || timing.reduced || document.hidden) {
                settleMotion();
              } else if (!motion.frameId) {
                motion.lastTime = performance.now();
                motion.frameId = requestAnimationFrame(animateMotion);
              }
            };

            const canRadial = radial
              && animate
              && typeof document.startViewTransition === 'function'
              && !timing.reduced
              && !document.hidden;

            if (canRadial) {
              cancelRadialTransition(false);
              const myTicket = ++radialTicket;
              const { cx, cy, endRadius } = computeRadialGeometry();
              html.setAttribute('data-dsh-ui-motion-theme-switching', '');
              html.setAttribute('data-dsh-ui-motion-radial', '');
              let transition = null;
              let committed = false;
              try {
                transition = document.startViewTransition(() => {
                  if (disposed || myModeTicket !== modeTicket) return;
                  committed = true;
                  commitThemeDom();
                });
              } catch {
                html.removeAttribute('data-dsh-ui-motion-radial');
                if (!committed) commitThemeDom();
                scheduleFenceRelease(2);
                return;
              }
              if (!transition || typeof transition !== 'object') {
                html.removeAttribute('data-dsh-ui-motion-radial');
                if (!committed) commitThemeDom();
                scheduleFenceRelease(2);
                return;
              }
              activeViewTransition = transition;
              const duration = timing.ms(DURATIONS.dial);
              Promise.resolve(transition.ready).then(() => {
                if (disposed || myTicket !== radialTicket) return;
                if (typeof html.animate !== 'function') return;
                activeRadialAnim = html.animate(
                  {
                    clipPath: [
                      `circle(0px at ${cx}px ${cy}px)`,
                      `circle(${endRadius.toFixed(2)}px at ${cx}px ${cy}px)`,
                    ],
                  },
                  {
                    duration,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    pseudoElement: '::view-transition-new(root)',
                  },
                );
              }).catch(() => {});
              Promise.resolve(transition.finished).catch(() => {}).then(() => {
                if (disposed || myTicket !== radialTicket) return;
                activeViewTransition = null;
                activeRadialAnim = null;
                html.removeAttribute('data-dsh-ui-motion-radial');
                scheduleFenceRelease(1);
              });
              return;
            }

            if (activeViewTransition !== null) {
              cancelRadialTransition(false);
            }
            if (animate) {
              /*
               * DSH changes palette instantly. Our hundreds of micro-interaction
               * transitions would otherwise start on every button/row/icon at
               * once. Mute all transitions for the one paint that swaps tokens;
               * the dial itself still animates through JS transforms.
               */
              html.setAttribute('data-dsh-ui-motion-theme-switching', '');
              scheduleFenceRelease(2);
            }
            commitThemeDom();
          };
          const syncPopoverState = () => {
            if (popover) syncPreferenceControls(popover, prefsStore.get(), timing, i18n.t);
          };

          const closePopover = (restoreFocus = false) => {
            if (popover === null) return;
            popover.remove();
            popover = null;
            document.removeEventListener('pointerdown', onOutsidePointerDown, true);
            window.removeEventListener('keydown', onPopoverKeyDown, true);
            window.removeEventListener('blur', onWindowBlur);
            if (restoreFocus && button !== null) button.focus();
          };

          const onOutsidePointerDown = (event) => {
            if (popover === null) return;
            const target = event.target;
            if (target instanceof Element && (popover.contains(target) || button.contains(target))) return;
            closePopover(false);
          };

          const onPopoverKeyDown = (event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              closePopover(true);
              return;
            }
            if (event.key === 'Tab' && popover !== null) {
              const focusables = [...popover.querySelectorAll('button:not(:disabled):not([tabindex="-1"]), input:not(:disabled)')]
                .filter((control) => !control.closest('[hidden]'));
              if (focusables.length === 0) return;
              const idx = focusables.indexOf(document.activeElement);
              const nextIdx = event.shiftKey
                ? (idx <= 0 ? focusables.length - 1 : idx - 1)
                : (idx === -1 || idx >= focusables.length - 1 ? 0 : idx + 1);
              event.preventDefault();
              event.stopPropagation();
              focusables[nextIdx].focus();
            }
          };

          const onWindowBlur = () => closePopover(false);

          const selectRadio = (radio) => {
            const key = radio.closest('[data-pref-group]').dataset.prefGroup;
            const value = radio.getAttribute('value');
            if (prefsStore.get()[key] === value) return;
            prefsStore.update({ [key]: value });
            sound.playTick();
          };

          const togglePreference = (key) => {
            const enabled = !prefsStore.get()[key];
            prefsStore.update({ [key]: enabled });
            sound.playTick();
            if (key !== 'followSystem') return;
            if (enabled) {
              applyMode(systemDarkMedia.matches ? 'dark' : 'light', { animate: true, save: false, radial: false });
            } else {
              persist(mode);
            }
          };

          const onPreferenceClick = (event) => {
            if (!(event.target instanceof Element)) return;
            const control = event.target.closest('button');
            if (!control || control.disabled) return;
            if (control.hasAttribute('data-pref')) return togglePreference(control.dataset.pref);
            if (control.getAttribute('role') === 'radio') return selectRadio(control);
            if (control.hasAttribute('data-advanced')) return toggleAdvanced(popover);
            if (control.hasAttribute('data-reset')) return showResetConfirmation(popover, true);
            if (control.hasAttribute('data-confirm-reset')) {
              if (prefsStore.get().followSystem) persist(mode);
              prefsStore.update(DEFAULT_PREFS);
            }
            showResetConfirmation(popover, false);
          };

          const openPopover = () => {
            if (popover !== null) {
              closePopover(false);
              return;
            }
            const panel = document.createElement('div');
            panel.className = 'dsh-ui-motion-popover';
            panel.setAttribute('role', 'dialog');
            panel.style.setProperty('--dsh-ui-motion-dial-right', computeDialRight());
            panel.innerHTML = preferencesMarkup();
            localizePreferences(panel, i18n.t);
            panel.addEventListener('click', onPreferenceClick);
            panel.addEventListener('keydown', (event) => handleRadioArrows(event, selectRadio));
            panel.querySelector('[data-volume]').addEventListener('input', (event) => {
              prefsStore.update({ volume: Number(event.target.value) });
            });

            popover = panel;
            body.appendChild(panel);
            syncPopoverState();
            const focusTarget = panel.querySelector('[role="radio"][aria-checked="true"]')
              || panel.querySelector('[role="switch"]')
              || panel.querySelector('button');
            focusTarget?.focus();
            document.addEventListener('pointerdown', onOutsidePointerDown, true);
            window.addEventListener('keydown', onPopoverKeyDown, true);
            window.addEventListener('blur', onWindowBlur);
          };

          const onToggle = (event) => {
            if (event && event.altKey) {
              event.preventDefault();
              openPopover();
              return;
            }
            if (prefsStore.get().followSystem) {
              prefsStore.update({ followSystem: false });
            }
            const next = mode === 'light' ? 'dark' : 'light';
            sound.playDial(next === 'light');
            applyMode(next, { animate: true, save: true, radial: true });
          };
          // Chromium can briefly target <html> while replacing a transition snapshot.
          // Recover only clicks inside the capsule, leaving the rest of the title bar alone.
          const onSnapshotClick = (event) => {
            if (event.target !== html || activeViewTransition === null) return;
            if (event.defaultPrevented || event.button !== 0 || event.detail <= 0) return;
            const { left, top, width, height } = button.getBoundingClientRect();
            if (height <= 0 || width < height) return;
            const radius = height / 2;
            const nearestX = Math.max(left + radius, Math.min(event.clientX, left + width - radius));
            if (Math.hypot(event.clientX - nearestX, event.clientY - top - radius) <= radius) {
              onToggle(event);
            }
          };
          const onDialContextMenu = (event) => {
            event.preventDefault();
            openPopover();
          };
          const onDialKeyDown = (event) => {
            if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
              event.preventDefault();
              openPopover();
            }
          };
          const onSystemDarkChange = () => {
            if (!prefsStore.get().followSystem) return;
            const next = systemDarkMedia.matches ? 'dark' : 'light';
            if (next !== mode) applyMode(next, { animate: true, save: false, radial: false });
          };
          const onReducedMotionChange = () => {
            syncPopoverState();
            if (timing.reduced) {
              cancelRadialTransition(true);
              settleMotion();
            }
          };
          const onVisibilityChange = () => {
            if (document.hidden) {
              cancelRadialTransition(true);
              settleMotion();
            }
          };
          const onPageHide = () => {
            cancelRadialTransition(true);
            settleMotion();
          };

          let placementFrame = 0;
          const syncPlacement = () => {
            placementFrame = 0;
            if (button === null) return;
            const { dialRight, wcoRight } = computeTitlebarInsets();
            cachedWcoRight = wcoRight;
            html.style.setProperty('--dsh-ui-motion-wco-right', `${wcoRight}px`);
            button.style.setProperty('--dsh-ui-motion-dial-right', dialRight);
            if (popover !== null) popover.style.setProperty('--dsh-ui-motion-dial-right', dialRight);
          };
          const schedulePlacement = () => {
            if (placementFrame === 0) placementFrame = requestAnimationFrame(syncPlacement);
          };
          const wco = navigator.windowControlsOverlay;
          const unsubPrefs = prefsStore.subscribe(syncPopoverState);
          const refreshLocaleUi = () => {
            syncDialLabels();
            if (popover !== null) {
              localizePreferences(popover, i18n.t);
              syncPopoverState();
            }
          };
          const unsubLocale = i18n.subscribe(refreshLocaleUi);

          syncPlacement();
          renderMotion();
          body.appendChild(button);
          applyMode(mode, { animate: false, save: false, radial: false });
          button.addEventListener('click', onToggle);
          html.addEventListener('click', onSnapshotClick);
          button.addEventListener('contextmenu', onDialContextMenu);
          button.addEventListener('keydown', onDialKeyDown);
          button.addEventListener('pointerenter', syncDialLabels);
          button.addEventListener('focus', syncDialLabels);
          systemDarkMedia.addEventListener('change', onSystemDarkChange);
          const unsubscribeMotion = timing.onReductionChange(onReducedMotionChange);
          document.addEventListener('visibilitychange', onVisibilityChange);
          window.addEventListener('pagehide', onPageHide);
          window.addEventListener('resize', schedulePlacement, { passive: true });
          if (wco && typeof wco.addEventListener === 'function') {
            wco.addEventListener('geometrychange', schedulePlacement);
          }

          // Follow a theme change initiated by DSH itself. When followSystem is
          // active, sync the dial visually without disabling followSystem or
          // writing a conflicting manual preference.
          const observer = new MutationObserver(() => {
            const actual = body.hasAttribute('data-ds-dark-theme') ? 'dark' : 'light';
            if (actual === mode) return;
            applyMode(actual, { animate: true, save: !prefsStore.get().followSystem, radial: false });
          });
          observer.observe(body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });

          return () => {
            disposed = true;
            closePopover(false);
            unsubLocale();
            unsubPrefs();
            button.removeEventListener('click', onToggle);
            html.removeEventListener('click', onSnapshotClick);
            button.removeEventListener('contextmenu', onDialContextMenu);
            button.removeEventListener('keydown', onDialKeyDown);
            button.removeEventListener('pointerenter', syncDialLabels);
            button.removeEventListener('focus', syncDialLabels);
            observer.disconnect();
            systemDarkMedia.removeEventListener('change', onSystemDarkChange);
            unsubscribeMotion();
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('pagehide', onPageHide);
            window.removeEventListener('resize', schedulePlacement);
            if (wco && typeof wco.removeEventListener === 'function') {
              wco.removeEventListener('geometrychange', schedulePlacement);
            }
            if (placementFrame !== 0) cancelAnimationFrame(placementFrame);
            placementFrame = 0;
            html.style.removeProperty('--dsh-ui-motion-wco-right');
            cancelRadialTransition(true);
            if (motion.frameId) cancelAnimationFrame(motion.frameId);
            motion.frameId = 0;
            button.remove();
            if (originalDark) {
              body.setAttribute('data-ds-dark-theme', originalDarkValue === null ? '' : originalDarkValue);
            } else {
              body.removeAttribute('data-ds-dark-theme');
            }
          };
        }, 'ui-motion: pixel dial theme switch');

        /*
         * Page hierarchy transitions. DSH is a client-state router (the URL
         * stays dsh-app://app/), so page changes are recognised by comparing
         * visible page identity before and after a navigation intent (click or
         * keyboard). The MutationObserver stays disconnected while idle — zero
         * overhead during streaming responses or typing — and arms for up to
         * 700ms after a navigation intent, coalescing checks to 1 rAF per wave.
         */
        ctx.effect(() => {
          const NAV_KEYS = new Set(['Enter', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape']);
          const INTERACTIVE_SELECTOR = 'button, a, [role="button"], [role="tab"], [role="menuitem"], [role="treeitem"]';
          const TEXT_INPUT_SELECTOR = 'input, textarea, [contenteditable]:not([contenteditable="false"])';
          const OBSERVE_OPTIONS = {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: [
              'hidden',
              'style',
              'class',
              'aria-hidden',
              'aria-selected',
              'data-phase',
              'data-plugin-detail',
              'data-conversation-session',
              'data-global-panel',
            ],
          };

          let pendingFrame = 0;
          let disarmTimer = 0;
          let armedBefore = null;
          let armedGoingBack = false;
          let pageAnimation = null;

          const snapshot = () => {
            const panel = document.querySelector('[class*="_mainPanel"]');
            if (!(panel instanceof HTMLElement)) return null;
            const scope = panel.hasAttribute('data-global-panel') ? 'global' : 'session';
            const isVisible = (element) => {
              const rect = element.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0;
            };

            const detail = [...panel.querySelectorAll('[data-plugin-detail]')].find(isVisible);
            if (detail !== undefined) {
              const activeTab = detail.querySelector('[role="tab"][aria-selected="true"]');
              const heading = detail.querySelector('[data-plugin-header-part="title"], h1, h2');
              return {
                panel,
                scope,
                signature: `${scope}:plugin-detail:${detail.getAttribute('data-plugin-detail') || ''}:${(activeTab?.textContent || '').trim()}:${(heading?.textContent || '').trim().slice(0, 60)}`,
              };
            }

            const pluginPage = [...panel.querySelectorAll('[data-plugin-panel]')].find(isVisible);
            if (pluginPage !== undefined) {
              const title = pluginPage.querySelector('[data-plugin-header-part="title"], h1');
              const activeTab = pluginPage.querySelector('[role="tab"][aria-selected="true"]');
              return {
                panel,
                scope,
                signature: `${scope}:plugin:${(title?.textContent || '').trim()}:${(activeTab?.textContent || '').trim()}`,
              };
            }

            const conversation = [...panel.querySelectorAll('[data-conversation-content]')].find(isVisible);
            if (conversation !== undefined) {
              const sessionHost = conversation.hasAttribute('data-conversation-session')
                ? conversation
                : conversation.closest('[data-conversation-session]');
              const session = sessionHost?.getAttribute('data-conversation-session') || '';
              const conversationRoot = conversation.closest('[data-phase]');
              const titleRow = (conversationRoot || panel).querySelector('[class*="_titleRow"]');
              return {
                panel,
                scope,
                signature: `${scope}:conversation:${session}:${(titleRow?.textContent || '').trim().slice(0, 80)}`,
              };
            }

            const headings = [...panel.querySelectorAll('h1, h2, h3')]
              .filter((heading) => heading.getBoundingClientRect().height > 0)
              .slice(0, 3)
              .map((heading) => (heading.textContent || '').trim().slice(0, 60))
              .join('|');
            return {
              panel,
              scope,
              signature: `${scope}:other:${headings}:${(panel.textContent || '').trim().slice(0, 80)}`,
            };
          };

          const isBackTarget = (target) => {
            if (!(target instanceof Element)) return false;
            const control = target.closest('button, a, [role="button"]');
            if (control === null) return false;
            const label = (control.getAttribute('aria-label') || control.textContent || '').trim();
            return /^(返回|back\b|go back\b)/i.test(label) || control.matches('[class*="_crumb"]');
          };

          const playPageEnter = (next, previous, goingBack) => {
            const panel = next.panel;
            if (!panel.isConnected || typeof panel.animate !== 'function') return;
            if (pageAnimation !== null) {
              try {
                pageAnimation.cancel();
              } catch {
                // A finished animation is already detached from the panel.
              }
            }

            const sameScope = previous.scope === next.scope;
            const distance = sameScope ? (goingBack ? -22 : 22) : 0;
            const rise = sameScope ? 0 : 18;
            const tiltX = sameScope ? '0deg' : '2.2deg';
            const tiltY = sameScope ? (goingBack ? '1.6deg' : '-1.6deg') : '0deg';
            const origin = sameScope ? (goingBack ? 'right center' : 'left center') : 'center bottom';

            pageAnimation = panel.animate([
              {
                opacity: 0,
                transform: `perspective(1400px) translate3d(${distance}px, ${rise}px, 0) rotateX(${tiltX}) rotateY(${tiltY}) scale(0.972)`,
                filter: 'blur(10px) saturate(0.78)',
                transformOrigin: origin,
              },
              {
                opacity: 1,
                transform: 'perspective(1400px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1)',
                filter: 'blur(0px) saturate(1)',
                transformOrigin: origin,
              },
            ], {
              duration: timing.ms(DURATIONS.cinematic),
              easing: 'cubic-bezier(0.18, 1.24, 0.3, 1)',
            });
            const current = pageAnimation;
            current.finished.catch(() => {}).then(() => {
              if (pageAnimation === current) pageAnimation = null;
            });
          };

          const disarm = () => {
            observer.disconnect();
            armedBefore = null;
            armedGoingBack = false;
            if (pendingFrame !== 0) {
              cancelAnimationFrame(pendingFrame);
              pendingFrame = 0;
            }
            if (disarmTimer !== 0) {
              clearTimeout(disarmTimer);
              disarmTimer = 0;
            }
          };

          const checkSignature = () => {
            pendingFrame = 0;
            if (armedBefore === null) return;
            const after = snapshot();
            if (after !== null && after.signature !== armedBefore.signature) {
              const previous = armedBefore;
              const goingBack = armedGoingBack;
              disarm();
              playPageEnter(after, previous, goingBack);
            }
          };

          const observer = new MutationObserver(() => {
            if (armedBefore === null || pendingFrame !== 0) return;
            pendingFrame = requestAnimationFrame(checkSignature);
          });

          const canRun = () => !timing.reduced && prefsStore.get().pageMotion;
          const stopPageMotion = () => {
            disarm();
            pageAnimation?.cancel();
            pageAnimation = null;
          };
          const unsubscribePages = prefsStore.subscribe((next, prev) => {
            if (!next.pageMotion && prev.pageMotion) stopPageMotion();
          });
          const unsubscribeMotion = timing.onReductionChange(() => {
            if (timing.reduced) stopPageMotion();
          });

          const arm = (goingBack) => {
            if (!canRun()) return;
            const before = snapshot();
            if (before === null) return;
            disarm();
            armedBefore = before;
            armedGoingBack = goingBack;
            observer.observe(document.body, OBSERVE_OPTIONS);
            disarmTimer = setTimeout(disarm, 700);
          };

          const onClick = (event) => {
            if (!canRun() || !(event.target instanceof Element)) return;
            if (event.target.closest('.dsh-ui-motion-dial, .dsh-ui-motion-popover')) return;
            if (
              event.target.closest(TEXT_INPUT_SELECTOR) !== null
              && event.target.closest(INTERACTIVE_SELECTOR) === null
            ) {
              return;
            }
            arm(isBackTarget(event.target));
          };

          const onKeyDown = (event) => {
            if (!canRun()) return;
            const isBackShortcut = (event.altKey && event.key === 'ArrowLeft')
              || (event.metaKey && event.key === '[');
            if (!isBackShortcut && !NAV_KEYS.has(event.key)) return;
            const target = event.target instanceof Element ? event.target : null;
            if (target !== null && target.closest('.dsh-ui-motion-dial, .dsh-ui-motion-popover')) return;
            if (
              target !== null
              && target.closest(TEXT_INPUT_SELECTOR) !== null
              && !isBackShortcut
              && event.key !== 'Escape'
            ) {
              return;
            }
            arm(isBackShortcut || isBackTarget(target));
          };

          window.addEventListener('click', onClick, true);
          window.addEventListener('keydown', onKeyDown, true);
          return () => {
            unsubscribeMotion();
            unsubscribePages();
            stopPageMotion();
            window.removeEventListener('click', onClick, true);
            window.removeEventListener('keydown', onKeyDown, true);
          };
        }, 'ui-motion: page transitions');
      },
    };
  },
});
