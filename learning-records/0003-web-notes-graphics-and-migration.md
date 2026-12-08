# 澄清 WebGL 2D 误区，并聚焦无限画布与 iPad 原生笔记迁 Web 纯技术架构

学习者在学习第 4 课（Web 手写笔记软件全景架构）后，主动追问并深入讨论了三个核心问题：
1. **澄清了“WebGL 只用来做 3D”的常见误区**：理解 WebGL 本质是底层 GPU 光栅化接口，正交投影即可作为超高速 2D 渲染引擎；理解同一 `<canvas>` 上下文二选一的硬规则，以及“WebGL 主渲染 + 离屏 Canvas 2D 画文字/PDF 转纹理（`texImage2D`）”的经典混用模式。
2. **明确了应用场景聚焦**：对偏 Freeform（无边记）/ Excalidraw 的无限画布架构，以及将已有 iPad/iOS 手写笔记（以《自由笔记》Freenotes 为参考，含分页 PDF、无限画布、胶带、同步录音）扩展到 Web 端的**纯技术架构方案**有浓厚兴趣。
3. **表达了内容风格偏好**：明确指出不要在课程中掺杂商业推广/增长变现等非技术内容，保持纯硬核技术选型、系统设计与底层原理的探讨节奏。

## Implications
- 后续模块三（前端系统设计实战）所有课时与讨论须**聚焦纯技术架构、渲染引擎原理、跨端协议与数据结构实现**，避免偏离至商业化运营/市场增长策略。
- 已将本轮全部讨论沉淀为第 5 课（`0005-canvas2d-vs-webgl-and-ios-migration.html`）与配套速查表（`reference/canvas2d-vs-webgl-cheatsheet.html`），并复用了 `assets/decision-lab.js` 与 `assets/quiz.js`。
- 下一阶段学习者的最近发展区（ZPD）已非常清晰：可以从**手写核心算法与分块瓦片缓存实操**、**离屏 Canvas 2D 转 WebGL 纹理**或**Yjs 按页分片 + OPFS 持久化实现**中任选其一做代码级拆解。
