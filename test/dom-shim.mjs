import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_PATH = path.resolve(__dirname, '..', 'client.js');

function splitTopLevel(input, delimiter) {
  const parts = [];
  let depth = 0;
  let quote = '';
  let start = 0;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '(' || ch === '[') {
      depth += 1;
    } else if (ch === ')' || ch === ']') {
      depth -= 1;
    } else if (depth === 0 && ch === delimiter) {
      parts.push(input.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = input.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

function matchSimple(el, raw) {
  if (!el || el.nodeType !== 1) return false;
  let sel = raw.trim();
  if (!sel || sel === '*') return true;

  // Handle :has(...) and :not(...)
  while (true) {
    const idx = sel.search(/:(not|has)\(/);
    if (idx === -1) break;
    const kind = sel.slice(idx + 1, idx + 4);
    let depth = 0;
    let end = -1;
    for (let i = idx + 5; i < sel.length; i += 1) {
      if (sel[i] === '(') depth += 1;
      else if (sel[i] === ')') {
        if (depth === 0) { end = i; break; }
        depth -= 1;
      }
    }
    if (end === -1) break;
    const inner = sel.slice(idx + 5, end).trim();
    sel = sel.slice(0, idx) + sel.slice(end + 1);
    if (kind === 'not') {
      if (matchSelector(el, inner)) return false;
    } else if (kind === 'has') {
      if (inner.startsWith('>')) {
        const sub = inner.slice(1).trim();
        if (!el.children.some((child) => matchSelector(child, sub))) return false;
      } else if (!el.querySelector(inner)) {
        return false;
      }
    }
  }

  // Handle :disabled pseudo-class
  if (/:disabled\b/.test(sel)) {
    if (!el.disabled && !el.hasAttribute('disabled')) return false;
    sel = sel.replace(/:disabled\b/g, '');
  }

  // Extract attribute selectors [...]
  const attrRegex = /\[([^\]=~*^$|]+)(?:([*^$|]?=)["']?([^"'\]]*)["']?)?\]/g;
  let match;
  while ((match = attrRegex.exec(sel)) !== null) {
    const [, name, op, expected] = match;
    if (!op) {
      if (!el.hasAttribute(name)) return false;
    } else {
      const actual = el.getAttribute(name);
      if (actual === null) return false;
      if (op === '=' && actual !== expected) return false;
      if (op === '*=' && !actual.includes(expected)) return false;
      if (op === '^=' && !actual.startsWith(expected)) return false;
      if (op === '$=' && !actual.endsWith(expected)) return false;
    }
  }
  sel = sel.replace(attrRegex, '');

  // Extract classes and tag
  const tokens = sel.match(/(?:^|[.#])[A-Za-z0-9_-]+/g) || [];
  for (const token of tokens) {
    if (token.startsWith('.')) {
      if (!el.classList.contains(token.slice(1))) return false;
    } else if (token.startsWith('#')) {
      if (el.getAttribute('id') !== token.slice(1)) return false;
    } else if (el.tagName.toLowerCase() !== token.toLowerCase()) {
      return false;
    }
  }
  return true;
}

function matchChain(el, selector) {
  // Parse combinators (' ' and '>')
  const tokens = [];
  let buf = '';
  let depth = 0;
  let quote = '';
  for (let i = 0; i < selector.length; i += 1) {
    const ch = selector[i];
    if (quote) {
      buf += ch;
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; buf += ch; continue; }
    if (ch === '(' || ch === '[') { depth += 1; buf += ch; continue; }
    if (ch === ')' || ch === ']') { depth -= 1; buf += ch; continue; }
    if (depth === 0 && (ch === '>' || ch === ' ')) {
      if (buf.trim()) tokens.push(buf.trim());
      buf = '';
      if (ch === '>') {
        if (tokens[tokens.length - 1] === ' ') tokens[tokens.length - 1] = '>';
        else tokens.push('>');
      } else if (tokens.length > 0 && tokens[tokens.length - 1] !== '>' && tokens[tokens.length - 1] !== ' ') {
        tokens.push(' ');
      }
      continue;
    }
    buf += ch;
  }
  if (buf.trim()) tokens.push(buf.trim());
  while (tokens.length > 0 && (tokens[tokens.length - 1] === ' ' || tokens[tokens.length - 1] === '>')) tokens.pop();
  if (tokens.length === 0) return false;

  const check = (node, idx) => {
    if (!matchSimple(node, tokens[idx])) return false;
    if (idx === 0) return true;
    const comb = tokens[idx - 1];
    const nextIdx = idx - 2;
    if (comb === '>') return node.parentElement ? check(node.parentElement, nextIdx) : false;
    let cur = node.parentElement;
    while (cur) {
      if (check(cur, nextIdx)) return true;
      cur = cur.parentElement;
    }
    return false;
  };
  return check(el, tokens.length - 1);
}

function matchSelector(el, selector) {
  return splitTopLevel(selector, ',').some((part) => matchChain(el, part));
}

function createStyle() {
  const props = new Map();
  const normalize = (name) => name.startsWith('--')
    ? name
    : name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
  const style = {
    setProperty(name, value) {
      props.set(normalize(name), String(value));
    },
    getPropertyValue(name) {
      return props.get(normalize(name)) ?? '';
    },
    removeProperty(name) {
      const key = normalize(name);
      const prev = props.get(key) ?? '';
      props.delete(key);
      return prev;
    },
    _map: props,
  };
  return new Proxy(style, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (typeof prop === 'string') return props.get(normalize(prop)) ?? '';
      return undefined;
    },
    set(target, prop, value) {
      if (prop in target) {
        target[prop] = value;
        return true;
      }
      if (typeof prop === 'string') {
        if (value === '' || value === null || value === undefined) props.delete(normalize(prop));
        else props.set(normalize(prop), String(value));
      }
      return true;
    },
  });
}

function createEmitter() {
  const map = new Map();
  return {
    _listeners: map,
    addEventListener(type, fn, options) {
      const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
      const list = map.get(type) ?? [];
      if (!list.some((item) => item.fn === fn && item.capture === capture)) {
        list.push({ fn, capture });
        map.set(type, list);
      }
    },
    removeEventListener(type, fn, options) {
      const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
      const list = map.get(type);
      if (!list) return;
      const next = list.filter((item) => !(item.fn === fn && item.capture === capture));
      if (next.length === 0) map.delete(type);
      else map.set(type, next);
    },
    _listenerCount(type) {
      if (type) return (map.get(type) ?? []).length;
      let total = 0;
      for (const list of map.values()) total += list.length;
      return total;
    },
  };
}

class MockEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.bubbles = init.bubbles !== false;
    this.cancelable = init.cancelable !== false;
    this.defaultPrevented = false;
    this._stopped = false;
    this._immediateStopped = false;
    this.target = null;
    this.currentTarget = null;
    this.altKey = Boolean(init.altKey);
    this.shiftKey = Boolean(init.shiftKey);
    this.ctrlKey = Boolean(init.ctrlKey);
    this.metaKey = Boolean(init.metaKey);
    this.key = init.key ?? '';
    this.clientX = init.clientX ?? 0;
    this.clientY = init.clientY ?? 0;
    this.button = init.button ?? 0;
  }
  preventDefault() {
    if (this.cancelable) this.defaultPrevented = true;
  }
  stopPropagation() {
    this._stopped = true;
  }
  stopImmediatePropagation() {
    this._stopped = true;
    this._immediateStopped = true;
  }
}

export function createEnv(options = {}) {
  let nowMs = 1000;
  let nextRafId = 1;
  const rafQueue = new Map();
  let rafScheduledTotal = 0;
  let nextTimerId = 1;
  const timers = new Map();
  const activeObservers = new Set();
  const mediaQueries = new Map();
  const animations = [];
  const audioLog = { contexts: [], oscillators: [], gains: [], closed: 0 };

  class MockAudioContext {
    constructor() {
      if (options.audio === 'throw') throw new Error('AudioContext blocked');
      this.state = 'running';
      this.currentTime = 0;
      this.destination = {};
      audioLog.contexts.push(this);
    }
    resume() {
      this.state = 'running';
      return Promise.resolve();
    }
    createOscillator() {
      const osc = {
        type: 'sine',
        initialFreq: null,
        endFreq: null,
        frequency: {
          setValueAtTime(val) { osc.initialFreq = val; },
          exponentialRampToValueAtTime(val) { osc.endFreq = val; },
        },
        connect() { return this; },
        start() { this.started = true; },
        stop() { this.stopped = true; },
      };
      audioLog.oscillators.push(osc);
      return osc;
    }
    createGain() {
      const gain = {
        gain: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() { return this; },
      };
      audioLog.gains.push(gain);
      return gain;
    }
    close() {
      audioLog.closed += 1;
      this.state = 'closed';
      return Promise.resolve();
    }
  }

  const envFlags = {
    reducedMotion: Boolean(options.reducedMotion),
    systemDark: Boolean(options.systemDark),
  };

  function notifyObservers(record) {
    for (const observer of [...activeObservers]) {
      if (!observer._matches(record)) continue;
      observer._pending.push(record);
      if (!observer._scheduled) {
        observer._scheduled = true;
        queueMicrotask(() => {
          observer._scheduled = false;
          if (!activeObservers.has(observer)) {
            observer._pending.length = 0;
            return;
          }
          const batch = observer._pending.splice(0);
          if (batch.length > 0) observer._callback(batch, observer);
        });
      }
    }
  }

  class MockMutationObserver {
    constructor(callback) {
      this._callback = callback;
      this._target = null;
      this._options = null;
      this._pending = [];
      this._scheduled = false;
    }
    observe(target, opts = {}) {
      this._target = target;
      this._options = opts;
      activeObservers.add(this);
    }
    disconnect() {
      activeObservers.delete(this);
      this._pending.length = 0;
      this._target = null;
      this._options = null;
    }
    _matches(record) {
      if (!this._target || !this._options) return false;
      const sameTarget = record.target === this._target;
      const inSubtree = this._options.subtree && this._target.contains(record.target);
      if (!sameTarget && !inSubtree) return false;
      if (record.type === 'childList') return Boolean(this._options.childList);
      if (record.type === 'attributes') {
        if (!this._options.attributes) return false;
        if (Array.isArray(this._options.attributeFilter)) {
          return this._options.attributeFilter.includes(record.attributeName);
        }
        return true;
      }
      return false;
    }
  }

  const windowEmitter = createEmitter();
  const documentEmitter = createEmitter();

  class MockElement {
    constructor(tagName, namespaceURI = 'http://www.w3.org/1999/xhtml') {
      this.nodeType = 1;
      this.tagName = String(tagName).toUpperCase();
      this.namespaceURI = namespaceURI;
      this._attrs = new Map();
      this._children = [];
      this.parentElement = null;
      this._text = '';
      this.style = createStyle();
      this._emitter = createEmitter();
      this._rect = { left: 0, top: 0, width: 120, height: 40, right: 120, bottom: 40 };
      this._rectCalls = 0;
      this.animations = [];
      const self = this;
      this.classList = {
        add(...names) {
          const set = new Set((self.getAttribute('class') || '').split(/\s+/).filter(Boolean));
          for (const n of names) if (n) set.add(n);
          self.setAttribute('class', [...set].join(' '));
        },
        remove(...names) {
          const set = new Set((self.getAttribute('class') || '').split(/\s+/).filter(Boolean));
          for (const n of names) set.delete(n);
          const next = [...set].join(' ');
          if (next) self.setAttribute('class', next);
          else self.removeAttribute('class');
        },
        toggle(name, force) {
          const has = this.contains(name);
          const shouldAdd = force === undefined ? !has : Boolean(force);
          if (shouldAdd) this.add(name);
          else this.remove(name);
          return shouldAdd;
        },
        contains(name) {
          return (self.getAttribute('class') || '').split(/\s+/).includes(name);
        },
      };
      this.dataset = new Proxy({}, {
        get(_, prop) {
          if (typeof prop !== 'string') return undefined;
          const attr = 'data-' + prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
          const val = self.getAttribute(attr);
          return val === null ? undefined : val;
        },
        set(_, prop, value) {
          if (typeof prop === 'string') {
            const attr = 'data-' + prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
            self.setAttribute(attr, String(value));
          }
          return true;
        },
        deleteProperty(_, prop) {
          if (typeof prop === 'string') {
            const attr = 'data-' + prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
            self.removeAttribute(attr);
          }
          return true;
        },
      });
    }
    get children() { return this._children; }
    get firstElementChild() { return this._children[0] ?? null; }
    get nextElementSibling() {
      if (!this.parentElement) return null;
      const idx = this.parentElement._children.indexOf(this);
      return idx >= 0 && idx + 1 < this.parentElement._children.length ? this.parentElement._children[idx + 1] : null;
    }
    get isConnected() {
      let cur = this;
      while (cur) {
        if (cur === doc.documentElement) return true;
        cur = cur.parentElement;
      }
      return false;
    }
    get className() { return this.getAttribute('class') || ''; }
    set className(val) { this.setAttribute('class', String(val)); }
    get id() { return this.getAttribute('id') || ''; }
    set id(val) { this.setAttribute('id', String(val)); }
    get type() { return this.getAttribute('type') || ''; }
    set type(val) { this.setAttribute('type', String(val)); }
    get title() { return this.getAttribute('title') || ''; }
    set title(val) { this.setAttribute('title', String(val)); }
    get lang() { return this.getAttribute('lang') || ''; }
    set lang(val) { this.setAttribute('lang', String(val)); }
    get hidden() { return this.hasAttribute('hidden'); }
    set hidden(val) { this.toggleAttribute('hidden', Boolean(val)); }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(val) { this.toggleAttribute('disabled', Boolean(val)); }
    get textContent() {
      if (this._children.length === 0) return this._text;
      return this._text + this._children.map((c) => c.textContent).join('');
    }
    set textContent(val) {
      this._children.forEach((c) => { c.parentElement = null; });
      this._children.length = 0;
      this._text = String(val ?? '');
      notifyObservers({ type: 'childList', target: this });
    }
    set innerHTML(html) {
      this._children.forEach((c) => { c.parentElement = null; });
      this._children.length = 0;
      this._text = '';
      parseHTMLInto(this, String(html ?? ''), doc);
      notifyObservers({ type: 'childList', target: this });
    }
    getAttribute(name) {
      const val = this._attrs.get(String(name));
      return val === undefined ? null : val;
    }
    setAttribute(name, value) {
      const key = String(name);
      this._attrs.set(key, String(value));
      notifyObservers({ type: 'attributes', target: this, attributeName: key });
    }
    removeAttribute(name) {
      const key = String(name);
      if (this._attrs.delete(key)) {
        notifyObservers({ type: 'attributes', target: this, attributeName: key });
      }
    }
    hasAttribute(name) { return this._attrs.has(String(name)); }
    toggleAttribute(name, force) {
      const has = this.hasAttribute(name);
      const next = force === undefined ? !has : Boolean(force);
      if (next) this.setAttribute(name, '');
      else this.removeAttribute(name);
      return next;
    }
    appendChild(child) {
      if (child.parentElement) child.parentElement.removeChild(child);
      child.parentElement = this;
      this._children.push(child);
      notifyObservers({ type: 'childList', target: this, addedNodes: [child] });
      return child;
    }
    removeChild(child) {
      const idx = this._children.indexOf(child);
      if (idx !== -1) {
        this._children.splice(idx, 1);
        child.parentElement = null;
        notifyObservers({ type: 'childList', target: this, removedNodes: [child] });
      }
      return child;
    }
    remove() {
      if (this.parentElement) this.parentElement.removeChild(this);
    }
    contains(other) {
      let cur = other;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentElement;
      }
      return false;
    }
    matches(selector) { return matchSelector(this, selector); }
    closest(selector) {
      let cur = this;
      while (cur) {
        if (cur.matches(selector)) return cur;
        cur = cur.parentElement;
      }
      return null;
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] ?? null;
    }
    querySelectorAll(selector) {
      const found = [];
      const walk = (node) => {
        for (const child of node._children) {
          if (child.matches(selector)) found.push(child);
          walk(child);
        }
      };
      walk(this);
      return found;
    }
    getBoundingClientRect() {
      this._rectCalls += 1;
      if (!this.isConnected || this.hidden || this.style.display === 'none') {
        return { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };
      }
      return { ...this._rect };
    }
    focus() {
      doc.activeElement = this;
    }
    click(init = {}) {
      const event = new MockEvent('click', init);
      this.dispatchEvent(event);
      return event;
    }
    addEventListener(type, fn, opts) { this._emitter.addEventListener(type, fn, opts); }
    removeEventListener(type, fn, opts) { this._emitter.removeEventListener(type, fn, opts); }
    dispatchEvent(event) {
      event.target = this;
      const chain = [];
      let cur = this;
      while (cur) {
        chain.push(cur);
        cur = cur.parentElement;
      }
      const invoke = (emitter, host, capture) => {
        const list = [...(emitter._listeners.get(event.type) ?? [])];
        for (const entry of list) {
          if (entry.capture !== capture) continue;
          event.currentTarget = host;
          entry.fn(event);
          if (event._immediateStopped) return;
        }
      };
      // Capture phase: window -> document -> ancestors -> target
      invoke(windowEmitter, win, true);
      if (event._stopped) return !event.defaultPrevented;
      invoke(documentEmitter, doc, true);
      if (event._stopped) return !event.defaultPrevented;
      for (let i = chain.length - 1; i >= 0; i -= 1) {
        invoke(chain[i]._emitter, chain[i], true);
        if (event._stopped) return !event.defaultPrevented;
      }
      // Bubble phase: target -> ancestors -> document -> window
      for (let i = 0; i < chain.length; i += 1) {
        invoke(chain[i]._emitter, chain[i], false);
        if (event._stopped || !event.bubbles) return !event.defaultPrevented;
      }
      invoke(documentEmitter, doc, false);
      if (event._stopped) return !event.defaultPrevented;
      invoke(windowEmitter, win, false);
      return !event.defaultPrevented;
    }
    animate(keyframes, animOptions = {}) {
      let resolveFinished;
      const finished = new Promise((resolve) => { resolveFinished = resolve; });
      const anim = {
        target: this,
        keyframes,
        options: animOptions,
        cancelled: false,
        finished,
        cancel() {
          this.cancelled = true;
          resolveFinished();
        },
        finish() {
          resolveFinished();
        },
      };
      this.animations.push(anim);
      animations.push(anim);
      return anim;
    }
  }

  class MockHTMLElement extends MockElement {}
  class MockSVGElement extends MockElement {}

  function parseHTMLInto(parent, html, documentObj) {
    const tokenRegex = /<\/([A-Za-z0-9-]+)\s*>|<([A-Za-z0-9-]+)([^>]*?)(\/?)>|([^<]+)/g;
    const stack = [parent];
    let m;
    while ((m = tokenRegex.exec(html)) !== null) {
      const [, closeTag, openTag, rawAttrs, selfClose, text] = m;
      if (closeTag) {
        if (stack.length > 1) stack.pop();
      } else if (openTag) {
        const currentParent = stack[stack.length - 1];
        const isSvg = openTag.toLowerCase() === 'svg' || currentParent.namespaceURI === 'http://www.w3.org/2000/svg';
        const el = isSvg
          ? documentObj.createElementNS('http://www.w3.org/2000/svg', openTag)
          : documentObj.createElement(openTag);
        const attrRegex = /([A-Za-z0-9_:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
        let am;
        while ((am = attrRegex.exec(rawAttrs)) !== null) {
          const [, k, v1, v2, v3] = am;
          el.setAttribute(k, v1 ?? v2 ?? v3 ?? '');
        }
        currentParent.appendChild(el);
        const voidTag = /^(input|br|hr|img|meta|link)$/i.test(openTag);
        if (!selfClose && !voidTag) stack.push(el);
      } else if (text && text.trim()) {
        stack[stack.length - 1]._text += text;
      }
    }
  }

  const doc = {
    documentElement: null,
    head: null,
    body: null,
    hidden: false,
    activeElement: null,
    createElement(tag) { return new MockHTMLElement(tag); },
    createElementNS(ns, tag) { return ns === 'http://www.w3.org/2000/svg' ? new MockSVGElement(tag, ns) : new MockHTMLElement(tag, ns); },
    querySelector(sel) { return doc.documentElement.querySelector(sel); },
    querySelectorAll(sel) { return doc.documentElement.querySelectorAll(sel); },
    addEventListener: documentEmitter.addEventListener,
    removeEventListener: documentEmitter.removeEventListener,
    dispatchEvent(event) {
      event.target = doc;
      for (const capture of [true, false]) {
        const list = [...(documentEmitter._listeners.get(event.type) ?? [])];
        for (const entry of list) {
          if (entry.capture !== capture) continue;
          event.currentTarget = doc;
          entry.fn(event);
          if (event._immediateStopped) return !event.defaultPrevented;
        }
      }
      return !event.defaultPrevented;
    },
  };
  doc.documentElement = new MockHTMLElement('html');
  if (options.lang) doc.documentElement.setAttribute('lang', options.lang);
  doc.head = new MockHTMLElement('head');
  doc.body = new MockHTMLElement('body');
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);
  if (options.dark) doc.body.setAttribute('data-ds-dark-theme', '');
  if (typeof options.startViewTransition === 'function') {
    doc.startViewTransition = options.startViewTransition;
  }

  const storageMap = options.storage instanceof Map ? options.storage : new Map();
  const localStorage = options.storage === 'throw'
    ? {
        getItem() { throw new Error('SecurityError'); },
        setItem() { throw new Error('SecurityError'); },
        removeItem() { throw new Error('SecurityError'); },
      }
    : {
        getItem(k) { return storageMap.has(k) ? storageMap.get(k) : null; },
        setItem(k, v) { storageMap.set(String(k), String(v)); },
        removeItem(k) { storageMap.delete(String(k)); },
      };

  const wcoEmitter = createEmitter();
  let wcoState = options.wco ? { ...options.wco } : null;
  const navigatorObj = {
    language: options.lang ?? 'en-US',
    platform: options.platform ?? 'Win32',
    userAgent: options.platform === 'MacIntel' ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)' : 'Mozilla/5.0 (Windows NT 10.0)',
    userAgentData: { platform: options.platform === 'MacIntel' ? 'macOS' : 'Windows' },
  };
  if (wcoState !== null) {
    navigatorObj.windowControlsOverlay = {
      get visible() { return Boolean(wcoState.visible); },
      getTitlebarAreaRect() { return { ...wcoState.rect }; },
      addEventListener: wcoEmitter.addEventListener,
      removeEventListener: wcoEmitter.removeEventListener,
      _setState(next) {
        wcoState = { ...wcoState, ...next };
        const evt = new MockEvent('geometrychange', { bubbles: false });
        for (const entry of [...(wcoEmitter._listeners.get('geometrychange') ?? [])]) entry.fn(evt);
      },
      _listenerCount() { return wcoEmitter._listenerCount(); },
    };
  }

  function matchMedia(query) {
    let mql = mediaQueries.get(query);
    if (!mql) {
      const emitter = createEmitter();
      mql = {
        media: query,
        get matches() {
          if (query.includes('prefers-reduced-motion: reduce')) return envFlags.reducedMotion;
          if (query.includes('prefers-color-scheme: dark')) return envFlags.systemDark;
          return false;
        },
        addEventListener: emitter.addEventListener,
        removeEventListener: emitter.removeEventListener,
        _emitter: emitter,
      };
      mediaQueries.set(query, mql);
    }
    return mql;
  }

  let loadedModule = null;
  const win = {
    document: doc,
    navigator: navigatorObj,
    localStorage,
    AudioContext: options.audio === 'none' ? undefined : MockAudioContext,
    innerWidth: options.innerWidth ?? 1280,
    innerHeight: options.innerHeight ?? 800,
    performance: { now: () => nowMs },
    Element: MockElement,
    HTMLElement: MockHTMLElement,
    SVGElement: MockSVGElement,
    Event: MockEvent,
    MutationObserver: MockMutationObserver,
    matchMedia,
    getComputedStyle(el) {
      return {
        getPropertyValue(name) {
          if (el === doc.documentElement) {
            const preset = doc.documentElement.getAttribute('data-dsh-ui-motion-preset');
            const snappy = preset === 'snappy';
            const tokens = {
              '--dsh-ui-motion-expand': snappy ? '300ms' : '520ms',
              '--dsh-ui-motion-base': snappy ? '150ms' : '240ms',
              '--dsh-ui-motion-cinematic': snappy ? '330ms' : '600ms',
            };
            return tokens[name] ?? '';
          }
          return el.style.getPropertyValue(name) || '0px';
        },
        get marginTop() { return el.style.getPropertyValue('margin-top') || '0px'; },
        get rowGap() { return el.style.getPropertyValue('row-gap') || '0px'; },
      };
    },
    requestAnimationFrame(cb) {
      const id = nextRafId++;
      rafScheduledTotal += 1;
      rafQueue.set(id, cb);
      return id;
    },
    cancelAnimationFrame(id) {
      rafQueue.delete(id);
    },
    setTimeout(cb, delay = 0) {
      const id = nextTimerId++;
      timers.set(id, { cb, at: nowMs + delay });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    queueMicrotask,
    addEventListener: windowEmitter.addEventListener,
    removeEventListener: windowEmitter.removeEventListener,
    dispatchEvent(event) {
      event.target = win;
      for (const capture of [true, false]) {
        const list = [...(windowEmitter._listeners.get(event.type) ?? [])];
        for (const entry of list) {
          if (entry.capture !== capture) continue;
          event.currentTarget = win;
          entry.fn(event);
          if (event._immediateStopped) return !event.defaultPrevented;
        }
      }
      return !event.defaultPrevented;
    },
    __ModuleLoader__: {
      load(mod) {
        loadedModule = mod;
      },
    },
  };
  win.window = win;
  win.globalThis = win;

  const disposers = [];
  let currentDshLocale = options.dshLocale ?? null;
  const localeDicts = new Map();
  const localeChangeListeners = new Set();

  const dshLocaleService = currentDshLocale === null ? null : {
    register(ns, dict) {
      localeDicts.set(ns, dict);
      return () => localeDicts.delete(ns);
    },
    bind(ns) {
      return (key) => {
        const dict = localeDicts.get(ns);
        const langKey = /^zh\b/i.test(currentDshLocale || '') ? 'zh' : 'en';
        return dict?.[langKey]?.[key] ?? key;
      };
    },
    get current() { return currentDshLocale; },
  };

  function setDshLocale(nextLocale) {
    currentDshLocale = nextLocale;
    for (const fn of [...localeChangeListeners]) fn(nextLocale);
  }

  function runPlugin() {
    const source = fs.readFileSync(CLIENT_PATH, 'utf8');
    vm.runInNewContext(source, {
      window: win,
      document: doc,
      navigator: navigatorObj,
      performance: win.performance,
      MutationObserver: MockMutationObserver,
      Element: MockElement,
      HTMLElement: MockHTMLElement,
      SVGElement: MockSVGElement,
      getComputedStyle: win.getComputedStyle,
      requestAnimationFrame: win.requestAnimationFrame,
      cancelAnimationFrame: win.cancelAnimationFrame,
      setTimeout: win.setTimeout,
      clearTimeout: win.clearTimeout,
      queueMicrotask,
      Math,
      Number,
      String,
      Boolean,
      Array,
      Object,
      Map,
      Set,
      WeakMap,
      WeakSet,
      Promise,
      JSON,
      parseFloat,
      Error,
    }, { filename: CLIENT_PATH });
    const plugin = loadedModule.factory();
    const ctx = {
      effect(fn) {
        const dispose = fn();
        if (typeof dispose === 'function') disposers.push(dispose);
      },
      get(key) {
        return key === 'locale' ? dshLocaleService : undefined;
      },
      inject(deps, fn) {
        if (dshLocaleService && Array.isArray(deps) && deps.includes('locale')) {
          fn({
            locale: dshLocaleService,
            get(key) { return key === 'locale' ? dshLocaleService : undefined; },
            effect: ctx.effect,
            on(event, cb) {
              if (event === 'locale/change' || event === 'locale') {
                localeChangeListeners.add(cb);
                const dispose = () => localeChangeListeners.delete(cb);
                disposers.push(dispose);
                return dispose;
              }
              return () => {};
            },
          });
        }
      },
    };
    plugin.apply(ctx);
    return plugin;
  }

  function flushRaf(frames = 1, stepMs = 16) {
    let executed = 0;
    for (let i = 0; i < frames; i += 1) {
      if (rafQueue.size === 0) break;
      nowMs += stepMs;
      const batch = [...rafQueue.entries()];
      rafQueue.clear();
      for (const [, cb] of batch) {
        executed += 1;
        cb(nowMs);
      }
    }
    return executed;
  }

  function advanceTimers(ms) {
    nowMs += ms;
    for (const [id, entry] of [...timers.entries()]) {
      if (entry.at <= nowMs) {
        timers.delete(id);
        entry.cb();
      }
    }
  }

  function triggerMedia(query, matches) {
    if (query.includes('prefers-reduced-motion: reduce')) envFlags.reducedMotion = matches;
    if (query.includes('prefers-color-scheme: dark')) envFlags.systemDark = matches;
    const mql = mediaQueries.get(query);
    if (!mql) return;
    const evt = new MockEvent('change', { bubbles: false });
    evt.matches = matches;
    for (const entry of [...(mql._emitter._listeners.get('change') ?? [])]) entry.fn(evt);
  }

  function teardown() {
    while (disposers.length > 0) {
      const dispose = disposers.pop();
      dispose();
    }
  }

  return {
    window: win,
    document: doc,
    navigator: navigatorObj,
    Event: MockEvent,
    storageMap,
    animations,
    audioLog,
    activeObservers,
    rafQueue,
    timers,
    windowEmitter,
    documentEmitter,
    get rafScheduledTotal() { return rafScheduledTotal; },
    resetRafTotal() { rafScheduledTotal = 0; },
    runPlugin,
    setDshLocale,
    flushRaf,
    advanceTimers,
    triggerMedia,
    teardown,
  };
}
