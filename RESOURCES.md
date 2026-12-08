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

## Wisdom (Communities)

- [Next.js GitHub Discussions](https://github.com/vercel/next.js/discussions)
  大量生产环境 SSR / App Router / 缓存与水合疑难讨论。适用于：观摩真实工程团队在 SSR 落地时踩过的坑与权衡。
- [Reactiflux Discord](https://www.reactiflux.com/)
  高质量 React 开发者社区，有专门的架构与性能频道。适用于：就复杂渲染架构问题向一线实践者求证。
- [r/webdev](https://www.reddit.com/r/webdev/)
  活跃的 Web 工程社区，经常讨论 SPA vs SSR 选型复盘与真实性能基准测试。适用于：了解不同团队规模下的真实技术取舍。

## Gaps

- 流式渲染（Streaming SSR）与 React Server Components（RSC）的底层协议与边界对比：待后续进入进阶课时补充 React RFC 与官方流式 API 文档。
- 生产级 SSR 缓存架构（CDN Edge Caching / `stale-while-revalidate` / 组件级缓存）实测案例：待选型与优化专题课补充。
