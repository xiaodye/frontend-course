# AGENTS.md

本项目是零构建、纯静态的前端原理互动课程与速查站点（`frontend-course`），面向前端/全栈技术面试，兼作 `/teach` 长期学习工作区。

## 上下文指针（按需读取）

- `MISSION.md` — 规划课程范围、决定下一课主题或判断某话题是否越界前读取。
- `NOTES.md` — 编写任何新课、参考页或交互组件前读取，获取学习者偏好、地域生态口径（如微前端国内视角）与最新路线图。
- `RESOURCES.md` — 撰写技术原理前读取并增补一手权威来源，所有核心结论须标注外部引用链接。
- `learning-records/` — 确定课程深浅（最近发展区）前扫描；仅在学习者展现真实掌握、披露先验知识、纠正误解或变更目标时追加 `NNNN-<slug>.md`。
- `reference/glossary.html` — 命名专业术语前读取，统一中英文口径并把新术语补入此页。
- `assets/` — 编写页面交互前检查现有共用样式与组件，凡第二课可复用的能力一律沉淀进 `assets/`。

## 静态站点与编写不变量

- **纯静态与相对路径**：仅使用原生 HTML/CSS/JS，全站链接与资源引用一律使用相对路径（`./`、`../`），确保本地 `file://` 与线上托管表现一致。
- **双主题零闪烁**：每个 HTML 页面的 `<head>` 均须引入 `assets/course.css` 并同步加载 `assets/theme.js`；样式全部使用 `course.css` 语义 CSS 变量，使白天、夜间、`prefers-color-scheme` 自动切换及 `@media print` 白底黑字打印同时生效。
- **无提示检索测验**：使用 `assets/quiz.js` 编写选择题时，同题四个选项保持严格相同的中文字数与均衡句式，跨题打乱正确答案位置；定稿前用脚本校验每题选项字数完全一致。
- **并发防覆盖**：创建新课前先列举 `lessons/` 取下一个未占用的 `NNNN-` 编号；更新 `index.html`、`reference/glossary.html`、`NOTES.md`、`README.md` 时先读取最新内容并增量合入，保留其他会话新增模块。

## 新增课时 / 参考页完成标准

每项全部满足方可视为完成：

1. 已核对一手官方文档或权威文献，并将新增来源写入 `RESOURCES.md`，正文附可点击引用。
2. 新页面 `<head>` 已引入 `course.css` 与 `theme.js`，顶部导航可跳转回 `../index.html` 与相关参考页。
3. 课时包含明确互动反馈闭环（模拟器/决策沙盘 + 经字数校验的 `quiz.js` 检索题 + 主动回忆演练）与一手精读推荐。
4. 已在 `index.html`、`README.md`、`NOTES.md` 同步登记新页面，并在 `reference/glossary.html` 补齐新引入术语。
5. 已通过命令行 `open <html-path>` 在本地浏览器打开预览。

## Git 分支、PR 与部署约束

- **新分支开发**：产生新代码或内容改动时，从 `main` 切出新的功能分支（如 `feat/<topic>`、`docs/<topic>`）进行编写，保持 `main` 干净且不直接向 `main` 提交。
- **确认后再提交与提 PR**：编写并本地校验完成后，向用户汇报改动并停止在工作区，**等待用户明确确认后**再执行 `git commit`、`git push` 及创建 Pull Request（`gh pr create`）。
- **PR 仅由用户合并**：PR 创建后交由用户自行审阅与合并；除非用户明确下达合并指令，Agent 不得合并 PR，也不得直接推送至 `main`。
- **仓库与 Cloudflare Pages**：GitHub 公开仓库 `xiaodye/frontend-course`（`main` 分支）已绑定 Cloudflare Pages 项目 `frontend-course`（`https://frontend-course-6lo.pages.dev`，根目录 `/` 无构建命令，合入 `main` 后自动发布）。
- **本机 Cloudflare CLI**：使用已认证的 `cf`（而非 `wrangler`）查询部署状态，例如 `cf pages projects deployments list --project-name frontend-course`。
