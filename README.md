# 前端核心原理与面试体系（Frontend Course）

一套面向前端 / 全栈技术面试的个人互动学习课程与可打印速查手册。不背零散八股口诀，而是通过**浏览器内交互模拟、一手权威文献引用、检索自测题与口述演练**，系统建立底层心智模型与真实工程取舍能力。

## 特性

- **纯静态、零构建依赖**：原生 HTML + CSS + JavaScript，打开本地文件或直接部署到静态托管即可运行。
- **互动机制模拟**：内置请求生命周期步进模拟器（CSR vs SSR）、SSR 框架选型决策沙盘、微前端隔离实验室（iframe / qiankun / micro-app / wujie 故障注入）、Web 手写笔记架构实验室（压感笔迹 / 分层画布压测 / 微内核插件热插拔）及即时反馈自测题。
- **白天 / 夜间双主题**：默认跟随系统外观自动切换（`prefers-color-scheme`），支持右上角一键在「跟随系统 / 白天 / 夜间」间切换并持久记忆。
- **打印优化**：所有参考速查页与术语表均内置 `@media print` 样式，夜间模式下打印仍自动切换为清晰的白底黑字。

## 目录结构

```text
frontend-course/
├── index.html                                    # 课程总览首页（站点入口）
├── assets/
│   ├── course.css                                # 全站共享样式与双主题变量
│   ├── theme.js                                  # 主题控制组件（跟随系统 + 手动切换）
│   ├── rendering-sim.js                          # 渲染请求生命周期交互模拟器
│   ├── decision-lab.js                           # SSR 框架技术选型决策沙盘
│   ├── mfe-sandbox-sim.js                        # 微前端隔离实验室（故障注入对比组件）
│   ├── ink-arch-lab.js                           # Web 手写笔记架构实验室（笔迹/分层/插件演示）
│   └── quiz.js                                   # 检索练习自测题组件
├── lessons/
│   ├── 0001-csr-vs-ssr-request-lifecycle.html    # 第 1 课：CSR 与 SSR 的本质区别
│   ├── 0002-ssr-frameworks-and-selection.html    # 第 2 课：常见 SSR 框架对比与技术选型
│   ├── 0003-micro-frontends-china-ecosystem.html # 第 3 课：国内微前端生态全景与三条隔离路线
│   ├── 0004-web-handwriting-note-architecture.html # 第 4 课：类 iPad 手写体验 Web 笔记软件系统设计
│   └── 0005-canvas2d-vs-webgl-and-ios-migration.html # 第 5 课：Canvas 2D vs WebGL 渲染引擎与 iOS 迁 Web 技术拆解
├── reference/
│   ├── csr-vs-ssr-cheatsheet.html                # CSR vs SSR 面试速查表
│   ├── ssr-frameworks-cheatsheet.html            # 主流 SSR 框架对比与选型速查表
│   ├── micro-frontends-cheatsheet.html           # 国内微前端生态选型速查表
│   ├── web-handwriting-notes-cheatsheet.html     # Web 手写笔记软件系统设计速查表
│   ├── canvas2d-vs-webgl-cheatsheet.html         # Canvas 2D vs WebGL 与迁 Web 速查表
│   └── glossary.html                             # 全课程统一术语表
├── learning-records/                             # 学习进度与关键认知记录（Markdown）
├── MISSION.md                                    # 课程核心目标与范围
├── RESOURCES.md                                  # 一手权威资料库
└── NOTES.md                                      # 学习偏好与演进路线笔记
```

## 当前课程进度

### 模块一 · Web 渲染架构
- [x] **Lesson 0001**：服务端渲染（SSR）与客户端渲染（CSR）的本质区别（含交互模拟器、4 道机制诊断题、60 秒口述演练）
- [x] **Lesson 0002**：常见服务端渲染框架的区别与技术选型（Next.js / Nuxt / Astro / React Router v7 / TanStack Start / SvelteKit，含选型沙盘与自测）
- [ ] **规划中**：水合（Hydration）底层机制与 Hydration Mismatch 排障
- [ ] **规划中**：现代渲染谱系选型（SSG、ISR、Streaming SSR、RSC）

### 模块二 · 微前端架构（国内生态专题）
- [x] **Lesson 0003**：国内微前端全景——为什么百花齐放，底层其实只有三条路？（含故障注入隔离实验室、4 道架构诊断题、60 秒口述演练）
- [ ] **规划中**：JS 沙箱与样式隔离底层手写拆解（Snapshot / Proxy / Shadow DOM / iframe 劫持）
- [ ] **规划中**：微前端路由调度、主子通信、保活与 Module Federation 2.0 实战选型

### 模块三 · 前端系统设计实战（复杂应用架构）
- [x] **Lesson 0004**：从零架构一款类 iPad 手写体验的 Web 笔记软件（含真实手写引擎实验室、500 笔迹分层压测、微内核插件热插拔与 4 道系统设计诊断题）
- [x] **Lesson 0005**：Canvas 2D 与 WebGL 的本质分工——2D 引擎选型、Excalidraw 缓存机制与 iPad 原生笔记迁 Web 技术拆解（含 2D/跨端选型决策沙盘与 4 道诊断题）
- [ ] **规划中**：矢量笔迹核心算法与分块瓦片渲染实战（压感轮廓 / 512×512 瓦片 / WebGL 纹理）
- [ ] **规划中**：Local-First 离线同步协议与插件沙箱工程实现（Yjs 按页分片 + OPFS + QuickJS/Worker）

### 后续规划模块
- **模块四 · 浏览器渲染管线与网络缓存**
- **模块五 · JavaScript 运行时与前端框架底层**

## 本地预览

无需安装任何依赖，直接用浏览器打开根目录的 `index.html`，或在项目目录下启动任意本地静态服务：

```bash
python3 -m http.server 8080
# 然后访问 http://localhost:8080
```

## 部署到 Cloudflare Pages

本项目无需编译步骤，输出目录即为仓库根目录（`/`）：

- **方式 A（推荐，Git 联动自动发布）**：在 [Cloudflare Dashboard](https://dash.cloudflare.com/) 进入 **Workers & Pages → Create → Pages → Connect to Git**，选择本仓库，**Build command** 留空，**Build output directory** 填 `/`（或 `.`），保存后每次 `git push` 自动部署。
- **方式 B（命令行直接发布）**：
  ```bash
  npx wrangler pages deploy . --project-name=frontend-course
  ```
