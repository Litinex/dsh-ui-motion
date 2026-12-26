const get = (id) => document.getElementById(id);
const isChinese = () => document.documentElement.lang.startsWith('zh');
const translate = (en, zh) => isChinese() ? zh : en;
const dial = () => document.querySelector('.dsh-ui-motion-dial');
const panel = get('main-panel');
const message = document.querySelector('#composer-card textarea');
const activity = [];
const labels = [...document.querySelectorAll('[data-zh]')].map((node) => [node, node.textContent]);
let streamTimer = 0;
let showingIntro = true;
let noticeTimer;

function logEvent(text) {
  activity.push(text);
  if (activity.length > 14) activity.shift();
  get('log').textContent = activity.map((line) => '> ' + line).join('\n');
}

function notify(text) {
  const notice = get('notice');
  notice.textContent = text;
  notice.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 1800);
}

function updatePluginLabel() {
  get('btn-toggle-plugin').textContent = disposers.length
    ? translate('Disable plugin', '停用插件') : translate('Enable plugin', '启用插件');
}

function localize() {
  for (const [node, english] of labels) node.textContent = translate(english, node.dataset.zh);
  message.placeholder = translate('Write a demo message…', '输入一条消息，体验本地模拟回复…');
  message.setAttribute('aria-label', translate('Demo message', '演示消息'));
  get('btn-send-label').textContent = streamTimer ? translate('Stop', '停止') : translate('Send', '发送');
  if (showingIntro) get('stream-output').textContent = translate(
    'The dial uses two springs. Switch themes to see the slider and its 21 pixels move at different speeds.',
    '拨盘由两组弹簧驱动。切换主题，观察滑块和 21 颗像素如何以不同的速度移动。'
  );
  get('hud-fps').textContent = translate('Model', '示意');
  updatePluginLabel();
  for (const [id, en, zh] of [
    ['show-nav', 'Sessions', '会话列表'], ['show-inspector', 'Motion inspector', '动效监视器'],
    ['focus-view', 'Focus mode', '专注模式'], ['copy-code', 'Copy code', '复制代码'], ['btn-add', 'Add', '添加'],
    ['hud-canvas', 'Thumb and pixel spring response', '滑块和像素的弹簧响应'],
  ]) get(id).setAttribute('aria-label', translate(en, zh));
  document.querySelector('nav').setAttribute('aria-label', translate('Workspace', '工作区'));
  document.querySelector('[role="tablist"]').setAttribute('aria-label', translate('Session', '会话'));
  document.querySelector('.tools [data-preferences]').setAttribute('aria-label', translate('Preferences', '动效偏好'));
}

if (navigator.language.startsWith('zh')) document.documentElement.lang = 'zh-CN';
mountPreview();
localize();
logEvent(translate('UI Motion loaded locally', '界面动效已在本地加载'));

// Use the actual plugin controls so a preview and a title bar click share one path.
const scene = get('switch-scene');
scene.addEventListener('click', () => dial()?.click());
document.querySelectorAll('[data-switch]').forEach((button) => {
  button.addEventListener('click', () => dial()?.click());
});
document.querySelectorAll('[data-preferences]').forEach((button) => {
  button.addEventListener('click', () => dial()?.dispatchEvent(new Event('contextmenu', { bubbles: true, cancelable: true })));
});
const slowMoBtn = get('btn-slowmo');
slowMoBtn.addEventListener('click', () => {
  const next = slowMoBtn.getAttribute('aria-pressed') !== 'true';
  slowMoBtn.setAttribute('aria-pressed', String(next));
  window.__DSH_UI_MOTION_TIME_SCALE__ = next ? 0.25 : 1;
  logEvent(translate('Playback speed', '播放速度') + ' ×' + window.__DSH_UI_MOTION_TIME_SCALE__);
});

// The initial plot shows ideal step responses. On interaction, replace it with DOM samples.
const canvas = get('hud-canvas');
const ctx2d = canvas.getContext('2d');
const fpsEl = get('hud-fps');
const peakEl = get('hud-peak');
let hudRaf = 0;

function springResponse(seconds, frequency, damping) {
  const decay = frequency * damping;
  const rate = frequency * Math.sqrt(1 - damping ** 2);
  return 1 - Math.exp(-decay * seconds) * (Math.cos(rate * seconds) + decay / rate * Math.sin(rate * seconds));
}

function plotSeries(samples, key, color) {
  const width = canvas.width;
  const height = canvas.height;
  ctx2d.strokeStyle = color;
  ctx2d.lineWidth = 4;
  ctx2d.lineJoin = 'round';
  ctx2d.beginPath();
  samples.forEach((sample, index) => {
    const x = sample.time * width;
    const y = height - 16 - sample[key] * (height - 38);
    if (index === 0) ctx2d.moveTo(x, y);
    else ctx2d.lineTo(x, y);
  });
  ctx2d.stroke();
}

function drawHud(samples) {
  ctx2d.clearRect(0, 0, canvas.width, canvas.height);
  plotSeries(samples, 'pixel', '#ee9234');
  plotSeries(samples, 'thumb', '#407ff6');
}

function showModel() {
  cancelAnimationFrame(hudRaf);
  hudRaf = 0;
  fpsEl.textContent = translate('Model', '示意');
  peakEl.textContent = '';
  drawHud(Array.from({ length: 121 }, (_, i) => {
    const time = i / 120;
    return { time, thumb: springResponse(time * 0.62, 18, 0.86), pixel: springResponse(time * 0.62, 10, 0.92) };
  }));
}

function pixelPosition(rect) {
  const match = rect.getAttribute('transform').match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);
  return { x: Number(match[1]), y: Number(match[2]) };
}

function startTelemetry(button) {
  if (hudRaf) cancelAnimationFrame(hudRaf);
  const thumb = button.querySelector('.dsh-ui-motion-dial__thumb');
  const pixels = button.querySelectorAll('.dsh-ui-motion-dial__pixels rect');
  const pixel = pixels[pixels.length - 1];
  const origin = pixelPosition(pixel);
  const samples = [];
  const start = performance.now();
  const dialMs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dsh-ui-motion-dial')) || 560;
  const duration = 1000 * (dialMs / 560) / (window.__DSH_UI_MOTION_TIME_SCALE__ || 1);
  const toLight = button.dataset.mode === 'light';
  let distance = 0;
  let peak = 0;
  logEvent(toLight ? translate('Switch to light', '切换到浅色') : translate('Switch to dark', '切换到深色'));

  function sample(now) {
    const elapsed = Math.max(0, now - start);
    const position = parseFloat(thumb.style.transform.split('(')[1]) / 36.48;
    const progress = toLight ? position : 1 - position;
    const point = pixelPosition(pixel);
    const travel = Math.hypot(point.x - origin.x, point.y - origin.y);
    distance = Math.max(distance, travel);
    peak = Math.max(peak, progress);
    samples.push({ time: Math.min(1, elapsed / duration), thumb: progress, travel });
    // Normalize the measured pixel path against its observed travel, including partial toggles.
    for (const item of samples) item.pixel = distance ? item.travel / distance : 0;
    drawHud(samples);
    if (elapsed < duration) {
      fpsEl.textContent = translate('Live', '实时');
      hudRaf = requestAnimationFrame(sample);
    } else {
      hudRaf = 0;
      fpsEl.textContent = translate('Recorded', '已采样');
      peakEl.textContent = translate('Thumb peak ', '滑块峰值 ') + peak.toFixed(3) +
        ' · ' + Math.round((samples.length - 1) * 1000 / elapsed) + ' FPS';
    }
  }
  hudRaf = requestAnimationFrame(sample);
}

function mountPreview() {
  mountPlugin();
  const button = dial();
  let mode = button.dataset.mode;
  // The committed mode covers manual, host and OS changes, including deferred view transitions.
  const observer = new MutationObserver(() => {
    if (mode === button.dataset.mode) return;
    mode = button.dataset.mode;
    if (!document.documentElement.hasAttribute('data-dsh-ui-motion-reduced')) startTelemetry(button);
  });
  observer.observe(button, { attributes: true, attributeFilter: ['data-mode'] });
  const reduction = new MutationObserver(() => {
    if (document.documentElement.hasAttribute('data-dsh-ui-motion-reduced') && hudRaf) showModel();
  });
  reduction.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dsh-ui-motion-reduced'] });
  disposers.push(() => reduction.disconnect());
  disposers.push(() => observer.disconnect());
}
showModel();

// Narrow screens use a single drawer at a time.
const drawerButtons = [get('show-nav'), get('show-inspector')];
function setDrawer(id) {
  if (id) document.body.dataset.drawer = id;
  else delete document.body.dataset.drawer;
  for (const button of drawerButtons) {
    button.setAttribute('aria-expanded', String(button.getAttribute('aria-controls') === id));
  }
  panel.inert = Boolean(id);
  get('sidebar').inert = id === 'inspector';
}
for (const button of drawerButtons) {
  button.addEventListener('click', () => {
    const id = button.getAttribute('aria-controls');
    setDrawer(document.body.dataset.drawer === id ? null : id);
  });
}
document.querySelector('.scrim').addEventListener('click', () => setDrawer(null));
const focusView = get('focus-view');
function setFocusMode(focused) {
  document.body.classList.toggle('focus', focused);
  focusView.setAttribute('aria-pressed', String(focused));
}
focusView.addEventListener('click', () => setFocusMode(!document.body.classList.contains('focus')));
window.addEventListener('resize', () => {
  if (window.innerWidth > 1100 || (window.innerWidth > 760 && document.body.dataset.drawer === 'sidebar')) setDrawer(null);
  if (window.innerWidth <= 1100) setFocusMode(false);
});

const views = {
  'session-a': get('view-session-a'),
  'session-b': get('view-session-b'),
  'session-c': get('view-session-c'),
  plugins: get('view-plugins'),
  detail: get('view-detail'),
};
function showView(id) {
  if (menuEl) closeMenu();
  setDrawer(null);
  if (id !== 'session-a') setFocusMode(false);
  panel.toggleAttribute('data-global-panel', id === 'plugins' || id === 'detail');
  for (const [key, node] of Object.entries(views)) node.hidden = key !== id;
  const activePanel = id.startsWith('session-') ? 'session-a' : id;
  document.querySelectorAll('.dsh_panelRow').forEach((button) => {
    if (button.dataset.nav === activePanel) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  document.querySelectorAll('[role="treeitem"]').forEach((item) => {
    item.setAttribute('aria-selected', String(item.dataset.nav === id));
  });
  panel.scrollTop = 0;
}

document.addEventListener('click', (event) => {
  const nav = event.target.closest('[data-nav]');
  if (nav) showView(nav.dataset.nav);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && event.target.matches('[role="treeitem"]')) showView(event.target.dataset.nav);
  if (event.altKey && event.key === 'ArrowLeft') {
    event.preventDefault();
    showView('plugins');
  }
  if (event.key === 'Escape') {
    if (menuEl) closeMenu();
    else if (document.body.classList.contains('focus')) setFocusMode(false);
    else if (document.body.dataset.drawer) {
      drawerButtons.find((button) => button.getAttribute('aria-expanded') === 'true')?.focus();
      setDrawer(null);
    }
  }
});

const tabs = [...document.querySelectorAll('[data-conversation-tabs] [role="tab"]')];
function selectTab(selected) {
  for (const tab of tabs) {
    tab.setAttribute('aria-selected', String(tab === selected));
    get(tab.getAttribute('aria-controls')).hidden = tab !== selected;
  }
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (event.altKey) return;
    const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!offset) return;
    event.preventDefault();
    const next = tabs[(index + offset + tabs.length) % tabs.length];
    next.focus();
    selectTab(next);
  });
});

const taskToggle = get('task-toggle');
const taskBox = get('task-box');
const tasks = [
  ['Sliding selection and magnetic buttons', '滑动指示条和磁吸按钮'],
  ['Pixel Dial and tactile sound', '像素拨盘和轻触音效'],
  ['Frosted glass and proximity lighting', '磨砂玻璃和邻近光感'],
  ['Light and dark themes with system appearance support', '浅色、深色和跟随系统外观'],
];
function renderTasks() {
  const list = document.createElement('ul');
  list.className = 'task_list';
  for (const text of tasks) {
    const item = document.createElement('li');
    item.textContent = translate(...text);
    list.appendChild(item);
  }
  taskBox.appendChild(list);
}
taskToggle.addEventListener('click', () => {
  const open = taskToggle.getAttribute('aria-expanded') === 'true';
  taskToggle.setAttribute('aria-expanded', String(!open));
  if (open) taskBox.querySelector('ul.task_list')?.remove();
  else renderTasks();
});

get('copy-code').addEventListener('click', async () => {
  const code = document.querySelector('.snippet code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    notify(translate('Code copied', '代码已复制'));
  } catch {
    window.getSelection().selectAllChildren(code);
    notify(translate('Use your copy shortcut', '请使用复制快捷键'));
  }
});

// All messages stay inside this local simulation.
const composerCard = get('composer-card');
const streamOut = get('stream-output');
const sendBtn = get('btn-send');
const sendLabel = get('btn-send-label');
function stopStream() {
  clearTimeout(streamTimer);
  streamTimer = 0;
  composerCard.removeAttribute('data-streaming');
  sendBtn.removeAttribute('data-state');
  sendLabel.textContent = translate('Send', '发送');
}

function startStream() {
  if (streamTimer) { stopStream(); return; }
  selectTab(get('chat-tab'));
  showingIntro = false;
  const reply = translate(
    'Watch the light move around the message box. It stops as soon as this local reply finishes.',
    '留意输入框边缘流动的光线。这段本地模拟回复结束时，流光也会停下来。'
  );
  const draft = (message.value || '').trim();
  const words = isChinese() ? [...reply] : reply.split(/(?<=\s)/);
  streamOut.textContent = draft ? draft + '\n' : '';
  message.value = '';
  composerCard.setAttribute('data-streaming', 'true');
  sendBtn.setAttribute('data-state', 'stop');
  sendLabel.textContent = translate('Stop', '停止');
  logEvent(translate('Started local reply', '开始模拟回复'));
  function typeWord() {
    streamOut.textContent += words.shift();
    if (words.length) streamTimer = setTimeout(typeWord, isChinese() ? 80 : 135);
    else stopStream();
  }
  typeWord();
}
get('btn-stream').addEventListener('click', startStream);
sendBtn.addEventListener('click', startStream);
message.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    startStream();
  }
});
get('btn-new-session').addEventListener('click', () => {
  showView('session-a');
  selectTab(get('chat-tab'));
  stopStream();
  showingIntro = false;
  streamOut.textContent = translate('Ready for a new local preview.', '可以开始新的本地演示了。');
  message.focus();
});

const addBtn = get('btn-add');
let menuEl = null;
function closeMenu() {
  menuEl?.remove();
  menuEl = null;
  addBtn.setAttribute('aria-expanded', 'false');
}
addBtn.addEventListener('click', () => {
  if (menuEl) { closeMenu(); return; }
  addBtn.setAttribute('aria-expanded', 'true');
  menuEl = document.createElement('div');
  menuEl.className = 'mock-menu';
  menuEl.setAttribute('role', 'menu');
  menuEl.setAttribute('data-anchor-side', 'top');
  const viewport = document.createElement('div');
  viewport.setAttribute('role', 'presentation');
  for (const text of [
    translate('Show the spring settings', '查看弹簧参数'),
    translate('Preview the streaming border', '预览流光边框'),
  ]) {
    const option = document.createElement('button');
    option.setAttribute('role', 'menuitem');
    option.textContent = text;
    option.addEventListener('click', () => {
      message.value = text;
      closeMenu();
      message.focus();
    });
    viewport.appendChild(option);
  }
  menuEl.appendChild(viewport);
  composerCard.appendChild(menuEl);
  viewport.firstElementChild.focus();
});
document.addEventListener('pointerdown', (event) => {
  if (menuEl && !menuEl.contains(event.target) && !addBtn.contains(event.target)) closeMenu();
});
document.querySelectorAll('[data-section-collapse]').forEach((button) => {
  button.addEventListener('click', () => {
    const collapsed = button.closest('section').toggleAttribute('data-section-collapsed');
    button.setAttribute('aria-expanded', String(!collapsed));
  });
});

get('btn-toggle-plugin').addEventListener('click', () => {
  if (disposers.length) unmountPlugin();
  else mountPreview();
  const disabled = disposers.length === 0;
  document.body.toggleAttribute('data-disabled', disabled);
  updatePluginLabel();
  for (const control of [scene, slowMoBtn, ...document.querySelectorAll('[data-switch], [data-preferences]')]) {
    control.disabled = disabled;
  }
  showModel();
  logEvent(get('btn-toggle-plugin').textContent);
});

get('btn-toggle-lang').addEventListener('click', () => {
  document.documentElement.lang = isChinese() ? 'en' : 'zh-CN';
  if (disposers.length) {
    unmountPlugin();
    mountPreview();
  }
  localize();
  showModel();
  const list = taskBox.querySelector('ul.task_list');
  if (list) {
    list.remove();
    renderTasks();
  }
});
