<div align="center">

# dsh-ui-motion

**克制动效，极致手感。**

面向 [DeepSeek Harness](https://github.com/deepseek-ai) 的零依赖全界面动效系统与标题栏像素昼夜拨盘。

[DSH 0.3.x](#兼容性) · [零运行时依赖](#零依赖架构) · [免构建即装即用](#零依赖架构) · [无联网无埋点](#隐私与生命周期)

[English](./README.md) | **简体中文**

</div>

---

`dsh-ui-motion` 是一个纯本地 DeepSeek Harness 插件，不引入任何前端框架、外部运行时依赖或构建步骤。所有视觉动效、弹簧物理、主题径向换肤与 Web Audio 轻触音效均直接原生运行。

它的设计原则是**静止时极度克制，交互时栩栩如生**：每一次悬停、按压、展开、复制与页面切换，都有恰到好处的微光与弹性阻尼反馈。

## 效果预览

| 黑夜模式 · 星光像素拨盘 · 流光边框 · 中文偏好浮层 | 白昼模式 · 共享形变指示条 · 磁吸微光 · 折叠卡片 |
| :---: | :---: |
| ![黑夜模式展示：星光像素拨盘、中文毛玻璃右键偏好浮层、AI 流式回复圆锥流光边框与实时弹簧示波器](./docs/assets/preview-dark-zh.png) | ![白昼模式展示：像素太阳拨盘、顶部微极光、磁吸新建会话光晕、标签页流光下划线与展开卡片](./docs/assets/preview-light.png) |

> 以上截图均直接截取自内置交互演示页 [`demo/index.html`](./demo/index.html)（浏览器直接运行真实的 `client.js`）。

## 核心亮点

- **沉浸光感（默认内置鸿蒙磨砂晶透光学）** — 默认即启用完整沉浸光感，右键拨盘可直接调节**光感强度（弱 / 均衡 / 强）**：还原鸿蒙空间化磨砂玻璃质感，摒弃廉价彩色霓虹，采用烟熏/晶透磨砂玻璃表面（`backdrop-filter: blur(24px)`）、严格约束在控件内部的**纯粹无色高斯白光漫散射**、随指尖移动的 **1px–1.5px 纯白玻璃斜切边全内反射**、**按住持续点亮 + 松手柔和余晖衰减**的触点光斑、同组邻近控件银白边光与溢光，以及自动羽化避让 Windows 原生标题栏按钮区的顶缘天光幕。
- **星光像素拨盘 + 径向换肤** — 常驻标题栏右上角。玻璃滑块采用真实阻尼弹簧积分驱动，21 颗 SVG 像素点沿成对弧线在新月与太阳间重排；黑夜凹槽中浮现 4 颗微闪烁像素星光；点击切换主题时，通过 Chromium View Transitions API 从拨盘圆心向外扩散完成全屏换肤（不支持时自动平滑降级为两帧过渡围栏）。
- **右键偏好浮层 & 宿主语言自动跟随** — 通过 DSH 原生 `ctx.locale` 服务自动识别中/英文环境；右键点击像素拨盘（或 `Alt+Click` / `Shift+F10` / `ContextMenu` 键）可调节**光感强度（弱 / 均衡 / 强）**（支持方向键切换），以及开关**轻触音效**与**跟随系统外观**。
- **零依赖 Web Audio 轻触微音效** — 默认关闭；开启后无需任何音频文件，实时合成 5 套层次分明的微音效：侧栏/菜单划过时的轻盈表冠步进声、按压时的双层机械轻触声、像素拨盘切换声、复制代码清脆双音提示、以及 `N / N` 任务全部完成时的和声提示。
- **共享元素形变指示条 & 磁吸手感** — 会话标签底线与左侧选中会话光条以单元素弹簧拉伸滑移替代生硬淡入淡出；核心操作按钮（新建会话、发送按钮、像素拨盘）带 2.5–3px 克制磁吸跟随。
- **AI 流光边框 & 顶部微极光氛围带** — 输入框卡片在入焦时轻扫一次 1.4s 晶透流光（静止零后台重绘），在 AI 流式生成回复时点亮 1.5px 连续旋转的 `@property` 圆锥高光边框；窗口顶缘一层 GPU 合成的天光幕在 AI 流式输出时与之同步呼吸，失焦或后台隐藏时自动暂停无限装饰动画。
- **全界面细节打磨** — 覆盖对话阅读区（代码块悬停微光 + 复制确认闪光、`<details>` 思考/折叠块弹性展开、Markdown 正文链接流光下划线、表格行/引用块微光、`::selection` 柔光选区）、弹窗与表单（`[role="dialog"]` 景深浮现、Toast 滑入、表单双层柔光聚焦环、开关/下拉项回弹）以及桌面级触感（280ms 交互点击微涟漪、Apple 风细窄悬浮滚动条、纵向分栏拖拽线发光、统一键盘焦点环）。
- **官方与第三方插件图标一视同仁** — 插件市场安装的侧栏入口（包括 SVG 与 CSS `mask-image` 图标）自动继承相同的悬停浮起、发光与按压回弹。
- **材质安全的菜单 & 电影感切页** — 仅对菜单内层视口做弹性景深动效，完整保留 DSH 原生毛玻璃材质；页面切换采用“意图武装”短生命周期 `MutationObserver`，流式输出与打字期间零后台轮询开销。

## 安装方式

环境要求：**DeepSeek Harness 0.3.x**（已在 `0.3.0-rc.3` 实测通过）。

### 方式一：通过 Release 压缩包安装（推荐）

下载 [`dsh-ui-motion-0.14.2.tgz`](https://github.com/Litinex/dsh-ui-motion/releases/download/v0.14.2/dsh-ui-motion-0.14.2.tgz) 并解压（npm 压缩包解压后会得到包含 `package.json` 的 `package/` 目录）：

```powershell
mkdir "$HOME\dsh-ui-motion-0.14.2" -Force
tar -xzf "$HOME\Downloads\dsh-ui-motion-0.14.2.tgz" -C "$HOME\dsh-ui-motion-0.14.2"
```

在 DSH 中打开 **插件 → 添加插件（Plugins → Add plugin）**，选择 `$HOME\dsh-ui-motion-0.14.2\package` 并启用 **界面动效（UI motion）**。

### 方式二：通过源码安装

```bash
git clone https://github.com/Litinex/dsh-ui-motion.git
```

打开 **插件 → 添加插件**，选择包含 `package.json` 的克隆目录并启用即可。也可直接在 GitHub 点击 **Code → Download ZIP** 解压后导入。

启用后，标题栏右上角会立即出现像素拨盘，全套动效即刻生效，无需重启。

## 像素拨盘与弹簧物理

- **自适应标题栏避让**：优先读取 `navigator.windowControlsOverlay`；macOS 默认靠右 `16px`（避让左上角红绿灯），Windows / Linux 默认 `right: 148px`（精准避让最小化/最大化/关闭按钮），并标记 `-webkit-app-region: no-drag` 不影响窗口拖拽。
- **双弹簧物理积分**：
  - **玻璃滑块弹簧**：频率 `ω = 18`，阻尼比 `ζ = 0.86`，行程 `36.48px`，带轻微过冲后精准回落。
  - **21 颗像素云弹簧**：独立较柔和弹簧（`ω = 10`，`ζ = 0.92`），每颗像素按独立配对轨迹、弧度偏移与错峰延迟在太阳与新月间重排。
- **主题切换性能优化**：仅修改 DSH 原生 `body[data-ds-dark-theme]`，并在换肤瞬间以两帧过渡围栏（`data-dsh-ui-motion-theme-switching`）屏蔽全局数百个控件同时触发颜色过渡，避免主线程卡顿。

## 零依赖架构

- **自包含客户端模块**：`index.js` 仅作空入口标记，所有逻辑集中在 `client.js`。
- **零外部依赖**：无 React 副本、无第三方运行时包、无构建产物负担。
- **纯本地存储**：仅在 `localStorage` 中写入 `dsh-ui-motion.theme` 与 `dsh-ui-motion.prefs` 两个键。

## 隐私与生命周期

所有功能均通过 Cordis `ctx.effect` 注册并返回完整清理函数：禁用或卸载插件时，自动移除样式表、像素拨盘、顶部氛围层、偏好浮层、点击微涟漪、Web Audio `AudioContext`、所有观察器与事件监听器，并恢复挂载前的主题状态。全程零网络请求、零遥测。

## 兼容性

- 基于 Windows 桌面端 **DeepSeek Harness `0.3.0-rc.3`**（Chromium 内核）构建与验证。
- 优先使用稳定语义与 ARIA 属性（`body[data-ds-dark-theme]`、`data-composer-card`、`data-conversation-tabs`、`role`、`aria-*`、`pre`、`details`、`dialog` 等）；个别区域对接 DSH 编译后的 CSS Module 后缀，若未来版本改名会自动优雅降级为原生样式而不报错。
- 完整支持亮/暗双主题、键盘焦点操作及系统级 `prefers-reduced-motion: reduce`。

## 自动化测试与本地预览

- **自动化测试**：运行 `npm test`（`node --test test/*.test.mjs`，零依赖），共 **54 项测试**覆盖默认内置沉浸光感与三档强度（弱 / 均衡 / 强）持久化、全界面无色磨砂晶透悬停统一（含主发送按钮 `::before` 内部散射、像素拨盘、紧凑工具栏图标与键盘 `:focus-visible`）、按压光效严格内部裁切与按住拖拽矩形缓存、rAF 合并且 GPU `translate3d` 合成的 WCO 避让天光幕（静止 0 rAF、高频移动 0 次 WCO 重复查询）、`<pre>` 代码块去重模糊滚动优化、入焦一次性扫光与窗口失焦/后台隐藏自动暂停无限动画、脱离 DOM 缓存自动裁剪、偏好浮层窄屏防裁切与 `Tab` 焦点循环、共享形变指示条在窗口缩放与程序化切换下的自动重排、跨缝隙容器级邻近光场（含嵌套目录子列表与长列表底端边界、12 近邻限界与 `scroll`/`resize`/`click`/`input` 矩形缓存失效）、嵌套输入框追光同步、按压光斑容器隔离、像素配对、4 颗暗色星光、双弹簧收敛、`0.25×` 慢放倍率、减弱动效即时清理与恢复、径向 View Transitions 换肤与异常处理、磁吸跟随、Web Audio 5 类微音效及卸载关闭、复制闪光、回退微涟漪、顶部微极光、宿主中英文 `ctx.locale` 联动与完整资源清理。
- **交互式预览页**：直接用任意 Chromium 浏览器打开 [`demo/index.html`](./demo/index.html)，即可免安装体验全部动效、`0.25× Slow-Mo` 慢动作观察以及右侧实时双弹簧示波器 HUD。

## 目录结构

```text
dsh-ui-motion/
├─ client.js          # 全界面动效样式、任务折叠、指针微光、像素拨盘、径向换肤、音效与切页引擎
├─ index.js           # 插件宿主空入口
├─ cordis.patch.yml   # 注册 ui-motion 客户端入口
├─ package.json       # 插件元信息与导出配置
├─ icon.svg           # 插件图标
├─ locale/
│  ├─ en.json         # 英文插件管理描述
│  └─ zh.json         # 中文插件管理描述
├─ docs/assets/       # README 展示截图（不打入发布包）
├─ test/              # 零依赖 Node 单元测试（不打入发布包）
├─ demo/              # 独立浏览器交互演示页（不打入发布包）
├─ LICENSE            # MIT 协议
├─ README.md          # 英文文档
└─ README.zh-CN.md    # 简体中文文档
```

## 开源协议

[MIT](./LICENSE) © 2026 Litinex
