# Working Notes

- **Language**: 简体中文（专业术语保留英文原文并附中文解释，方便面试精准表达）。
- **Workspace**: `/Users/lansen/Desktop/frontend-course/`（由原 `web-rendering-course/` 升级重命名而来）。
- **Site Structure**: 根目录提供 `index.html` 课程首页，全站为纯静态 HTML/CSS/JS，可直接部署至 GitHub Pages / Vercel / Cloudflare Pages / Netlify。
- **Theme Preference**: 全站支持**白天模式 / 夜间模式 / 跟随系统自动切换**（通过 `assets/course.css` 的 `prefers-color-scheme` + `assets/theme.js` 实现）。后续所有新增课时与参考文档都必须在 `<head>` 中引入 `theme.js`，且仅使用语义 CSS 变量，不写死浅色色值。
- **Learning Goal**: 面向前端/全栈面试，系统打通前端核心原理与工程取舍，拒绝死背八股。
- **Prior Knowledge**: 会用 React / Vue 写 SPA，未深入做过 SSR。
- **Module Roadmap** (按学习进度动态演进，新增课时同步更新 `index.html`):
  - **模块一 · Web 渲染架构**（进行中）
    1. `0001-csr-vs-ssr-request-lifecycle.html`: CSR vs SSR 的本质差异——请求时间线与取舍（已发布）
    2. `0002-hydration-and-uncanny-valley.html`: 水合（Hydration）底层原理与 Mismatch 排障（待学）
    3. `0003-rendering-spectrum-selection.html`: SSG / ISR / Streaming SSR / RSC 选型演练（待学）
  - **模块二 · 浏览器原理与网络性能**（待展开：关键渲染路径、HTTP 缓存、Core Web Vitals）
  - **模块三 · JS 运行时与框架底层**（待展开：Event Loop、React Fiber / Vue 响应式）
