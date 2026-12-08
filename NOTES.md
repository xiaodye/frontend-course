# Working Notes

- **Language**: 简体中文（专业术语保留英文原文并附中文解释，方便面试精准表达）。
- **Workspace**: `/Users/lansen/Desktop/frontend-course/`（由原 `web-rendering-course/` 升级重命名而来）。
- **Site Structure**: 根目录提供 `index.html` 课程首页，全站为纯静态 HTML/CSS/JS，可直接部署至 GitHub Pages / Vercel / Cloudflare Pages / Netlify。
- **Theme Preference**: 全站支持**白天模式 / 夜间模式 / 跟随系统自动切换**（通过 `assets/course.css` 的 `prefers-color-scheme` + `assets/theme.js` 实现）。后续所有新增课时与参考文档都必须在 `<head>` 中引入 `theme.js`，且仅使用语义 CSS 变量，不写死浅色色值。
- **Learning Goal**: 面向前端/全栈面试，系统打通前端核心原理与工程取舍，拒绝死背八股。
- **Prior Knowledge**: 会用 React / Vue 写 SPA，未深入做过 SSR。
- **Topic Preferences**:
  - **微前端专题**：明确要求立足**国内大厂生态**（qiankun / micro-app / wujie / Garfish / Module Federation）展开，并直面“为什么国内微前端框架百花齐放，而国外实际采用率偏低”这一生态差异，拒绝脱离语境照搬国外教程。
  - **系统设计与手写笔记专题**：聚焦**纯技术选型、图形渲染引擎原理、数据结构与跨端协议设计**，不掺杂商业运营/推广增长类非技术内容。
- **Module Roadmap** (按学习进度动态演进，新增课时同步更新 `index.html`):
  - **模块一 · Web 渲染架构**（进行中）
    1. `0001-csr-vs-ssr-request-lifecycle.html`: CSR vs SSR 的本质差异——请求时间线与取舍（已发布）
    2. `0002-ssr-frameworks-and-selection.html`: 常见服务端渲染框架的区别与技术选型（Next.js / Nuxt / Astro / React Router v7 / TanStack Start / SvelteKit，已发布）
    3. 规划中：水合（Hydration）底层原理与 Mismatch 排障
    4. 规划中：SSG / ISR / Streaming SSR / RSC 选型演练
  - **模块二 · 微前端架构（国内生态专题）**（进行中）
    1. `0003-micro-frontends-china-ecosystem.html`: 国内微前端全景——为什么国内框架百花齐放，以及底层三条隔离路线（已发布）
    2. 规划中：JS 沙箱与样式隔离底层手写拆解（Snapshot / Proxy / Shadow DOM / iframe 劫持）
    3. 规划中：微前端路由调度、主子通信、保活与 Module Federation 2.0 工程选型
  - **模块三 · 前端系统设计实战（复杂应用架构）**（进行中）
    1. `0004-web-handwriting-note-architecture.html`: 从零架构一款类 iPad 手写体验的 Web 笔记软件（技术选型、五层架构、Local-First/CRDT/OPFS 与微内核插件系统，已发布）
    2. `0005-canvas2d-vs-webgl-and-ios-migration.html`: Canvas 2D 与 WebGL 的本质分工：2D 引擎选型、Excalidraw 缓存机制与 iPad 原生笔记迁 Web 技术拆解（已发布）
    3. 规划中：矢量笔迹核心算法与分块瓦片渲染实战（压感轮廓 / 512×512 瓦片 / WebGL 纹理）
    4. 规划中：Local-First 离线同步协议与插件沙箱工程实现（Yjs 按页分片 + OPFS + QuickJS/Worker）
  - **模块四 · 浏览器原理与网络性能**（待展开：关键渲染路径、HTTP 缓存、Core Web Vitals）
  - **模块五 · JS 运行时与框架底层**（待展开：Event Loop、React Fiber / Vue 响应式）
