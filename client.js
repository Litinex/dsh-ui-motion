window.__ModuleLoader__.load({
  id: 'dsh-ui-motion',
  factory() {
    const CSS = `
/*
 * DSH UI Motion 0.14 — Luminous Physics + Immersive Light Sense.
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
  :root {
    --dsh-ui-motion-press: 90ms;
    --dsh-ui-motion-fast: 160ms;
    --dsh-ui-motion-color: 180ms;
    --dsh-ui-motion-base: 240ms;
    --dsh-ui-motion-reveal: 320ms;
    --dsh-ui-motion-slow: 460ms;
    --dsh-ui-motion-expand: 520ms;
    --dsh-ui-motion-cinematic: 600ms;
    --dsh-ui-motion-ease: cubic-bezier(0.16, 1, 0.3, 1);
    --dsh-ui-motion-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
    --dsh-ui-motion-settle: cubic-bezier(0.22, 1.28, 0.36, 1);
  }

  /* DSH publishes theme tokens on <body>; derive all light from those values. */
  body {
    --dsh-ui-motion-accent: var(--dsw-alias-state-business-primary, #4176e6);
    --dsh-ui-motion-ink: var(--dsw-alias-label-primary, #0f1115);
    --dsh-ui-motion-hover: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));
    --dsh-ui-motion-active: var(--dsw-alias-interactive-bg-active, rgba(38, 49, 72, 0.1));
    --dsh-ui-motion-hairline: color-mix(in srgb, var(--dsh-ui-motion-ink) 9%, transparent);
    --dsh-ui-motion-lift: 0 12px 28px -14px color-mix(in srgb, #000 32%, transparent);
    --dsh-ui-motion-aura: 0 10px 28px -12px color-mix(in srgb, var(--dsh-ui-motion-accent) 68%, transparent);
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
      translate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-settle),
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring);
  }

  /*
   * Pointer light. The delegated controller writes two pixel coordinates on
   * the hovered control; this layer sits above its background but below its
   * content and disappears when the pointer leaves. Nothing is painted at rest.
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
  button[class*="_panelRow"]::before,
  button[class*="_newSession"]::before,
  [data-composer-card] button[class*="_add"]::before,
  [data-composer-card] button[class*="_trigger"]::before,
  [data-composer-card] button[class*="_primary"]::before,
  button[aria-haspopup="menu"]:has(> [class*="_avatar"])::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      130px circle at var(--dsh-ui-motion-pointer-x, 50%) var(--dsh-ui-motion-pointer-y, 50%),
      color-mix(in srgb, var(--dsh-ui-motion-accent) 24%, transparent),
      transparent 68%
    );
    transition: opacity var(--dsh-ui-motion-reveal) var(--dsh-ui-motion-ease);
  }
  [data-composer-card] button[class*="_primary"]::before {
    background: radial-gradient(
      100px circle at var(--dsh-ui-motion-pointer-x, 50%) var(--dsh-ui-motion-pointer-y, 50%),
      rgba(255, 255, 255, 0.45),
      transparent 70%
    );
  }
  @media (hover: hover) and (pointer: fine) {
    button[class*="_panelRow"]:hover::before,
    button[class*="_newSession"]:hover::before,
    [data-composer-card] button[class*="_add"]:not(:disabled):hover::before,
    [data-composer-card] button[class*="_trigger"]:not(:disabled):hover::before,
    [data-composer-card] button[class*="_primary"]:not(:disabled):hover::before,
    button[aria-haspopup="menu"]:has(> [class*="_avatar"]):hover::before {
      opacity: 1;
    }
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
    box-shadow: 0 0 12px color-mix(in srgb, var(--dsh-ui-motion-accent) 68%, transparent);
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
    box-shadow: 0 0 12px color-mix(in srgb, var(--dsh-ui-motion-accent) 76%, transparent);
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
    box-shadow: 0 0 10px color-mix(in srgb, var(--dsh-ui-motion-accent) 55%, transparent);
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
    background-color: var(--dsh-ui-motion-active);
    box-shadow:
      inset 2px 0 0 var(--dsh-ui-motion-accent),
      0 0 16px -8px color-mix(in srgb, var(--dsh-ui-motion-accent) 72%, transparent);
  }
  [data-dsh-ui-motion-pill-active] > [role="treeitem"][data-row-key^="session:"][aria-selected="true"] {
    box-shadow: 0 0 16px -8px color-mix(in srgb, var(--dsh-ui-motion-accent) 72%, transparent);
  }
  [role="treeitem"][data-row-key]:focus-visible {
    background-color: var(--dsh-ui-motion-hover);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 55%, transparent);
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
      translate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-settle);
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
    filter: drop-shadow(0 0 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 48%, transparent));
  }
  li[data-files-entry] > div:first-child:has(> button:focus-visible) {
    background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 9%, var(--dsh-ui-motion-hover));
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 55%, transparent);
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
    animation: dsh-ui-motion-files-open var(--dsh-ui-motion-reveal) var(--dsh-ui-motion-ease) backwards;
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
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 8%, var(--dsh-ui-motion-hover));
      box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 22%, transparent),
        0 0 20px -10px color-mix(in srgb, var(--dsh-ui-motion-accent) 75%, transparent);
      translate: 3px 0;
    }
    [role="treeitem"][data-row-key^="session:"][aria-selected="true"]:hover {
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 14%, var(--dsh-ui-motion-active));
      box-shadow:
        inset 2px 0 0 var(--dsh-ui-motion-accent),
        0 0 22px -8px color-mix(in srgb, var(--dsh-ui-motion-accent) 82%, transparent);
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
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 8%, var(--dsh-ui-motion-hover));
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 22%, transparent);
      translate: 2px 0;
    }
    li[data-files-entry="directory"]:hover > div:first-child > button > svg[data-icon^="dsw-icon-folder"] {
      color: var(--dsh-ui-motion-accent);
      translate: 0 -1px;
      rotate: -8deg;
      scale: 1.12;
      filter: drop-shadow(0 0 6px color-mix(in srgb, var(--dsh-ui-motion-accent) 62%, transparent));
    }
    li[data-files-entry]:hover > div:first-child > button > svg[class*="_fileIcon"] {
      translate: 0 -1px;
      rotate: -4deg;
      scale: 1.08;
      filter: drop-shadow(0 2px 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 38%, transparent));
    }
  }

  li[data-files-entry] > div:first-child:has(> button[aria-current]) {
    background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 10%, var(--dsh-ui-motion-active));
    box-shadow:
      inset 2px 0 0 var(--dsh-ui-motion-accent),
      0 0 18px -10px color-mix(in srgb, var(--dsh-ui-motion-accent) 70%, transparent);
  }
  @media (hover: hover) and (pointer: fine) {
    li[data-files-entry] > div:first-child:has(> button[aria-current]):hover {
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 16%, var(--dsh-ui-motion-active));
      box-shadow:
        inset 2px 0 0 var(--dsh-ui-motion-accent),
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 24%, transparent),
        0 0 22px -8px color-mix(in srgb, var(--dsh-ui-motion-accent) 80%, transparent);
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
  button[class*="_panelRow"],
  button[class*="_newSession"] {
    transition:
      color var(--dsh-ui-motion-color) ease,
      background-color var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease),
      border-color var(--dsh-ui-motion-color) ease,
      box-shadow var(--dsh-ui-motion-slow) var(--dsh-ui-motion-ease),
      transform var(--dsh-ui-motion-base) var(--dsh-ui-motion-settle),
      translate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-settle),
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring);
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
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 55%, transparent);
  }
  button[class*="_newSession"]:focus-visible {
    border-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 58%, var(--dsw-alias-border-l3));
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsh-ui-motion-accent) 22%, transparent);
  }

  @media (hover: hover) and (pointer: fine) {
    button[class*="_panelRow"]:not(:disabled):hover {
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 8%, var(--dsh-ui-motion-hover));
      box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 24%, transparent),
        0 8px 22px -14px color-mix(in srgb, var(--dsh-ui-motion-accent) 72%, transparent);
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
      border-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 38%, var(--dsw-alias-border-l3));
      box-shadow:
        0 12px 28px -14px color-mix(in srgb, var(--dsh-ui-motion-accent) 76%, transparent),
        0 4px 10px -5px color-mix(in srgb, #000 24%, transparent),
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 20%, transparent);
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
    background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 12%, var(--dsh-ui-motion-active));
    box-shadow:
      inset 2px 0 0 var(--dsh-ui-motion-accent),
      0 0 20px -10px color-mix(in srgb, var(--dsh-ui-motion-accent) 78%, transparent);
    translate: 0 0;
  }
  button[class*="_panelRow"][aria-current]:not([aria-current="false"]) > [class*="_panelGlyph"] svg {
    color: var(--dsh-ui-motion-accent);
    rotate: 0deg;
    translate: 0 0;
    scale: 1.08;
    filter: drop-shadow(0 0 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 52%, transparent));
  }
  button[class*="_panelRow"][aria-current]:not([aria-current="false"]) > [class*="_panelGlyph"]:not(:has(svg)) {
    color: var(--dsh-ui-motion-accent);
    rotate: 0deg;
    translate: 0 0;
    scale: 1.08;
    filter: drop-shadow(0 0 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 52%, transparent));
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
    transition: opacity 320ms var(--dsh-ui-motion-ease);
  }
  [data-composer-card]:focus-within::after {
    opacity: 0.42;
    animation: dsh-ui-motion-conic-spin 8s linear infinite;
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
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring);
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
      background-color: color-mix(in srgb, var(--dsh-ui-motion-ink) 8%, var(--dsw-alias-interactive-bg-hover-solid, #f1f3f5));
      color: var(--dsh-ui-motion-ink);
      box-shadow:
        0 8px 22px -10px color-mix(in srgb, var(--dsh-ui-motion-accent) 72%, transparent),
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 26%, transparent);
    }
    [data-composer-card] button[class*="_add"]:not(:disabled):hover > svg {
      rotate: 14deg;
      scale: 1.12;
    }
    [data-composer-card] button[class*="_trigger"]:not(:disabled):hover {
      translate: 0 -1px;
      scale: 1.045;
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 8%, var(--dsh-ui-motion-hover));
      color: var(--dsh-ui-motion-ink);
      box-shadow:
        0 6px 18px -12px color-mix(in srgb, var(--dsh-ui-motion-accent) 68%, transparent),
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 24%, transparent);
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
        0 12px 30px -8px color-mix(in srgb, var(--dsh-ui-motion-accent) 82%, transparent),
        0 4px 14px -4px color-mix(in srgb, var(--dsh-ui-motion-accent) 58%, transparent),
        inset 0 1px 0 rgba(255, 255, 255, 0.32);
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
    background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 10%, var(--dsh-ui-motion-hover));
    color: var(--dsh-ui-motion-ink);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 28%, transparent);
  }
  [data-composer-card] button[class*="_trigger"]:focus-visible {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsh-ui-motion-accent) 25%, transparent);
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

  /* 8. Compact toolbar controls: small lift, accent light in the icon only. */
  @media (hover: hover) and (pointer: fine) {
    button[class*="_iconButton"]:not(:disabled):hover,
    button[data-context-menu-trigger]:not(:disabled):hover,
    button[class*="_addTab"]:not(:disabled):hover,
    button[class*="_tabClose"]:not(:disabled):hover,
    button[class*="_searchButton"]:not(:disabled):hover,
    button[class*="_button"][class*="_ghost"][class*="_sm"]:not(:disabled):not([class*="_trigger"]):hover {
      color: var(--dsh-ui-motion-accent);
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 8%, var(--dsh-ui-motion-hover));
      box-shadow:
        0 5px 16px -10px color-mix(in srgb, var(--dsh-ui-motion-accent) 70%, transparent),
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 22%, transparent);
      translate: 0 -1px;
      scale: 1.07;
    }
    button[class*="_iconButton"]:not(:disabled):hover svg,
    button[data-context-menu-trigger]:not(:disabled):hover svg,
    button[class*="_searchButton"]:not(:disabled):hover svg {
      filter: drop-shadow(0 0 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 52%, transparent));
    }
  }
  button[class*="_iconButton"]:not(:disabled):active,
  button[data-context-menu-trigger]:not(:disabled):active,
  button[class*="_addTab"]:not(:disabled):active,
  button[class*="_tabClose"]:not(:disabled):active,
  button[class*="_searchButton"]:not(:disabled):active,
  button[class*="_button"][class*="_ghost"][class*="_sm"]:not(:disabled):not([class*="_trigger"]):active {
    color: var(--dsh-ui-motion-accent);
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
      translate var(--dsh-ui-motion-slow) var(--dsh-ui-motion-settle),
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
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 56%, transparent);
  }
  @media (hover: hover) and (pointer: fine) {
    button[aria-haspopup="menu"]:has(> [class*="_avatar"]):not(:disabled):hover {
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 8%, var(--dsh-ui-motion-hover));
      box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 28%, transparent),
        0 8px 22px -14px color-mix(in srgb, var(--dsh-ui-motion-accent) 74%, transparent);
      translate: 0 -1px;
    }
    button[aria-haspopup="menu"]:has(> [class*="_avatar"]):not(:disabled):hover > [class*="_avatar"] {
      rotate: -5deg;
      scale: 1.1;
      box-shadow:
        0 0 0 2px color-mix(in srgb, var(--dsh-ui-motion-accent) 78%, transparent),
        0 0 0 6px color-mix(in srgb, var(--dsh-ui-motion-accent) 16%, transparent),
        0 8px 20px -5px color-mix(in srgb, var(--dsh-ui-motion-accent) 78%, transparent);
    }
  }
  button[aria-haspopup="menu"]:has(> [class*="_avatar"])[aria-expanded="true"] {
    background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 10%, var(--dsh-ui-motion-hover));
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 34%, transparent);
  }
  button[aria-haspopup="menu"]:has(> [class*="_avatar"])[aria-expanded="true"] > [class*="_avatar"] {
    rotate: 0deg;
    scale: 1.07;
    animation: dsh-ui-motion-avatar-breathe 2200ms ease-in-out infinite;
  }
  @keyframes dsh-ui-motion-avatar-breathe {
    0%, 100% {
      box-shadow:
        0 0 0 2px color-mix(in srgb, var(--dsh-ui-motion-accent) 76%, transparent),
        0 0 0 5px color-mix(in srgb, var(--dsh-ui-motion-accent) 18%, transparent),
        0 8px 20px -5px color-mix(in srgb, var(--dsh-ui-motion-accent) 72%, transparent);
    }
    50% {
      box-shadow:
        0 0 0 2px color-mix(in srgb, var(--dsh-ui-motion-accent) 84%, transparent),
        0 0 0 11px transparent,
        0 12px 28px -5px color-mix(in srgb, var(--dsh-ui-motion-accent) 52%, transparent);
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
    animation: dsh-ui-motion-menu-in var(--dsh-ui-motion-slow) cubic-bezier(0.22, 1.32, 0.36, 1) backwards;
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
      border-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 30%, transparent);
      box-shadow:
        0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-accent) 22%, transparent),
        0 14px 32px -20px color-mix(in srgb, var(--dsh-ui-motion-accent) 52%, transparent);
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
      scale var(--dsh-ui-motion-slow) var(--dsh-ui-motion-spring);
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
    outline: 2px solid color-mix(in srgb, var(--dsh-ui-motion-accent) 68%, transparent);
    outline-offset: 2px;
  }
  .dsh-ui-motion-ripple {
    position: fixed;
    width: 44px;
    height: 44px;
    margin: -22px 0 0 -22px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 2147482999;
    background: radial-gradient(
      circle,
      color-mix(in srgb, var(--dsh-ui-motion-accent) 32%, transparent) 0%,
      color-mix(in srgb, var(--dsh-ui-motion-accent) 14%, transparent) 52%,
      transparent 72%
    );
    will-change: transform, opacity;
  }

  /* 15. Ambient top-edge aurora glow, breathing gently during AI streaming. */
  .dsh-ui-motion-ambient {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 54px;
    pointer-events: none;
    z-index: 2147482998;
    opacity: 0.52;
    background:
      linear-gradient(
        90deg,
        transparent 10%,
        color-mix(in srgb, var(--dsh-ui-motion-accent) 34%, transparent) 50%,
        transparent 90%
      ) top / 100% 1.5px no-repeat,
      radial-gradient(
        52% 100% at 50% 0%,
        color-mix(in srgb, var(--dsh-ui-motion-accent) 11%, transparent) 0%,
        transparent 100%
      );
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
  body[data-ds-dark-theme] .dsh-ui-motion-ambient {
    opacity: 0.78;
  }
  @keyframes dsh-ui-motion-aurora-breathe {
    0%, 100% { opacity: 0.68; }
    50% { opacity: 1; }
  }
  body:has(
    [data-composer-card][data-streaming="true"],
    [data-composer-card] button[class*="_primary"][data-state="stop"],
    [data-composer-card] button[class*="_primary"][aria-label*="Stop" i],
    [data-composer-card] button[class*="_primary"][aria-label*="停止"]
  ) .dsh-ui-motion-ambient {
    animation: dsh-ui-motion-aurora-breathe 3.2s ease-in-out infinite;
  }

  /*
   * 16. Immersive Light Sense — The Art of Light (additive optical theme).
   * Strictly scoped under html[data-dsh-ui-motion-theme="immersive"] so
   * Classic mode preserves 100% of v0.13 behavior unchanged.
   */
  html[data-dsh-ui-motion-theme="immersive"],
  html[data-dsh-ui-motion-theme="immersive"][data-dsh-ui-motion-light="balanced"] {
    --dsh-ui-motion-light-radius: 196px;
    --dsh-ui-motion-rim-radius: 164px;
    --dsh-ui-motion-rim-width: 1.5px;
    --dsh-ui-motion-surface-opacity: 0.88;
    --dsh-ui-motion-rim-opacity: 0.92;
    --dsh-ui-motion-prox-opacity: 0.78;
    --dsh-ui-motion-orb-opacity: 0.52;
  }
  html[data-dsh-ui-motion-theme="immersive"][data-dsh-ui-motion-light="weak"] {
    --dsh-ui-motion-light-radius: 136px;
    --dsh-ui-motion-rim-radius: 108px;
    --dsh-ui-motion-rim-width: 1px;
    --dsh-ui-motion-surface-opacity: 0.56;
    --dsh-ui-motion-rim-opacity: 0.62;
    --dsh-ui-motion-prox-opacity: 0;
    --dsh-ui-motion-orb-opacity: 0.22;
  }
  html[data-dsh-ui-motion-theme="immersive"][data-dsh-ui-motion-light="strong"] {
    --dsh-ui-motion-light-radius: 268px;
    --dsh-ui-motion-rim-radius: 228px;
    --dsh-ui-motion-rim-width: 2px;
    --dsh-ui-motion-surface-opacity: 1;
    --dsh-ui-motion-rim-opacity: 1;
    --dsh-ui-motion-prox-opacity: 1;
    --dsh-ui-motion-orb-opacity: 0.82;
  }
  html[data-dsh-ui-motion-theme="immersive"] body {
    --dsh-ui-motion-specular-core: #ffffff;
    --dsh-ui-motion-prism-cyan: #0ea5e9;
    --dsh-ui-motion-prism-violet: #7c3aed;
    --dsh-ui-motion-prism-rose: #ec4899;
    --dsh-ui-motion-specular-mid: color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 52%, var(--dsh-ui-motion-accent));
    --dsh-ui-motion-diffuse-core: rgba(255, 255, 255, 0.76);
    --dsh-ui-motion-diffuse-tint: color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 32%, color-mix(in srgb, var(--dsh-ui-motion-accent) 28%, transparent));
  }
  html[data-dsh-ui-motion-theme="immersive"] body[data-ds-dark-theme] {
    --dsh-ui-motion-specular-core: #ffffff;
    --dsh-ui-motion-prism-cyan: #5ce1ff;
    --dsh-ui-motion-prism-violet: #a78bfa;
    --dsh-ui-motion-prism-rose: #f472b6;
    --dsh-ui-motion-specular-mid: color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 56%, var(--dsh-ui-motion-accent));
    --dsh-ui-motion-diffuse-core: rgba(255, 255, 255, 0.24);
    --dsh-ui-motion-diffuse-tint: color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 34%, color-mix(in srgb, var(--dsh-ui-motion-accent) 36%, transparent));
  }
  html[data-dsh-ui-motion-theme="immersive"][data-dsh-ui-motion-light="strong"] body {
    --dsh-ui-motion-specular-mid: color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 64%, var(--dsh-ui-motion-accent));
    --dsh-ui-motion-diffuse-tint: color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 42%, color-mix(in srgb, var(--dsh-ui-motion-accent) 36%, transparent));
  }
  html[data-dsh-ui-motion-theme="immersive"][data-dsh-ui-motion-light="strong"] body[data-ds-dark-theme] {
    --dsh-ui-motion-diffuse-core: rgba(255, 255, 255, 0.32);
    --dsh-ui-motion-diffuse-tint: color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 44%, color-mix(in srgb, var(--dsh-ui-motion-accent) 44%, transparent));
  }

  /* GPU-composited floating volumetric prism light orb (zero full-screen repaint). */
  .dsh-ui-motion-light-field {
    position: fixed;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 2147482997;
    opacity: 0;
    -webkit-mask-image: linear-gradient(180deg, transparent 0px, transparent 38px, #000 92px);
    mask-image: linear-gradient(180deg, transparent 0px, transparent 38px, #000 92px);
    transition: opacity 380ms var(--dsh-ui-motion-ease);
  }
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-light-field[data-active="1"] {
    opacity: var(--dsh-ui-motion-orb-opacity, 0.52);
  }
  .dsh-ui-motion-light-field__orb {
    position: absolute;
    top: -290px;
    left: -290px;
    width: 580px;
    height: 580px;
    border-radius: 50%;
    pointer-events: none;
    will-change: transform;
    background: radial-gradient(
      closest-side,
      color-mix(in srgb, var(--dsh-ui-motion-prism-cyan, #0ea5e9) 14%, transparent) 0%,
      color-mix(in srgb, var(--dsh-ui-motion-accent) 10%, transparent) 24%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-violet, #7c3aed) 7%, transparent) 50%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-rose, #ec4899) 3%, transparent) 72%,
      transparent 100%
    );
  }
  html[data-dsh-ui-motion-theme="immersive"] body[data-ds-dark-theme] .dsh-ui-motion-light-field {
    mix-blend-mode: screen;
  }
  html[data-dsh-ui-motion-theme="immersive"] body[data-ds-dark-theme] .dsh-ui-motion-light-field__orb {
    background: radial-gradient(
      closest-side,
      rgba(255, 255, 255, 0.06) 0%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 22%, transparent) 18%,
      color-mix(in srgb, var(--dsh-ui-motion-accent) 16%, transparent) 40%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 11%, transparent) 64%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-rose) 4%, transparent) 82%,
      transparent 100%
    );
  }

  /* Interactive overhead prismatic sky aurora that glides with pointer X. */
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-ambient {
    height: 96px;
    opacity: 0.78;
    background:
      linear-gradient(
        90deg,
        transparent 4%,
        color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 62%, transparent) calc(var(--dsh-ui-motion-ambient-x, 50%) - 18%),
        color-mix(in srgb, #ffffff 82%, var(--dsh-ui-motion-prism-cyan)) var(--dsh-ui-motion-ambient-x, 50%),
        color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 58%, transparent) calc(var(--dsh-ui-motion-ambient-x, 50%) + 18%),
        transparent 96%
      ) top / 100% 2px no-repeat,
      radial-gradient(
        46% 100% at var(--dsh-ui-motion-ambient-x, 50%) 0%,
        color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 20%, transparent) 0%,
        color-mix(in srgb, var(--dsh-ui-motion-accent) 14%, transparent) 38%,
        color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 10%, transparent) 66%,
        transparent 100%
      );
  }
  html[data-dsh-ui-motion-theme="immersive"] body[data-ds-dark-theme] .dsh-ui-motion-ambient {
    opacity: 0.94;
  }
  html[data-dsh-ui-motion-theme="immersive"][data-dsh-ui-motion-light="weak"] .dsh-ui-motion-ambient {
    height: 68px;
    opacity: 0.56;
  }
  html[data-dsh-ui-motion-theme="immersive"][data-dsh-ui-motion-light="strong"] .dsh-ui-motion-ambient {
    height: 124px;
    opacity: 1;
  }

  /* Optical glass catch-lights & chromatic atmosphere on hero floating surfaces. */
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card],
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-popover,
  html[data-dsh-ui-motion-theme="immersive"] pre,
  html[data-dsh-ui-motion-theme="immersive"] [role="dialog"] {
    box-shadow:
      inset 0 1px 0 color-mix(in srgb, #ffffff 48%, transparent),
      0 10px 30px -16px color-mix(in srgb, var(--dsh-ui-motion-accent) 32%, transparent),
      0 4px 14px -8px color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 22%, transparent);
  }
  html[data-dsh-ui-motion-theme="immersive"] body[data-ds-dark-theme] [data-composer-card],
  html[data-dsh-ui-motion-theme="immersive"] body[data-ds-dark-theme] .dsh-ui-motion-popover,
  html[data-dsh-ui-motion-theme="immersive"] body[data-ds-dark-theme] pre,
  html[data-dsh-ui-motion-theme="immersive"] body[data-ds-dark-theme] [role="dialog"] {
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.16),
      inset 0 -1px 0 color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 10%, transparent),
      0 14px 38px -16px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 28%, rgba(0, 0, 0, 0.52)),
      0 6px 20px -10px color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 26%, transparent);
  }
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card]:focus-within {
    box-shadow:
      inset 0 1px 0 color-mix(in srgb, #ffffff 60%, transparent),
      0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 36%, transparent),
      0 16px 40px -14px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 44%, transparent),
      0 8px 26px -12px color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 38%, transparent);
  }
  /* Full-spectrum prismatic AI streaming conic border in Immersive Light mode. */
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card]::after {
    z-index: 2;
    padding: 2px;
    background: conic-gradient(
      from var(--dsh-ui-motion-angle),
      transparent 0deg,
      color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 42%, transparent) 72deg,
      var(--dsh-ui-motion-prism-cyan) 130deg,
      #ffffff 166deg,
      var(--dsh-ui-motion-accent) 202deg,
      var(--dsh-ui-motion-prism-violet) 244deg,
      color-mix(in srgb, var(--dsh-ui-motion-prism-rose) 82%, transparent) 286deg,
      transparent 338deg
    );
  }
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card]:focus-within::after {
    opacity: 0.68;
  }
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card][data-streaming="true"]::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card]:has(button[class*="_primary"][data-state="stop"])::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card]:has(button[class*="_primary"][aria-label*="Stop" i])::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card]:has(button[class*="_primary"][aria-label*="停止"])::after {
    opacity: 1;
    filter: drop-shadow(0 0 10px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 58%, transparent));
  }
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-dial__track {
    box-shadow:
      inset 0 1px 2px rgba(15, 23, 42, 0.14),
      inset 0 -1px 0 rgba(255, 255, 255, 0.92),
      0 0 10px -4px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 44%, transparent);
  }
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__track {
    box-shadow:
      inset 0 1px 3px rgba(0, 0, 0, 0.66),
      inset 0 -1px 0 rgba(255, 255, 255, 0.14),
      0 0 12px -4px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 52%, transparent),
      0 0 8px -3px color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 44%, transparent);
  }

  /* Optical stacking contexts (popover retains position: fixed). */
  html[data-dsh-ui-motion-theme="immersive"] [role="treeitem"][data-row-key],
  html[data-dsh-ui-motion-theme="immersive"] li[data-files-entry] > div:first-child:has(> button),
  html[data-dsh-ui-motion-theme="immersive"] pre,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card],
  html[data-dsh-ui-motion-theme="immersive"] [data-conversation-tabs] [role="tab"],
  html[data-dsh-ui-motion-theme="immersive"] [role="menuitem"]:not([aria-disabled="true"]):not(:disabled) {
    position: relative;
    isolation: isolate;
  }
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-popover {
    isolation: isolate;
  }

  /* Layer 1: Dual-lobe pearlescent + prismatic caustic surface sheen. */
  html[data-dsh-ui-motion-theme="immersive"] button[class*="_panelRow"]::before,
  html[data-dsh-ui-motion-theme="immersive"] button[class*="_newSession"]::before,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_add"]::before,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_trigger"]::before,
  html[data-dsh-ui-motion-theme="immersive"] button[aria-haspopup="menu"]:has(> [class*="_avatar"])::before,
  html[data-dsh-ui-motion-theme="immersive"] [role="treeitem"][data-row-key]::before,
  html[data-dsh-ui-motion-theme="immersive"] li[data-files-entry] > div:first-child:has(> button)::before,
  html[data-dsh-ui-motion-theme="immersive"] pre::before,
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-popover::before,
  html[data-dsh-ui-motion-theme="immersive"] [role="menuitem"]:not([aria-disabled="true"]):not(:disabled)::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      var(--dsh-ui-motion-light-radius, 196px) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
      var(--dsh-ui-motion-diffuse-core) 0%,
      var(--dsh-ui-motion-diffuse-tint) 28%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 16%, transparent) 54%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-rose) 8%, transparent) 68%,
      transparent 80%
    );
    transition: opacity var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_primary"]::before {
    background: radial-gradient(
      96px circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
      rgba(255, 255, 255, 0.18) 0%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 14%, transparent) 42%,
      transparent 72%
    );
  }
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_primary"]:not(:disabled):hover {
    text-shadow: 0 1px 3px rgba(9, 14, 25, 0.42);
  }
  html[data-dsh-ui-motion-theme="immersive"] [data-conversation-tabs] [role="tab"]::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background:
      radial-gradient(
        var(--dsh-ui-motion-rim-radius, 164px) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
        var(--dsh-ui-motion-specular-core) 0%,
        var(--dsh-ui-motion-prism-cyan) 24%,
        var(--dsh-ui-motion-prism-violet) 52%,
        transparent 78%
      ) top / 100% var(--dsh-ui-motion-rim-width, 1.5px) no-repeat,
      radial-gradient(
        var(--dsh-ui-motion-light-radius, 196px) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
        var(--dsh-ui-motion-diffuse-tint) 0%,
        color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 14%, transparent) 48%,
        transparent 76%
      );
    transition: opacity var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }

  /* Layer 2: Multi-spectrum prismatic 1px–2px masked refraction rim (zero extra DOM nodes). */
  html[data-dsh-ui-motion-theme="immersive"] button[class*="_panelRow"]::after,
  html[data-dsh-ui-motion-theme="immersive"] button[class*="_newSession"]::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_add"]::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_trigger"]::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_primary"]::after,
  html[data-dsh-ui-motion-theme="immersive"] button[aria-haspopup="menu"]:has(> [class*="_avatar"])::after,
  html[data-dsh-ui-motion-theme="immersive"] [role="treeitem"][data-row-key]::after,
  html[data-dsh-ui-motion-theme="immersive"] li[data-files-entry] > div:first-child:has(> button)::after,
  html[data-dsh-ui-motion-theme="immersive"] pre::after,
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-popover::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card]::before {
    content: "";
    position: absolute;
    inset: 0;
    padding: var(--dsh-ui-motion-rim-width, 1.5px);
    z-index: 1;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      var(--dsh-ui-motion-rim-radius, 164px) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
      var(--dsh-ui-motion-specular-core) 0%,
      var(--dsh-ui-motion-prism-cyan) 18%,
      var(--dsh-ui-motion-specular-mid) 36%,
      var(--dsh-ui-motion-prism-violet) 54%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-rose) 66%, transparent) 68%,
      transparent 84%
    );
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    mask-composite: exclude;
    transition: opacity var(--dsh-ui-motion-base) var(--dsh-ui-motion-ease);
  }
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_primary"]::after {
    background: radial-gradient(
      var(--dsh-ui-motion-rim-radius, 164px) circle at var(--dsh-ui-motion-pointer-x, -999px) var(--dsh-ui-motion-pointer-y, -999px),
      #ffffff 0%,
      var(--dsh-ui-motion-prism-cyan) 28%,
      rgba(255, 255, 255, 0.58) 54%,
      transparent 82%
    );
  }

  @media (hover: hover) and (pointer: fine) {
    html[data-dsh-ui-motion-theme="immersive"] button[class*="_panelRow"]:hover::before,
    html[data-dsh-ui-motion-theme="immersive"] button[class*="_newSession"]:hover::before,
    html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_add"]:not(:disabled):hover::before,
    html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_trigger"]:not(:disabled):hover::before,
    html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_primary"]:not(:disabled):hover::before,
    html[data-dsh-ui-motion-theme="immersive"] button[aria-haspopup="menu"]:has(> [class*="_avatar"]):hover::before,
    html[data-dsh-ui-motion-theme="immersive"] [role="treeitem"][data-row-key]:hover::before,
    html[data-dsh-ui-motion-theme="immersive"] li[data-files-entry] > div:first-child:has(> button):hover::before,
    html[data-dsh-ui-motion-theme="immersive"] pre:hover::before,
    html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-popover:hover::before,
    html[data-dsh-ui-motion-theme="immersive"] [data-conversation-tabs] [role="tab"]:hover::before,
    html[data-dsh-ui-motion-theme="immersive"] [role="menuitem"]:not([aria-disabled="true"]):not(:disabled):hover::before {
      opacity: var(--dsh-ui-motion-surface-opacity, 0.88);
    }
    html[data-dsh-ui-motion-theme="immersive"] button[class*="_panelRow"]:hover::after,
    html[data-dsh-ui-motion-theme="immersive"] button[class*="_newSession"]:hover::after,
    html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_add"]:not(:disabled):hover::after,
    html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_trigger"]:not(:disabled):hover::after,
    html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_primary"]:not(:disabled):hover::after,
    html[data-dsh-ui-motion-theme="immersive"] button[aria-haspopup="menu"]:has(> [class*="_avatar"]):hover::after,
    html[data-dsh-ui-motion-theme="immersive"] [role="treeitem"][data-row-key]:hover::after,
    html[data-dsh-ui-motion-theme="immersive"] li[data-files-entry] > div:first-child:has(> button):hover::after,
    html[data-dsh-ui-motion-theme="immersive"] pre:hover::after,
    html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-popover:hover::after,
    html[data-dsh-ui-motion-theme="immersive"] [data-composer-card]:hover::before {
      opacity: var(--dsh-ui-motion-rim-opacity, 0.92);
    }
    html[data-dsh-ui-motion-theme="immersive"] button[class*="_newSession"]:hover,
    html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_primary"]:not(:disabled):hover {
      box-shadow:
        0 14px 36px -10px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 72%, transparent),
        0 6px 22px -8px color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 64%, transparent),
        inset 0 1px 0 rgba(255, 255, 255, 0.42);
    }
    html[data-dsh-ui-motion-theme="immersive"][data-dsh-ui-motion-light="strong"] button[class*="_panelRow"]:not([aria-current]:not([aria-current="false"])):hover,
    html[data-dsh-ui-motion-theme="immersive"][data-dsh-ui-motion-light="strong"] [role="treeitem"][data-row-key]:hover {
      box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 42%, transparent),
        0 10px 28px -10px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 68%, transparent),
        0 4px 16px -8px color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 58%, transparent);
    }
    html[data-dsh-ui-motion-theme="immersive"][data-dsh-ui-motion-light="strong"] button[class*="_panelRow"][aria-current]:not([aria-current="false"]):hover {
      box-shadow:
        inset 2px 0 0 var(--dsh-ui-motion-accent),
        inset 0 0 0 1px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 38%, transparent),
        0 10px 28px -10px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 68%, transparent);
    }
  }

  /* Optical constellation proximity: prismatic rim + subtle surface spill light on neighbors. */
  html[data-dsh-ui-motion-theme="immersive"] button[class*="_panelRow"][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_add"][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_trigger"][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_primary"][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::after,
  html[data-dsh-ui-motion-theme="immersive"] [role="treeitem"][data-row-key][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::after,
  html[data-dsh-ui-motion-theme="immersive"] li[data-files-entry] > div:first-child:has(> button)[data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-conversation-tabs] [role="tab"][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::before {
    opacity: calc(var(--dsh-ui-motion-prox-opacity, 0.78) * var(--dsh-ui-motion-prox-strength, 0));
  }
  html[data-dsh-ui-motion-theme="immersive"] button[class*="_panelRow"][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::before,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_add"][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::before,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_trigger"][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::before,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_primary"][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::before,
  html[data-dsh-ui-motion-theme="immersive"] [role="treeitem"][data-row-key][data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::before,
  html[data-dsh-ui-motion-theme="immersive"] li[data-files-entry] > div:first-child:has(> button)[data-dsh-ui-motion-prox="1"]:not(:hover):not([data-dsh-ui-motion-press-flash="1"])::before {
    opacity: calc(var(--dsh-ui-motion-prox-opacity, 0.78) * var(--dsh-ui-motion-prox-strength, 0) * 0.42);
  }

  /* Contact-point prismatic rim burst on press (scoped to outrank :hover and avoid tab ::after). */
  html[data-dsh-ui-motion-theme="immersive"] button[class*="_panelRow"][data-dsh-ui-motion-press-flash="1"]::after,
  html[data-dsh-ui-motion-theme="immersive"] button[class*="_newSession"][data-dsh-ui-motion-press-flash="1"]::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_add"]:not(:disabled)[data-dsh-ui-motion-press-flash="1"]::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_trigger"]:not(:disabled)[data-dsh-ui-motion-press-flash="1"]::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-composer-card] button[class*="_primary"]:not(:disabled)[data-dsh-ui-motion-press-flash="1"]::after,
  html[data-dsh-ui-motion-theme="immersive"] button[aria-haspopup="menu"]:has(> [class*="_avatar"])[data-dsh-ui-motion-press-flash="1"]::after,
  html[data-dsh-ui-motion-theme="immersive"] [role="treeitem"][data-row-key][data-dsh-ui-motion-press-flash="1"]::after,
  html[data-dsh-ui-motion-theme="immersive"] li[data-files-entry] > div:first-child:has(> button)[data-dsh-ui-motion-press-flash="1"]::after,
  html[data-dsh-ui-motion-theme="immersive"] [data-conversation-tabs] [role="tab"][data-dsh-ui-motion-press-flash="1"]::before,
  html[data-dsh-ui-motion-theme="immersive"] [role="menuitem"]:not([aria-disabled="true"]):not(:disabled)[data-dsh-ui-motion-press-flash="1"]::before {
    opacity: 1;
    filter: brightness(1.42) saturate(1.38);
    transition-duration: 60ms;
  }

  /* 3-layer liquid-crystal press shockwave (chromatic nebula + refraction ring + incandescent core). */
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-ripple {
    width: 132px;
    height: 132px;
    margin: -66px 0 0 -66px;
    background: radial-gradient(
      circle,
      rgba(255, 255, 255, 0.58) 0%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 48%, transparent) 24%,
      color-mix(in srgb, var(--dsh-ui-motion-accent) 32%, transparent) 44%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 22%, transparent) 62%,
      transparent 78%
    );
  }
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-ripple::before {
    content: "";
    position: absolute;
    inset: 4px;
    border-radius: 50%;
    pointer-events: none;
    border: 1.5px solid color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 82%, #ffffff);
    box-shadow:
      0 0 16px color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 72%, transparent),
      inset 0 0 12px color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 54%, transparent);
  }
  html[data-dsh-ui-motion-theme="immersive"] .dsh-ui-motion-ripple::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 46px;
    height: 46px;
    margin: -23px 0 0 -23px;
    border-radius: 50%;
    pointer-events: none;
    background: radial-gradient(
      circle,
      #ffffff 0%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-cyan) 74%, #ffffff) 36%,
      color-mix(in srgb, var(--dsh-ui-motion-prism-violet) 46%, transparent) 66%,
      transparent 82%
    );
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
    const THEME_CSS = `
  /* Shared tokens stay defined in dial-only and reduced-motion modes. */
  body {
    --dsh-ui-motion-accent: var(--dsw-alias-state-business-primary, #4176e6);
    --dsh-ui-motion-ink: var(--dsw-alias-label-primary, #0f1115);
  }
  @media (prefers-reduced-motion: reduce) {
    .dsh-ui-motion-ambient,
    .dsh-ui-motion-light-field {
      display: none;
    }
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
    outline: 2px solid var(--dsh-ui-motion-accent);
    outline-offset: 3px;
  }
  .dsh-ui-motion-dial__track {
    position: relative;
    display: block;
    width: 76px;
    height: 34px;
    border: 1px solid color-mix(in srgb, var(--dsh-ui-motion-ink) 14%, transparent);
    border-radius: 999px;
    background: color-mix(in srgb, var(--dsh-ui-motion-ink) 6%, #ffffff);
    box-shadow:
      inset 0 1px 2px rgba(15, 23, 42, 0.13),
      inset 0 -1px 0 rgba(255, 255, 255, 0.9);
    pointer-events: none;
  }
  /*
   * A softly recessed trough replaces the old hollow outline and both ghost
   * preview icons are gone. The empty side is simply the material of the well:
   * no moon appears in daylight and no sun appears in darkness.
   */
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
    fill: color-mix(in srgb, var(--dsh-ui-motion-ink) 86%, var(--dsh-ui-motion-accent));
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
    left: 6%;
    top: 11%;
    display: block;
    width: 40%;
    height: 78%;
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
    top: 14%;
    left: 14%;
    display: block;
    width: 72%;
    height: 72%;
    fill: var(--dsh-ui-motion-ink);
    overflow: visible;
    pointer-events: none;
  }
  /* Dark mode: a raised slate-blue key inside the recessed midnight trough. */
  .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__thumb {
    border-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 62%, transparent);
    background: color-mix(in srgb, var(--dsh-ui-motion-accent) 24%, #101b30);
    box-shadow:
      0 2px 4px rgba(0, 0, 0, 0.5),
      inset 0 1px 0 rgba(255, 255, 255, 0.2);
  }
  .dsh-ui-motion-dial[data-mode="dark"] .dsh-ui-motion-dial__pixels {
    fill: color-mix(in srgb, var(--dsh-ui-motion-ink) 92%, var(--dsh-ui-motion-accent));
  }
  /* Light mode: the same key becomes matte paper with a fine accent hairline. */
  .dsh-ui-motion-dial[data-mode="light"] .dsh-ui-motion-dial__thumb {
    border-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 55%, transparent);
    background: linear-gradient(180deg, #ffffff 0%, #f5f7fb 100%);
    box-shadow:
      0 2px 3px rgba(24, 34, 48, 0.18),
      inset 0 1px 0 #ffffff;
  }
  .dsh-ui-motion-dial__tip {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    display: block;
    padding: 6px 9px;
    border: 1px solid color-mix(in srgb, var(--dsh-ui-motion-ink) 12%, transparent);
    border-radius: 7px;
    background: var(--dsw-alias-bg-layer-2, #ffffff);
    box-shadow: 0 8px 22px -12px rgba(0, 0, 0, 0.34);
    color: var(--dsh-ui-motion-ink);
    font: 500 12px/1.25 "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    letter-spacing: 0.06em;
    white-space: nowrap;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }
  .dsh-ui-motion-dial:hover .dsh-ui-motion-dial__tip,
  .dsh-ui-motion-dial:focus-visible .dsh-ui-motion-dial__tip {
    opacity: 1;
    visibility: visible;
  }

  @media (prefers-reduced-motion: no-preference) {
    .dsh-ui-motion-dial__track {
      transition:
        border-color 180ms ease,
        background-color 180ms ease,
        box-shadow 220ms ease;
    }
    .dsh-ui-motion-dial:hover .dsh-ui-motion-dial__track,
    .dsh-ui-motion-dial:focus-visible .dsh-ui-motion-dial__track {
      border-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 68%, transparent);
      box-shadow:
        inset 0 1px 3px rgba(15, 23, 42, 0.16),
        inset 0 -1px 0 rgba(255, 255, 255, 0.92),
        0 0 0 2px color-mix(in srgb, var(--dsh-ui-motion-accent) 10%, transparent);
    }
    .dsh-ui-motion-dial[data-mode="light"]:hover .dsh-ui-motion-dial__track,
    .dsh-ui-motion-dial[data-mode="light"]:focus-visible .dsh-ui-motion-dial__track {
      background: color-mix(in srgb, var(--dsh-ui-motion-ink) 8%, #ffffff);
    }
    .dsh-ui-motion-dial[data-mode="dark"]:hover .dsh-ui-motion-dial__track,
    .dsh-ui-motion-dial[data-mode="dark"]:focus-visible .dsh-ui-motion-dial__track {
      background: color-mix(in srgb, var(--dsh-ui-motion-accent) 20%, #0a1020);
      box-shadow:
        inset 0 1px 3px rgba(0, 0, 0, 0.66),
        inset 0 -1px 0 rgba(255, 255, 255, 0.08),
        0 0 0 2px color-mix(in srgb, var(--dsh-ui-motion-accent) 12%, transparent);
    }
    .dsh-ui-motion-dial[data-mode="light"]:hover .dsh-ui-motion-dial__thumb,
    .dsh-ui-motion-dial[data-mode="light"]:focus-visible .dsh-ui-motion-dial__thumb {
      box-shadow:
        0 2px 4px rgba(24, 34, 48, 0.2),
        inset 0 1px 0 #ffffff;
    }
    .dsh-ui-motion-dial[data-mode="dark"]:hover .dsh-ui-motion-dial__thumb,
    .dsh-ui-motion-dial[data-mode="dark"]:focus-visible .dsh-ui-motion-dial__thumb {
      background-color: color-mix(in srgb, var(--dsh-ui-motion-accent) 30%, #101b30);
      box-shadow:
        0 3px 6px rgba(0, 0, 0, 0.52),
        inset 0 1px 0 rgba(255, 255, 255, 0.24);
    }
    .dsh-ui-motion-dial__stars rect {
      transition: opacity 280ms ease, transform 360ms cubic-bezier(0.22, 1.28, 0.36, 1);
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
        border-color 180ms ease,
        background-color 180ms ease,
        box-shadow 180ms ease,
        fill 180ms ease;
    }
    .dsh-ui-motion-dial__tip {
      translate: 0 -3px;
      transition:
        opacity 140ms ease,
        translate 200ms cubic-bezier(0.2, 0.8, 0.2, 1),
        visibility 0s linear 140ms;
    }
    .dsh-ui-motion-dial:hover .dsh-ui-motion-dial__tip,
    .dsh-ui-motion-dial:focus-visible .dsh-ui-motion-dial__tip {
      translate: 0 0;
      transition-delay: 0s;
    }
  }
  /* Preferences popover anchored beneath the Pixel Dial. */
  .dsh-ui-motion-popover {
    position: fixed;
    top: 44px;
    right: var(--dsh-ui-motion-dial-right, 148px);
    z-index: 2147483001;
    width: 244px;
    padding: 10px;
    border: 1px solid color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 13%, transparent);
    border-radius: 12px;
    background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, #ffffff) 94%, transparent);
    backdrop-filter: blur(18px) saturate(1.2);
    -webkit-backdrop-filter: blur(18px) saturate(1.2);
    box-shadow:
      0 14px 36px -12px rgba(0, 0, 0, 0.36),
      0 2px 8px -2px rgba(0, 0, 0, 0.14);
    color: var(--dsh-ui-motion-ink, var(--dsw-alias-label-primary, #0f1115));
    font: 500 12px/1.35 "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    -webkit-app-region: no-drag;
    user-select: none;
    -webkit-user-select: none;
  }
  .dsh-ui-motion-popover__title {
    margin: 0 2px 8px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    opacity: 0.66;
  }
  .dsh-ui-motion-popover__section {
    margin: 0 0 8px;
  }
  .dsh-ui-motion-popover__section[hidden] {
    display: none;
  }
  .dsh-ui-motion-popover__label {
    margin: 0 2px 5px;
    font-size: 11px;
    font-weight: 600;
    opacity: 0.72;
  }
  .dsh-ui-motion-popover__segmented {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: 3px;
    padding: 3px;
    border-radius: 9px;
    background: color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 6%, transparent);
    border: 1px solid color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 8%, transparent);
  }
  .dsh-ui-motion-popover__seg {
    appearance: none;
    padding: 5px 6px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 11.5px;
    text-align: center;
    white-space: nowrap;
    cursor: pointer;
    opacity: 0.78;
  }
  .dsh-ui-motion-popover__seg:hover:not([aria-checked="true"]) {
    opacity: 1;
    background: color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 6%, transparent);
  }
  .dsh-ui-motion-popover__seg[aria-checked="true"] {
    opacity: 1;
    font-weight: 600;
    color: var(--dsh-ui-motion-accent, #4176e6);
    background: color-mix(in srgb, var(--dsh-ui-motion-accent, #4176e6) 14%, var(--dsw-alias-bg-layer-2, #ffffff));
    border-color: color-mix(in srgb, var(--dsh-ui-motion-accent, #4176e6) 36%, transparent);
    box-shadow: 0 1px 4px -1px rgba(0, 0, 0, 0.14);
  }
  .dsh-ui-motion-popover__seg:focus-visible {
    outline: 2px solid var(--dsh-ui-motion-accent, #4176e6);
    outline-offset: -1px;
  }
  .dsh-ui-motion-popover__divider {
    height: 1px;
    margin: 6px 2px;
    background: color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 10%, transparent);
  }
  .dsh-ui-motion-popover__row {
    appearance: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 6px 6px;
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
  .dsh-ui-motion-popover__pill {
    position: relative;
    flex: 0 0 auto;
    width: 28px;
    height: 16px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--dsh-ui-motion-ink, #0f1115) 20%, transparent);
  }
  .dsh-ui-motion-popover__pill::after {
    content: "";
    position: absolute;
    top: 2px;
    left: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);
  }
  @media (prefers-reduced-motion: no-preference) {
    .dsh-ui-motion-dial {
      transition: transform 240ms cubic-bezier(0.22, 1.28, 0.36, 1);
    }
    .dsh-ui-motion-popover__pill {
      transition: background-color 160ms ease;
    }
    .dsh-ui-motion-popover__pill::after {
      transition: transform 180ms cubic-bezier(0.22, 1.28, 0.36, 1);
    }
  }
  .dsh-ui-motion-popover__row[aria-checked="true"] .dsh-ui-motion-popover__pill {
    background: var(--dsh-ui-motion-accent, #4176e6);
  }
  .dsh-ui-motion-popover__row[aria-checked="true"] .dsh-ui-motion-popover__pill::after {
    transform: translate3d(12px, 0, 0);
  }
  .dsh-ui-motion-popover__row:focus-visible {
    outline: 2px solid var(--dsh-ui-motion-accent, #4176e6);
    outline-offset: -1px;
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
        dialTitleLight: '当前是白昼外观，点击滑入黑夜（右键打开偏好）',
        dialTitleDark: '当前是黑夜外观，点击滑回白昼（右键打开偏好）',
        dialTipLight: '滑入黑夜',
        dialTipDark: '滑回白昼',
        popoverTitle: '界面动效',
        popoverAriaLabel: '界面动效偏好设置',
        themeLabel: '动效主题',
        themeClassic: '原版',
        themeImmersive: '沉浸光感',
        lightLevelLabel: '光感强度',
        lightWeak: '弱',
        lightBalanced: '均衡',
        lightStrong: '强',
        toggleTactileSound: '轻触音效',
        toggleFollowSystem: '跟随系统外观',
      },
      en: {
        dialAriaLabel: 'Light appearance',
        dialTitleLight: 'Light appearance — click for dark (right-click for options)',
        dialTitleDark: 'Dark appearance — click for light (right-click for options)',
        dialTipLight: 'Switch to dark',
        dialTipDark: 'Switch to light',
        popoverTitle: 'UI Motion',
        popoverAriaLabel: 'UI Motion preferences',
        themeLabel: 'Motion theme',
        themeClassic: 'Classic',
        themeImmersive: 'Immersive Light',
        lightLevelLabel: 'Light intensity',
        lightWeak: 'Subtle',
        lightBalanced: 'Balanced',
        lightStrong: 'Vivid',
        toggleTactileSound: 'Tactile sound',
        toggleFollowSystem: 'Follow system',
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

    function timeScale() {
      const raw = Number(window.__DSH_UI_MOTION_TIME_SCALE__);
      if (!Number.isFinite(raw) || raw <= 0) return 1;
      return Math.min(2, Math.max(0.1, raw));
    }

    function animateMorphBar(bar, from, to, axis, duration, reduced) {
      if (!bar || !to) return;
      const scaledDuration = Math.round(duration / timeScale());
      if (axis === 'x') {
        bar.style.left = `${to.left}px`;
        bar.style.width = `${to.width}px`;
        if (typeof to.top === 'number') bar.style.top = `${to.top}px`;
        if (typeof to.height === 'number') bar.style.height = `${to.height}px`;
      } else {
        bar.style.top = `${to.top}px`;
        bar.style.height = `${to.height}px`;
      }
      if (reduced || !from || typeof bar.animate !== 'function') return;
      if (axis === 'x') {
        const dx = from.left - to.left;
        const sx = to.width > 0 ? Math.max(0.2, from.width / to.width) : 1;
        if (Math.abs(dx) < 0.5 && Math.abs(sx - 1) < 0.02) return;
        bar.animate([
          { transform: `translate3d(${dx.toFixed(2)}px, 0, 0) scaleX(${sx.toFixed(3)})` },
          { transform: `translate3d(${(dx * 0.14).toFixed(2)}px, 0, 0) scaleX(${(1 + Math.min(0.14, Math.abs(dx) / 900)).toFixed(3)})`, offset: 0.58 },
          { transform: 'translate3d(0, 0, 0) scaleX(1)' },
        ], {
          duration: scaledDuration,
          easing: 'cubic-bezier(0.22, 1.28, 0.36, 1)',
        });
      } else {
        const dy = from.top - to.top;
        const sy = to.height > 0 ? Math.max(0.2, from.height / to.height) : 1;
        if (Math.abs(dy) < 0.5 && Math.abs(sy - 1) < 0.02) return;
        bar.animate([
          { transform: `translate3d(0, ${dy.toFixed(2)}px, 0) scaleY(${sy.toFixed(3)})` },
          { transform: `translate3d(0, ${(dy * 0.14).toFixed(2)}px, 0) scaleY(${(1 + Math.min(0.18, Math.abs(dy) / 600)).toFixed(3)})`, offset: 0.58 },
          { transform: 'translate3d(0, 0, 0) scaleY(1)' },
        ], {
          duration: scaledDuration,
          easing: 'cubic-bezier(0.22, 1.28, 0.36, 1)',
        });
      }
    }

    function motionMs(name, fallback) {
      let base = fallback;
      try {
        const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        const value = parseFloat(raw);
        if (Number.isFinite(value)) base = raw.endsWith('ms') ? value : value * 1000;
      } catch {
        base = fallback;
      }
      return Math.round(base / timeScale());
    }

    const PREFS_KEY = 'dsh-ui-motion.prefs';
    const MOTION_THEMES = Object.freeze(['classic', 'immersive']);
    const LIGHT_LEVELS = Object.freeze(['weak', 'balanced', 'strong']);
    const DEFAULT_PREFS = Object.freeze({
      motionTheme: 'immersive',
      lightLevel: 'balanced',
      tactileSound: false,
      followSystem: false,
    });

    function sanitizePrefs(raw) {
      const obj = raw && typeof raw === 'object' ? raw : {};
      return {
        motionTheme: MOTION_THEMES.includes(obj.motionTheme) ? obj.motionTheme : DEFAULT_PREFS.motionTheme,
        lightLevel: LIGHT_LEVELS.includes(obj.lightLevel) ? obj.lightLevel : DEFAULT_PREFS.lightLevel,
        tactileSound: typeof obj.tactileSound === 'boolean' ? obj.tactileSound : DEFAULT_PREFS.tactileSound,
        followSystem: typeof obj.followSystem === 'boolean' ? obj.followSystem : DEFAULT_PREFS.followSystem,
      };
    }

    function createSoundEngine(prefsStore) {
      let audioCtx = null;
      const getCtx = () => {
        if (!prefsStore.get().tactileSound) return null;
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
        gain.gain.exponentialRampToValueAtTime(peak, now + 0.004);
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
        const i18n = createTranslator(ctx);

        ctx.effect(() => {
          const html = document.documentElement;
          const syncHtmlAttrs = (prefs) => {
            html.setAttribute('data-dsh-ui-motion-theme', prefs.motionTheme);
            if (prefs.motionTheme === 'immersive') {
              html.setAttribute('data-dsh-ui-motion-light', prefs.lightLevel);
            } else {
              html.removeAttribute('data-dsh-ui-motion-light');
            }
          };
          syncHtmlAttrs(prefsStore.get());
          const unsubPrefs = prefsStore.subscribe((next, prev) => {
            syncHtmlAttrs(next);
            if (prev.tactileSound && !next.tactileSound) sound.dispose();
          });
          return () => {
            unsubPrefs();
            html.removeAttribute('data-dsh-ui-motion-theme');
            html.removeAttribute('data-dsh-ui-motion-light');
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
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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
            if (reducedMotion.matches || !surface) return;
            const existing = copyTimers.get(surface);
            if (existing !== undefined) clearTimeout(existing);
            surface.classList.remove('dsh-ui-motion-copy-flash');
            void surface.offsetWidth;
            surface.classList.add('dsh-ui-motion-copy-flash');
            const tid = setTimeout(() => {
              copyTimers.delete(surface);
              surface.classList.remove('dsh-ui-motion-copy-flash');
            }, Math.round(480 / timeScale()));
            copyTimers.set(surface, tid);
          };

          const onPointerOver = (event) => {
            if (!prefsStore.get().tactileSound || event.pointerType === 'touch') return;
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
         * Desktop chrome polish: ambient top-edge aurora glow, restrained
         * click micro-ripple (upgraded to dual-layer optical diffusion in
         * Immersive Light theme), and contact-point rim flare on direct
         * interactive optical targets (excluding container surfaces).
         */
        ctx.effect(() => {
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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
          const PRESS_FLASH_TARGETS = [
            'button[class*="_panelRow"]',
            'button[class*="_newSession"]',
            '[data-composer-card] button[class*="_add"]',
            '[data-composer-card] button[class*="_trigger"]',
            '[data-composer-card] button[class*="_primary"]',
            'button[aria-haspopup="menu"]:has(> [class*="_avatar"])',
            '[role="treeitem"][data-row-key]',
            'li[data-files-entry] > div:first-child:has(> button)',
            '[data-conversation-tabs] [role="tab"]',
            '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)',
          ].join(', ');
          const activeRipples = new Set();
          const pressFlashTimers = new Map();
          const pressTouched = new Set();

          const ambient = document.createElement('div');
          ambient.className = 'dsh-ui-motion-ambient';
          ambient.setAttribute('aria-hidden', 'true');
          document.body.appendChild(ambient);

          const lightField = document.createElement('div');
          lightField.className = 'dsh-ui-motion-light-field';
          lightField.setAttribute('aria-hidden', 'true');
          const lightOrb = document.createElement('div');
          lightOrb.className = 'dsh-ui-motion-light-field__orb';
          lightField.appendChild(lightOrb);
          document.body.appendChild(lightField);

          let orbRaf = 0;
          let orbInitialized = false;
          let orbCurX = 0;
          let orbCurY = 0;
          let orbTargetX = 0;
          let orbTargetY = 0;

          const stopOrb = (hide = true) => {
            if (orbRaf !== 0) {
              cancelAnimationFrame(orbRaf);
              orbRaf = 0;
            }
            if (hide) {
              lightField.removeAttribute('data-active');
              orbInitialized = false;
            }
          };
          const stepOrb = () => {
            orbRaf = 0;
            if (reducedMotion.matches || prefsStore.get().motionTheme !== 'immersive') {
              stopOrb(true);
              return;
            }
            const factor = Math.min(0.42, Math.max(0.08, 0.18 * timeScale()));
            orbCurX += (orbTargetX - orbCurX) * factor;
            orbCurY += (orbTargetY - orbCurY) * factor;
            const settled = Math.hypot(orbTargetX - orbCurX, orbTargetY - orbCurY) < 0.5;
            if (settled) {
              orbCurX = orbTargetX;
              orbCurY = orbTargetY;
            }
            lightOrb.style.transform = `translate3d(${orbCurX.toFixed(1)}px, ${orbCurY.toFixed(1)}px, 0)`;
            if (!settled) orbRaf = requestAnimationFrame(stepOrb);
          };
          const onAmbientMove = (event) => {
            if (reducedMotion.matches || prefsStore.get().motionTheme !== 'immersive') return;
            orbTargetX = event.clientX;
            orbTargetY = event.clientY;
            if (!orbInitialized) {
              orbCurX = orbTargetX;
              orbCurY = orbTargetY;
              orbInitialized = true;
            }
            lightField.setAttribute('data-active', '1');
            const vw = Math.max(1, Number(window.innerWidth) || 1280);
            const wcoRight = computeTitlebarInsets().wcoRight;
            const maxPct = wcoRight > 0
              ? Math.max(24, Math.min(76, ((vw - wcoRight - 140) / vw) * 100))
              : 88;
            const pct = Math.min(maxPct, Math.max(10, (orbTargetX / vw) * 100));
            ambient.style.setProperty('--dsh-ui-motion-ambient-x', `${pct.toFixed(1)}%`);
            if (orbRaf === 0) orbRaf = requestAnimationFrame(stepOrb);
          };
          const onAmbientLeave = (event) => {
            if (event.target === document.documentElement || event.target === document.body) {
              stopOrb(true);
            }
          };
          const onAmbientBlur = () => stopOrb(true);

          const removeRipple = (entry) => {
            if (!activeRipples.delete(entry)) return;
            try { entry.anim?.cancel(); } catch { /* already finished */ }
            entry.node.remove();
          };
          const clearAllPressFlashes = () => {
            for (const [el, tid] of pressFlashTimers) {
              clearTimeout(tid);
              el.removeAttribute('data-dsh-ui-motion-press-flash');
            }
            pressFlashTimers.clear();
          };
          const triggerPressFlash = (el, clientX, clientY) => {
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              el.style.setProperty('--dsh-ui-motion-pointer-x', `${Math.round(clientX - rect.left)}px`);
              el.style.setProperty('--dsh-ui-motion-pointer-y', `${Math.round(clientY - rect.top)}px`);
              pressTouched.add(el);
            }
            const existing = pressFlashTimers.get(el);
            if (existing !== undefined) clearTimeout(existing);
            el.setAttribute('data-dsh-ui-motion-press-flash', '1');
            const tid = setTimeout(() => {
              pressFlashTimers.delete(el);
              el.removeAttribute('data-dsh-ui-motion-press-flash');
            }, Math.round(300 / timeScale()));
            pressFlashTimers.set(el, tid);
          };

          const onPointerDown = (event) => {
            if (reducedMotion.matches || event.button !== 0) return;
            if (!(event.target instanceof Element)) return;
            if (event.target.closest('.dsh-ui-motion-dial')) return;
            const target = event.target.closest(RIPPLE_TARGETS);
            if (target === null || target.disabled || target.getAttribute('aria-disabled') === 'true') return;

            const prefs = prefsStore.get();
            const immersive = prefs.motionTheme === 'immersive';
            if (immersive) {
              const flashEl = target.closest(PRESS_FLASH_TARGETS);
              if (flashEl !== null) triggerPressFlash(flashEl, event.clientX, event.clientY);
            }

            if (activeRipples.size >= 6) {
              removeRipple(activeRipples.values().next().value);
            }
            const node = document.createElement('span');
            node.className = 'dsh-ui-motion-ripple';
            node.setAttribute('aria-hidden', 'true');
            node.style.left = `${Math.round(event.clientX)}px`;
            node.style.top = `${Math.round(event.clientY)}px`;
            document.body.appendChild(node);

            const peakOpacity = !immersive
              ? 0.55
              : (prefs.lightLevel === 'weak' ? 0.62 : (prefs.lightLevel === 'strong' ? 1 : 0.88));
            const duration = Math.round((immersive ? 460 : 280) / timeScale());
            const keyframes = immersive
              ? [
                  { transform: 'scale(0.14)', opacity: peakOpacity },
                  { transform: 'scale(1.38)', opacity: 0 },
                ]
              : [
                  { transform: 'scale(0.18)', opacity: peakOpacity },
                  { transform: 'scale(1.15)', opacity: 0 },
                ];

            const entry = { node, anim: null };
            activeRipples.add(entry);
            if (typeof node.animate === 'function') {
              const anim = node.animate(
                keyframes,
                {
                  duration,
                  easing: immersive ? 'cubic-bezier(0.12, 0.92, 0.24, 1)' : 'cubic-bezier(0.16, 1, 0.3, 1)',
                },
              );
              entry.anim = anim;
              anim.finished.then(() => removeRipple(entry), () => removeRipple(entry));
            } else {
              removeRipple(entry);
            }
          };

          const unsubPrefs = prefsStore.subscribe((next) => {
            if (next.motionTheme !== 'immersive') {
              clearAllPressFlashes();
              stopOrb(true);
            }
          });
          const onReducedMotionChange = () => {
            if (reducedMotion.matches) {
              clearAllPressFlashes();
              stopOrb(true);
              for (const entry of [...activeRipples]) removeRipple(entry);
            }
          };

          reducedMotion.addEventListener('change', onReducedMotionChange);
          window.addEventListener('pointerdown', onPointerDown, { passive: true });
          window.addEventListener('pointermove', onAmbientMove, { passive: true });
          window.addEventListener('pointerleave', onAmbientLeave, { capture: true, passive: true });
          window.addEventListener('blur', onAmbientBlur);
          return () => {
            unsubPrefs();
            reducedMotion.removeEventListener('change', onReducedMotionChange);
            window.removeEventListener('pointerdown', onPointerDown);
            window.removeEventListener('pointermove', onAmbientMove);
            window.removeEventListener('pointerleave', onAmbientLeave, { capture: true });
            window.removeEventListener('blur', onAmbientBlur);
            stopOrb(true);
            clearAllPressFlashes();
            for (const el of pressTouched) {
              el.style.removeProperty('--dsh-ui-motion-pointer-x');
              el.style.removeProperty('--dsh-ui-motion-pointer-y');
            }
            pressTouched.clear();
            for (const entry of [...activeRipples]) removeRipple(entry);
            lightField.remove();
            ambient.remove();
          };
        }, 'ui-motion: chrome polish');

        ctx.effect(() => {
          const sheet = document.createElement('style');
          sheet.setAttribute('data-dsh-ui-motion', '');
          sheet.textContent = CSS + THEME_CSS;
          document.head.appendChild(sheet);
          return () => sheet.remove();
        }, 'ui-motion: stylesheet');

        /*
         * The task list is conditionally mounted by React: CSS alone can
         * ease its appearance, but closing would remove the node immediately.
         * This one delegated capture listener lets the collapse finish as a
         * real height animation, then replays the click so React updates its
         * own aria-expanded state. No timers or polling are involved.
         */
        ctx.effect(() => {
          const activeAnimations = new WeakMap();
          const collapsing = new WeakSet();
          const resuming = new WeakSet();
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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
            }, Math.round(650 / timeScale()));
            celebrateTimers.set(lead, tid);
          };

          const animateList = (list, opening) => {
            const previous = activeAnimations.get(list);
            const measured = list.getBoundingClientRect().height;
            const current = getComputedStyle(list);
            const parent = list.parentElement;
            const gap = parent === null ? 0 : (parseFloat(getComputedStyle(parent).rowGap) || 0);

            if (previous !== undefined) previous.cancel();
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
              duration: opening
                ? motionMs('--dsh-ui-motion-expand', 520)
                : motionMs('--dsh-ui-motion-base', 240),
              easing: opening
                ? 'cubic-bezier(0.22, 1.28, 0.36, 1)'
                : 'cubic-bezier(0.4, 0, 0.2, 1)',
            });
            activeAnimations.set(list, animation);

            return animation.finished.catch(() => {}).then(() => {
              if (activeAnimations.get(list) === animation) {
                activeAnimations.delete(list);
                list.style.removeProperty('overflow-y');
              }
            });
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
              if (raf !== 0) cancelAnimationFrame(raf);
              raf = 0;
              observer.disconnect();
              openWatchers.delete(cleanup);
            };
            const start = () => {
              if (finished) return true;
              if (disposed || reducedMotion.matches || !trigger.isConnected) {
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
            if (reducedMotion.matches) return;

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
              if (!trigger.isConnected) return;
              resuming.add(trigger);
              trigger.click();
            });
          };

          window.addEventListener('click', onClick, true);
          return () => {
            disposed = true;
            window.removeEventListener('click', onClick, true);
            for (const cleanup of [...openWatchers]) cleanup();
            for (const [lead, tid] of celebrateTimers) {
              clearTimeout(tid);
              lead.classList.remove('dsh-ui-motion-celebrate');
            }
            celebrateTimers.clear();
          };
        }, 'ui-motion: task disclosure animation');

        /*
         * Pointer light & spatial proximity rim engine: one passive delegated
         * listener feeds cursor coordinates, nested container sync, magnetic
         * pull, and (in Immersive Light theme) bounded sibling proximity rims.
         * Rects are cached in a WeakMap invalidated on scroll/resize; nothing
         * runs while the pointer is still, and all state clears on teardown.
         */
        ctx.effect(() => {
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
          const CLASSIC_TARGETS = [
            'button[class*="_panelRow"]',
            'button[class*="_newSession"]',
            '[data-composer-card] button[class*="_add"]',
            '[data-composer-card] button[class*="_trigger"]',
            '[data-composer-card] button[class*="_primary"]',
            'button[aria-haspopup="menu"]:has(> [class*="_avatar"])',
            '.dsh-ui-motion-dial',
          ].join(', ');
          const IMMERSIVE_TARGETS = [
            CLASSIC_TARGETS,
            '[role="treeitem"][data-row-key]',
            'li[data-files-entry] > div:first-child:has(> button)',
            '[data-conversation-tabs] [role="tab"]',
            '[data-composer-card]',
            'pre',
            '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)',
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
            return null;
          };

          const paint = () => {
            frame = 0;
            const prefs = prefsStore.get();
            const immersive = prefs.motionTheme === 'immersive';

            if (active !== null && !active.isConnected) {
              active = null;
              activeAncestor = null;
            }
            if (activeAncestor !== null && !activeAncestor.isConnected) {
              activeAncestor = null;
            }
            if (active !== null) {
              const isDial = active.matches('.dsh-ui-motion-dial');
              const activeBounds = getCachedRect(active);
              if (!isDial) {
                active.style.setProperty('--dsh-ui-motion-pointer-x', `${Math.round(pointerX - activeBounds.left)}px`);
                active.style.setProperty('--dsh-ui-motion-pointer-y', `${Math.round(pointerY - activeBounds.top)}px`);
              }
              if (immersive && activeAncestor !== null) {
                const ancBounds = getCachedRect(activeAncestor);
                activeAncestor.style.setProperty('--dsh-ui-motion-pointer-x', `${Math.round(pointerX - ancBounds.left)}px`);
                activeAncestor.style.setProperty('--dsh-ui-motion-pointer-y', `${Math.round(pointerY - ancBounds.top)}px`);
              }
              const maxPull = magneticMaxFor(active);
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

            if (!immersive || prefs.lightLevel === 'weak') {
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
            if (reducedMotion.matches || !(event.target instanceof Element)) return;
            const prefs = prefsStore.get();
            const immersive = prefs.motionTheme === 'immersive';
            const target = event.target.closest(immersive ? IMMERSIVE_TARGETS : CLASSIC_TARGETS);
            if (target === null) {
              if (!immersive) return;
              const gapGroup = prefs.lightLevel === 'weak' ? null : resolveProximityGroup(event.target, null);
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
            activeAncestor = immersive && target.parentElement
              ? target.parentElement.closest(OPTICAL_CONTAINERS)
              : null;
            proxHit = immersive ? event.target : null;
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

          const unsubPrefs = prefsStore.subscribe((next) => {
            if (next.motionTheme !== 'immersive') {
              if (frame !== 0) {
                cancelAnimationFrame(frame);
                frame = 0;
              }
              active = null;
              activeAncestor = null;
              proxHit = null;
              clearProximity();
            } else if (next.lightLevel === 'weak') {
              clearProximity();
            }
          });
          const onReducedMotionChange = () => {
            if (reducedMotion.matches) resetAllMagnetic();
          };

          reducedMotion.addEventListener('change', onReducedMotionChange);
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
            reducedMotion.removeEventListener('change', onReducedMotionChange);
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
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
          const injectedBars = new Set();
          const taggedHosts = new Set();
          const pillHosts = new Set();
          const originalPositions = new Map();
          const lastRects = new WeakMap();
          const pendingFrames = new Set();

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

          const cleanupIndicators = () => {
            for (const id of pendingFrames) cancelAnimationFrame(id);
            pendingFrames.clear();
            for (const bar of injectedBars) bar.remove();
            injectedBars.clear();
            for (const host of taggedHosts) host.removeAttribute('data-dsh-ui-motion-ink-active');
            taggedHosts.clear();
            for (const host of pillHosts) host.removeAttribute('data-dsh-ui-motion-pill-active');
            pillHosts.clear();
            for (const [host, prevPos] of originalPositions) {
              if (prevPos) host.style.position = prevPos;
              else host.style.removeProperty('position');
            }
            originalPositions.clear();
          };

          const syncTabInk = (tablist, prevRect) => {
            if (!tablist.isConnected || reducedMotion.matches) return;
            const selected = tablist.querySelector('[role="tab"][aria-selected="true"]');
            if (!(selected instanceof HTMLElement)) return;
            let bar = tablist.querySelector('.dsh-ui-motion-tab-ink');
            if (bar === null) {
              bar = document.createElement('span');
              bar.className = 'dsh-ui-motion-tab-ink';
              bar.setAttribute('aria-hidden', 'true');
              tablist.appendChild(bar);
              injectedBars.add(bar);
              tablist.setAttribute('data-dsh-ui-motion-ink-active', '');
              taggedHosts.add(tablist);
            }
            const raw = relativeRect(tablist, selected);
            // Only write left & width so CSS keeps bottom: -1px and height: 2px.
            const to = { left: raw.left, width: raw.width };
            const from = prevRect || lastRects.get(tablist) || null;
            lastRects.set(tablist, to);
            animateMorphBar(bar, from, to, 'x', 360, reducedMotion.matches);
          };

          const syncSidebarPill = (container, selector, prevRect) => {
            if (!container.isConnected || reducedMotion.matches) return;
            // Clear stale pills in other sidebar containers
            for (const other of [...pillHosts]) {
              if (other === container) continue;
              const stale = other.querySelector('.dsh-ui-motion-sidebar-pill');
              if (stale) { stale.remove(); injectedBars.delete(stale); }
              other.removeAttribute('data-dsh-ui-motion-pill-active');
              pillHosts.delete(other);
            }
            const selected = container.querySelector(selector);
            if (!(selected instanceof HTMLElement)) {
              const stale = container.querySelector('.dsh-ui-motion-sidebar-pill');
              if (stale) { stale.remove(); injectedBars.delete(stale); }
              container.removeAttribute('data-dsh-ui-motion-pill-active');
              pillHosts.delete(container);
              return;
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
              injectedBars.add(bar);
              container.setAttribute('data-dsh-ui-motion-pill-active', '');
              pillHosts.add(container);
            }
            const raw = relativeRect(container, selected);
            const to = { left: 2, top: raw.top + 6, width: 3, height: Math.max(12, raw.height - 12) };
            const from = prevRect || lastRects.get(container) || null;
            lastRects.set(container, to);
            animateMorphBar(bar, from, to, 'y', 340, reducedMotion.matches);
          };

          const onNavigate = (event) => {
            if (reducedMotion.matches || !(event.target instanceof Element)) return;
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
                  : lastRects.get(tablist);
                const id = requestAnimationFrame(() => {
                  pendingFrames.delete(id);
                  syncTabInk(tablist, prev);
                });
                pendingFrames.add(id);
              }
              return;
            }
            const sessionRow = event.target.closest('[role="treeitem"][data-row-key^="session:"]');
            if (sessionRow !== null && sessionRow.parentElement) {
              const host = sessionRow.parentElement;
              const current = host.querySelector('[role="treeitem"][data-row-key^="session:"][aria-selected="true"]');
              const prev = current instanceof HTMLElement
                ? (() => { const r = relativeRect(host, current); return { left: 2, top: r.top + 6, width: 3, height: Math.max(12, r.height - 12) }; })()
                : lastRects.get(host);
              const id = requestAnimationFrame(() => {
                pendingFrames.delete(id);
                syncSidebarPill(host, '[role="treeitem"][data-row-key^="session:"][aria-selected="true"]', prev);
              });
              pendingFrames.add(id);
            }
          };

          const onReducedMotionChange = () => {
            if (reducedMotion.matches) cleanupIndicators();
          };
          reducedMotion.addEventListener('change', onReducedMotionChange);
          window.addEventListener('click', onNavigate, true);
          window.addEventListener('keydown', onNavigate, true);
          return () => {
            reducedMotion.removeEventListener('change', onReducedMotionChange);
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
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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
          let popover = null;
          let pixels = [];
          let transitionRelease = 0;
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
            dot.setAttribute('width', '1.35');
            dot.setAttribute('height', '1.35');
            dot.setAttribute('rx', '0.2');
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
            renderPixels(Math.min(1, Math.max(0, pixelMotion.position)));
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
            const elapsed = Math.min(0.05, Math.max(0, (timestamp - motion.lastTime) / 1000)) * timeScale();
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
          button.setAttribute('data-mode', mode);
          button.innerHTML = [
            '<span class="dsh-ui-motion-dial__track" aria-hidden="true">',
            '<svg class="dsh-ui-motion-dial__stars" viewBox="0 0 76 34">',
            '<rect x="46" y="8" width="1.6" height="1.6" rx="0.3"/>',
            '<rect x="58" y="12" width="1.8" height="1.8" rx="0.3"/>',
            '<rect x="50" y="21" width="1.4" height="1.4" rx="0.3"/>',
            '<rect x="63" y="23" width="1.6" height="1.6" rx="0.3"/>',
            '</svg>',
            '<span class="dsh-ui-motion-dial__thumb">',
            '<svg class="dsh-ui-motion-dial__pixels" viewBox="0 0 24 24"></svg>',
            '</span>',
            '</span>',
            '<span class="dsh-ui-motion-dial__tip" aria-hidden="true"></span>',
          ].join('');
          pixels = createPixels(button.querySelector('.dsh-ui-motion-dial__pixels'));
          thumb = button.querySelector('.dsh-ui-motion-dial__thumb');
          const tip = button.querySelector('.dsh-ui-motion-dial__tip');

          const scheduleFenceRelease = (frames = 2) => {
            const ticket = ++transitionRelease;
            const release = () => {
              if (ticket === transitionRelease) {
                html.removeAttribute('data-dsh-ui-motion-theme-switching');
              }
            };
            if (frames <= 1) {
              requestAnimationFrame(release);
            } else {
              requestAnimationFrame(() => requestAnimationFrame(release));
            }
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
            if (clearFence) {
              transitionRelease += 1;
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
            const light = mode === 'light';
            button.setAttribute('aria-label', i18n.t('dialAriaLabel'));
            button.title = light ? i18n.t('dialTitleLight') : i18n.t('dialTitleDark');
            tip.textContent = light ? i18n.t('dialTipLight') : i18n.t('dialTipDark');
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
              if (!animate || reducedMotion.matches || document.hidden) {
                settleMotion();
              } else if (!motion.frameId) {
                motion.lastTime = performance.now();
                motion.frameId = requestAnimationFrame(animateMotion);
              }
            };

            const canRadial = radial
              && animate
              && typeof document.startViewTransition === 'function'
              && !reducedMotion.matches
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
              const duration = Math.round(480 / timeScale());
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
            if (popover === null) return;
            const prefs = prefsStore.get();
            for (const radio of popover.querySelectorAll('[role="radio"][data-motion-theme]')) {
              radio.setAttribute('aria-checked', String(radio.dataset.motionTheme === prefs.motionTheme));
            }
            const lightSection = popover.querySelector('[data-light-section]');
            if (lightSection) {
              lightSection.hidden = prefs.motionTheme !== 'immersive';
            }
            for (const radio of popover.querySelectorAll('[role="radio"][data-light-level]')) {
              radio.setAttribute('aria-checked', String(radio.dataset.lightLevel === prefs.lightLevel));
            }
            for (const sw of popover.querySelectorAll('[role="switch"][data-pref]')) {
              const key = sw.dataset.pref;
              sw.setAttribute('aria-checked', String(Boolean(prefs[key])));
            }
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
            }
          };

          const onWindowBlur = () => closePopover(false);

          const openPopover = () => {
            if (popover !== null) {
              closePopover(false);
              return;
            }
            const panel = document.createElement('div');
            panel.className = 'dsh-ui-motion-popover';
            panel.setAttribute('role', 'dialog');
            panel.setAttribute('aria-label', i18n.t('popoverAriaLabel'));
            panel.style.setProperty('--dsh-ui-motion-dial-right', computeDialRight());
            panel.innerHTML = [
              `<div class="dsh-ui-motion-popover__title">${i18n.t('popoverTitle')}</div>`,
              `<div class="dsh-ui-motion-popover__section">`,
              `<div class="dsh-ui-motion-popover__label">${i18n.t('themeLabel')}</div>`,
              `<div class="dsh-ui-motion-popover__segmented" role="radiogroup" data-pref-group="motionTheme" aria-label="${i18n.t('themeLabel')}">`,
              `<button type="button" class="dsh-ui-motion-popover__seg" role="radio" data-motion-theme="classic">${i18n.t('themeClassic')}</button>`,
              `<button type="button" class="dsh-ui-motion-popover__seg" role="radio" data-motion-theme="immersive">${i18n.t('themeImmersive')}</button>`,
              `</div>`,
              `</div>`,
              `<div class="dsh-ui-motion-popover__section" data-light-section>`,
              `<div class="dsh-ui-motion-popover__label">${i18n.t('lightLevelLabel')}</div>`,
              `<div class="dsh-ui-motion-popover__segmented" role="radiogroup" data-pref-group="lightLevel" aria-label="${i18n.t('lightLevelLabel')}">`,
              `<button type="button" class="dsh-ui-motion-popover__seg" role="radio" data-light-level="weak">${i18n.t('lightWeak')}</button>`,
              `<button type="button" class="dsh-ui-motion-popover__seg" role="radio" data-light-level="balanced">${i18n.t('lightBalanced')}</button>`,
              `<button type="button" class="dsh-ui-motion-popover__seg" role="radio" data-light-level="strong">${i18n.t('lightStrong')}</button>`,
              `</div>`,
              `</div>`,
              `<div class="dsh-ui-motion-popover__divider" aria-hidden="true"></div>`,
              `<button type="button" class="dsh-ui-motion-popover__row" role="switch" data-pref="tactileSound"><span>${i18n.t('toggleTactileSound')}</span><span class="dsh-ui-motion-popover__pill" aria-hidden="true"></span></button>`,
              `<button type="button" class="dsh-ui-motion-popover__row" role="switch" data-pref="followSystem"><span>${i18n.t('toggleFollowSystem')}</span><span class="dsh-ui-motion-popover__pill" aria-hidden="true"></span></button>`,
            ].join('');

            panel.addEventListener('click', (event) => {
              if (!(event.target instanceof Element)) return;
              const themeRadio = event.target.closest('[role="radio"][data-motion-theme]');
              if (themeRadio !== null) {
                const nextTheme = themeRadio.dataset.motionTheme;
                if (nextTheme !== prefsStore.get().motionTheme) {
                  prefsStore.update({ motionTheme: nextTheme });
                  sound.playTick();
                }
                return;
              }
              const levelRadio = event.target.closest('[role="radio"][data-light-level]');
              if (levelRadio !== null) {
                const nextLevel = levelRadio.dataset.lightLevel;
                if (nextLevel !== prefsStore.get().lightLevel) {
                  prefsStore.update({ lightLevel: nextLevel });
                  sound.playTick();
                }
                return;
              }
              const sw = event.target.closest('[role="switch"][data-pref]');
              if (sw !== null && !sw.disabled) {
                const key = sw.dataset.pref;
                const nextVal = !prefsStore.get()[key];
                prefsStore.update({ [key]: nextVal });
                sound.playTick();
                if (key === 'followSystem' && nextVal) {
                  applyMode(systemDarkMedia.matches ? 'dark' : 'light', { animate: true, save: false, radial: false });
                }
              }
            });

            panel.addEventListener('keydown', (event) => {
              if (!(event.target instanceof Element)) return;
              const step = event.key === 'ArrowRight' || event.key === 'ArrowDown'
                ? 1
                : (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0);
              if (step === 0) return;
              const group = event.target.closest('[role="radiogroup"][data-pref-group]');
              if (group === null) return;
              const radios = [...group.querySelectorAll('[role="radio"]')];
              const idx = radios.indexOf(event.target.closest('[role="radio"]'));
              if (idx === -1 || radios.length === 0) return;
              event.preventDefault();
              const nextRadio = radios[(idx + step + radios.length) % radios.length];
              const groupKey = group.dataset.prefGroup;
              const nextVal = groupKey === 'motionTheme'
                ? nextRadio.dataset.motionTheme
                : nextRadio.dataset.lightLevel;
              prefsStore.update({ [groupKey]: nextVal });
              nextRadio.focus();
              sound.playTick();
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
            if (reducedMotion.matches) {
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
            html.style.setProperty('--dsh-ui-motion-wco-right', `${wcoRight}px`);
            button.style.setProperty('--dsh-ui-motion-dial-right', dialRight);
            if (popover !== null) popover.style.setProperty('--dsh-ui-motion-dial-right', dialRight);
          };
          const schedulePlacement = () => {
            if (placementFrame === 0) placementFrame = requestAnimationFrame(syncPlacement);
          };
          const wco = navigator.windowControlsOverlay;
          const unsubPrefs = prefsStore.subscribe(() => {
            syncPopoverState();
          });
          const refreshLocaleUi = () => {
            syncDialLabels();
            if (popover !== null) {
              closePopover(false);
              openPopover();
            }
          };
          const unsubLocale = i18n.subscribe(refreshLocaleUi);

          syncPlacement();
          renderMotion();
          body.appendChild(button);
          applyMode(mode, { animate: false, save: false, radial: false });
          button.addEventListener('click', onToggle);
          button.addEventListener('contextmenu', onDialContextMenu);
          button.addEventListener('keydown', onDialKeyDown);
          button.addEventListener('pointerenter', syncDialLabels);
          button.addEventListener('focus', syncDialLabels);
          systemDarkMedia.addEventListener('change', onSystemDarkChange);
          reducedMotion.addEventListener('change', onReducedMotionChange);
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
            button.removeEventListener('contextmenu', onDialContextMenu);
            button.removeEventListener('keydown', onDialKeyDown);
            button.removeEventListener('pointerenter', syncDialLabels);
            button.removeEventListener('focus', syncDialLabels);
            observer.disconnect();
            systemDarkMedia.removeEventListener('change', onSystemDarkChange);
            reducedMotion.removeEventListener('change', onReducedMotionChange);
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
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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
              duration: motionMs('--dsh-ui-motion-cinematic', 600),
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

          const canRun = () => !reducedMotion.matches;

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
            disarm();
            window.removeEventListener('click', onClick, true);
            window.removeEventListener('keydown', onKeyDown, true);
            if (pageAnimation !== null) {
              try {
                pageAnimation.cancel();
              } catch {
                // Nothing left to stop during teardown.
              }
            }
          };
        }, 'ui-motion: page transitions');
      },
    };
  },
});
