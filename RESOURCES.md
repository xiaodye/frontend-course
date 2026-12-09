# 前端核心原理与面试体系 Resources

## Knowledge

### 模块一：Web 渲染架构（SSR / CSR / Hydration）

- [Article: "Rendering on the Web" by Jason Miller & Addy Osmani (web.dev)](https://web.dev/articles/rendering-on-the-web)
  Google Chrome 团队出品的经典架构长文，系统定义 TTFB / FP / FCP / TTI，拆解 CSR、SSR、静态渲染与 Rehydration 的“恐怖谷”取舍。适用于：建立全套渲染谱系心智模型与性能指标分析。
- [Docs: React `renderToString` API Reference (react.dev)](https://react.dev/reference/react-dom/server/renderToString)
  React 官方服务端渲染 API 文档，说明同步生成 HTML 字符串的工作方式及其对 Suspense / Streaming 的局限。适用于：理解传统 SSR 服务端渲染阶段如何运作。
- [Docs: React `hydrateRoot` API Reference (react.dev)](https://react.dev/reference/react-dom/client/hydrateRoot)
  React 官方客户端水合文档，解释如何复用服务端 DOM、绑定事件监听器，以及 Hydration Mismatch 的触发条件。适用于：深入掌握水合机制与常见报错根因。
- [Docs: Vue Server-Side Rendering (SSR) Guide (vuejs.org)](https://vuejs.org/guide/scaling-up/ssr.html)
  Vue 官方 SSR 指南，清晰对比 SSR 收益与三大代价（开发心智约束、服务端部署复杂度、CPU 算力负载），并给出“是否真的需要 SSR”的决策准则。适用于：准备面试中的“SSR 有哪些缺点与架构代价”追问。
- [Docs: Understand the JavaScript SEO basics (Google Search Central)](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
  Google 搜索官方技术文档，详解爬虫抓取、渲染队列（Chromium 执行 JS）与索引三阶段及“两阶段索引”延迟。适用于：用精准事实解释“为什么 CSR 对 SEO 不够友好，以及并非绝对不能索引”。
- [Guide: Rendering Patterns (Patterns.dev)](https://www.patterns.dev/react/server-side-rendering)
  由 Lydia Hallie 与 Addy Osmani 维护的现代前端架构模式指南，含 CSR / SSR / SSG / Streaming 等对比与示例。适用于：快速横向对比多种渲染模式。
- [Docs: Next.js App Router — Server and Client Components (nextjs.org)](https://nextjs.org/docs/app/getting-started/server-and-client-components)
  Next.js 官方 App Router 文档，详解默认 Server Components（RSC）、`'use client'` 边界与 SSG / ISR / 动态 SSR 渲染策略。适用于：理解 React 生态全栈 SSR 主流架构。
- [Docs: Nuxt Rendering Modes & Nitro Hybrid Rendering (nuxt.com)](https://nuxt.com/docs/guide/concepts/rendering)
  Nuxt 官方渲染模式文档，说明 Universal Rendering、CSR、SSG 及基于 Nitro 引擎的 `routeRules` 路由级混合渲染。适用于：理解 Vue 生态 SSR 与跨平台部署能力。
- [Docs: Astro Islands Architecture & On-Demand Rendering (docs.astro.build)](https://docs.astro.build/en/concepts/islands/)
  Astro 官方孤岛架构文档，阐明“默认零 JS + 局部按需水合（`client:visible` 等）”及 Server Islands 机制。适用于：内容型网站极限性能选型与架构对比。
- [Docs: React Router v7 Framework Mode (reactrouter.com)](https://reactrouter.com/start/framework/routing)
  React Router v7 官方框架模式文档（已正式合并 Remix 核心架构），详解 `loader`/`action` 数据流、Web 标准 API 与渐进增强。适用于：对比 React 生态内 Next.js 与 Remix/RR7 的架构哲学差异。
- [Docs: TanStack Start Overview & Server Functions (tanstack.com)](https://tanstack.com/start/latest/docs/framework/react/overview)
  TanStack 官方全栈 SSR 框架文档，基于 TanStack Router + Vite + Nitro，主打全链路类型安全（含 URL Search Params）、流式 SSR 与显式 RPC 服务端函数 `createServerFn`。适用于：对比 React 生态三强（Next.js / React Router v7 / TanStack Start）。
- [Docs: SvelteKit Page Options & Adapters (svelte.dev)](https://svelte.dev/docs/kit/page-options)
  SvelteKit 官方文档，介绍页面级 `ssr`/`csr`/`prerender` 开关与多平台 Adapters 机制。适用于：了解编译期轻量级元框架的设计取舍。

### 模块二：微前端架构（国内生态与工程取舍）

- [Article: "Micro Frontends" by Cam Jackson (martinfowler.com)](https://martinfowler.com/articles/micro-frontends.html)
  微前端领域的奠基性长文，系统定义微前端的组织解耦初衷、五类集成方式（服务端拼装、构建期集成、iframe、JS 运行时、Web Components）及包体积、环境差异与运维复杂度代价。适用于：建立“微前端首先是组织架构问题，而非炫技框架”的底层视角。
- [Docs: qiankun 官方文档与源码 (umijs/qiankun)](https://qiankun.umijs.org/) | [GitHub](https://github.com/umijs/qiankun)
  蚂蚁集团开源的国内普及度最高微前端框架（基于 `single-spa` 封装），首创普及 HTML Entry（`import-html-entry`），提供多层 Proxy JS 沙箱与样式隔离方案（3.0 演进原生 ESM / Vite 支持与 `@scope`）。适用于：深入理解国内第一代主流微前端的加载、沙箱与生命周期模型。
- [Docs: 无界 Wujie 官方文档与架构指南 (Tencent/wujie)](https://wujie-micro.github.io/doc/) | [GitHub](https://github.com/Tencent/wujie)
  腾讯开源微前端框架，核心创新在于“Web Components（Shadow DOM 承载 DOM 与样式）+ 原生同源 iframe（承载 JS 运行时）”的分离架构，解决传统 iframe 弹窗与路由缺陷的同时实现低改造与保活。适用于：理解第三代国内微前端如何在原生隔离与交互体验之间破局。
- [Docs: MicroApp 官方文档与沙箱说明 (jd-opensource/micro-app)](https://micro-zoe.github.io/micro-app/) | [GitHub](https://github.com/jd-opensource/micro-app)
  京东零售开源的组件化微前端框架，以类 WebComponent 自定义标签 `<micro-app>` 渲染子应用，采用模拟 Shadow DOM 样式隔离并支持 `with + Proxy` 与 `iframe` 双沙箱模式。适用于：对比组件化接入思路与原生 Shadow DOM 兼容取舍。
- [Docs: Garfish & Module Federation 2.0 (ByteDance Web Infra)](https://github.com/web-infra-dev/garfish) | [module-federation.io](https://module-federation.io/)
  字节跳动 Web Infra 团队开源的微前端框架 Garfish 与联合 Zack Jackson 推出的 Module Federation 2.0（含 `mf-manifest.json` 协议、Runtime 插件与自动 TS 类型同步）。适用于：区分“整应用运行时沙箱集成”与“模块/组件级联邦共享”的边界。
- [Docs: Next.js Multi-Zones Guide (nextjs.org)](https://nextjs.org/docs/app/guides/multi-zones)
  Next.js 官方多区架构文档，阐释海外团队如何通过边缘路由/反向代理（Rewrites）按路径垂直拆分独立部署的应用，并与 Monorepo 配合替代客户端运行时微前端。适用于：对照国内外大型前端拆分路线的本质分歧。

### 模块三：前端系统设计（Web 手写笔记软件与图形/插件架构）

- [Docs: Pointer Events & `getCoalescedEvents()` / `getPredictedEvents()` (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) | [Coalesced](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/getCoalescedEvents) | [Predicted](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/getPredictedEvents)
  MDN 官方指针事件参考文档，涵盖触控笔 `pointerType`、`pressure`、`tiltX`/`tiltY`、高频合并采样取回与预测点渲染（Safari 18.2+ 原生支持）。适用于：设计接近 Apple Pencil 手感的 Web 手写输入管线。
- [Repo: `perfect-freehand` by Steve Ruiz (GitHub)](https://github.com/steveruizok/perfect-freehand)
  tldraw 作者开源的自由手绘笔迹轮廓生成库，将带压感/速度的点序列拟合为平滑多边形轮廓。适用于：学习手写笔迹拟合与压感曲线核心算法。
- [Article: "Local-First Software: You Own Your Data, in spite of the Cloud" (Ink & Switch)](https://www.inkandswitch.com/local-first/)
  Martin Kleppmann 等人撰写的本地优先软件奠基长文，系统定义本地优先七大原则与 CRDT 离线协作范式。适用于：构建笔记/文档类应用的离线优先数据层心智模型。
- [Docs: Yjs CRDT Documentation (docs.yjs.dev)](https://docs.yjs.dev/)
  前端生态最成熟的高性能 CRDT 框架官方文档，包含共享数据类型、`UndoManager`、`Awareness` 临时广播及 IndexedDB / WebSocket Provider。适用于：设计多端离线同步与多人协作撤销重做。
- [Docs: Origin Private File System (OPFS) & Canvas `desynchronized` (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system) | [Canvas getContext](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/getContext)
  MDN 官方文档，讲解私有源文件系统（含 Dedicated Worker 同步句柄 `FileSystemSyncAccessHandle`）托管大体积 PDF/音频附件与 SQLite WASM，以及低延迟 Canvas 提示参数。
- [Article: "How to build a plugin system on the web" (Figma Engineering)](https://www.figma.com/blog/how-we-built-the-figma-plugin-system/)
  Figma 工程博客经典文章，详述 Web 开放插件平台如何演化至 QuickJS WASM 沙箱 + 独立 UI iframe 双运行时架构。适用于：掌握多租户 Web 插件安全隔离方案。
- [Docs: Obsidian Plugin Docs & tldraw Architecture](https://docs.obsidian.md/Plugins/Getting+started/Build+a+plugin) | [tldraw.dev](https://tldraw.dev/) | [Excalidraw](https://github.com/excalidraw/excalidraw)
  对照学习本地零沙箱直连插件（Obsidian）、声明式画布图元扩展（tldraw `ShapeUtil`）与分层 Canvas 工程实践（Excalidraw）。
- [Docs: WebGL API & `texImage2D()` (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) | [texImage2D](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/texImage2D)
  MDN 官方 WebGL 规范文档，明确 WebGL 面向高性能 2D/3D GPU 渲染的定位，及直接将离屏 Canvas 2D 作为纹理上传至 WebGL 的标准 API。
- [Docs: PixiJS v8 WebGL/WebGPU & Textures Guide](https://pixijs.com/guides/advanced/webgl-and-webgpu.html) | [Textures](https://pixijs.com/guides/components/textures.html)
  主流 Web 2D GPU 引擎官方文档，阐明 WebGPU/WebGL 2D 批处理架构及如何以 Canvas 2D 生成动态文字纹理。
- [Docs: Konva.js / Fabric.js / Skia CanvasKit / PDF.js](https://konvajs.org/docs/) | [Fabric.js](https://fabricjs.com/) | [CanvasKit](https://skia.org/docs/user/modules/canvaskit/) | [PDF.js](https://mozilla.github.io/pdf.js/)
  Web 2D 绘图引擎生态与浏览器 PDF Worker 渲染官方参考文档。
- [Docs: Apple PencilKit `PKStrokePath` (Apple Developer)](https://developer.apple.com/documentation/pencilkit/pkstrokepath)
  苹果官方 PencilKit 笔迹路径文档，说明如何从原生 `PKStroke` 中读取插值采样点，用于 iOS 原生笔记向跨端通用笔迹协议迁移。

## Wisdom (Communities)

- [umijs/qiankun GitHub Discussions & Issues](https://github.com/umijs/qiankun/discussions)
  国内最庞大的微前端实战排坑现场，覆盖主子应用样式逃逸、弹窗定位、Vite 兼容与跨团队升级案例。适用于：查证真实 B 端中后台落地 qiankun 的高频坑点。
- [Tencent/wujie Issues](https://github.com/Tencent/wujie/issues) & [jd-opensource/micro-app Issues](https://github.com/jd-opensource/micro-app/issues)
  国内新一代微前端框架的一线兼容性讨论区（Shadow DOM 弹窗/字体/React 事件代理、保活内存回收等）。适用于：对比评估选型时的真实边界条件。
- [Next.js GitHub Discussions](https://github.com/vercel/next.js/discussions)
  大量生产环境 SSR / App Router / 缓存与水合疑难讨论。适用于：观摩真实工程团队在 SSR 落地时踩过的坑与权衡。
- [Reactiflux Discord](https://www.reactiflux.com/)
  高质量 React 开发者社区，有专门的架构与性能频道。适用于：就复杂渲染架构问题向一线实践者求证。
- [r/webdev](https://www.reddit.com/r/webdev/)
  活跃的 Web 工程社区，经常讨论 SPA vs SSR 选型复盘与真实性能基准测试。适用于：了解不同团队规模下的真实技术取舍。
- [Local-First Software Community & Discord (localfirstweb.dev)](https://localfirstweb.dev/)
  聚焦 Local-First、CRDT（Yjs / Automerge / ElectricSQL / Jazz）与 OPFS SQLite 实战落地的国际工程师社区，适合与一线作者探讨离线同步与大文档架构边界。
- [tldraw Discord & GitHub Discussions](https://github.com/tldraw/tldraw/discussions)
  现代 Web 无限画布引擎与自由手绘交互实战社区，可参考真实高帧率画布渲染与自定义 Shape/Tool 扩展案例。

## Gaps

- 流式渲染（Streaming SSR）与 React Server Components（RSC）的底层协议与边界对比：待后续进入进阶课时补充 React RFC 与官方流式 API 文档。
- 生产级 SSR 缓存架构（CDN Edge Caching / `stale-while-revalidate` / 组件级缓存）实测案例：待选型与优化专题课补充。
- qiankun ProxySandbox / LegacySandbox / SnapshotSandbox 源码级对比与微前端应用间通信/权限治理实践：待微前端专题第 2、3 课展开补充源码链接与实操用例。
- Web 手写笔记进阶拆解（压感轮廓算法 + WebGL 折线三角化、Yjs + OPFS 持久化与同步协议、QuickJS/Worker 沙箱宿主手写实战）：待模块三后续课时按学习者选择深入补充。
