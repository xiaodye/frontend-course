/* ==========================================================================
   Reusable Interactive Component: Web Handwriting Note Architecture Lab
   Demonstrates:
   1. PointerEvent pipeline (pressure / velocity + getCoalescedEvents + RDP)
   2. Multi-layer canvas architecture (Paper / Cached Static / Active / BBox)
   3. Microkernel plugin host with live hooks (shape-snap / highlighter / laser)
   4. Stress test comparing layered caching vs full-scene redraw cost
   ========================================================================== */
(function () {
  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  // Ramer-Douglas-Peucker simplification to demonstrate stroke storage compression
  function perpDistance(pt, lineStart, lineEnd) {
    const dx = lineEnd.x - lineStart.x;
    const dy = lineEnd.y - lineStart.y;
    if (dx === 0 && dy === 0) return dist(pt, lineStart);
    const t = ((pt.x - lineStart.x) * dx + (pt.y - lineStart.y) * dy) / (dx * dx + dy * dy);
    const clamped = Math.max(0, Math.min(1, t));
    const projX = lineStart.x + clamped * dx;
    const projY = lineStart.y + clamped * dy;
    return Math.hypot(pt.x - projX, pt.y - projY);
  }

  function simplifyRDP(points, epsilon) {
    if (points.length <= 2) return points.slice();
    let maxDist = 0;
    let index = 0;
    const end = points.length - 1;
    for (let i = 1; i < end; i++) {
      const d = perpDistance(points[i], points[0], points[end]);
      if (d > maxDist) {
        maxDist = d;
        index = i;
      }
    }
    if (maxDist > epsilon) {
      const left = simplifyRDP(points.slice(0, index + 1), epsilon);
      const right = simplifyRDP(points.slice(index), epsilon);
      return left.slice(0, -1).concat(right);
    }
    return [points[0], points[end]];
  }

  function computeBBox(points, pad) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
    return {
      minX: minX - pad,
      minY: minY - pad,
      maxX: maxX + pad,
      maxY: maxY + pad,
    };
  }

  // Tiny Microkernel Plugin Host to make the plugin architecture tangible
  function createPluginHost(onLog) {
    const plugins = new Map();

    return {
      register(plugin) {
        plugins.set(plugin.id, plugin);
        if (plugin.activate) plugin.activate();
        onLog(`<strong>[PluginHost]</strong> activate → <code>${plugin.id}</code> (${plugin.label})`);
      },
      unregister(id) {
        const plugin = plugins.get(id);
        if (!plugin) return;
        if (plugin.deactivate) plugin.deactivate();
        plugins.delete(id);
        onLog(`<strong>[PluginHost]</strong> deactivate → <code>${plugin.id}</code>`);
      },
      isActive(id) {
        return plugins.has(id);
      },
      runStrokeEnd(stroke) {
        let current = stroke;
        let ephemeral = false;
        plugins.forEach((p) => {
          if (typeof p.onStrokeEnd === 'function' && current) {
            const res = p.onStrokeEnd(current, onLog);
            if (res && res.ephemeral) {
              ephemeral = true;
            }
            if (res && res.stroke) {
              current = res.stroke;
            }
          }
        });
        return { stroke: current, ephemeral };
      },
    };
  }

  function readCssColors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      ink: cs.getPropertyValue('--ink-primary').trim() || '#1c1b18',
      muted: cs.getPropertyValue('--ink-muted').trim() || '#7d796e',
      grid: cs.getPropertyValue('--border-hairline').trim() || '#e4e0d3',
      accentSsr: cs.getPropertyValue('--accent-ssr').trim() || '#1d5b79',
      accentCsr: cs.getPropertyValue('--accent-csr').trim() || '#b3472a',
      accentWarn: cs.getPropertyValue('--accent-warn').trim() || '#9c5a14',
      accentOk: cs.getPropertyValue('--accent-ok').trim() || '#256d49',
    };
  }

  function mountInkArchLab(container) {
    if (!container) return;

    const state = {
      renderMode: 'smooth', // 'raw' | 'smooth' | 'debug'
      activeTool: 'pen', // 'pen' | 'highlighter' | 'laser'
      layers: {
        paper: true,
        cached: true,
        active: true,
        bbox: false,
      },
      strokes: [], // persisted strokes in "Document Model"
      currentStroke: null,
      laserTrails: [],
      isDrawing: false,
      pointerId: null,
      lastPointerType: '等待落笔',
      lastRawCount: 0,
      lastRdpCount: 0,
      lastActiveMs: 0,
      lastFullMs: 0,
      logs: [
        '<strong>[Kernel]</strong> 画布引擎就绪：支持鼠标、触控或 iPad Apple Pencil（自动读取 pressure 与 getCoalescedEvents）。',
      ],
    };

    container.className = 'ink-lab';
    container.innerHTML = `
      <div class="ink-lab-toolbar">
        <div class="ink-lab-row" data-group="mode">
          <span class="ink-lab-label">1. 笔迹管线：</span>
          <button type="button" class="ink-btn" data-mode="raw">原始折线 (Raw lineTo)</button>
          <button type="button" class="ink-btn active" data-mode="smooth">压感平滑墨迹 (Bézier)</button>
          <button type="button" class="ink-btn" data-mode="debug">采样点 + R-Tree 包围盒</button>
        </div>

        <div class="ink-lab-row" data-group="layers">
          <span class="ink-lab-label">2. 分层画布：</span>
          <label class="ink-check"><input type="checkbox" data-layer="paper" checked />背景网格层</label>
          <label class="ink-check"><input type="checkbox" data-layer="cached" checked />静态缓存层</label>
          <label class="ink-check"><input type="checkbox" data-layer="active" checked />活跃笔迹层</label>
          <label class="ink-check"><input type="checkbox" data-layer="bbox" />空间索引 BBox</label>
        </div>

        <div class="ink-lab-row" data-group="plugins">
          <span class="ink-lab-label">3. 微内核插件：</span>
          <button type="button" class="ink-btn plugin-on" data-plugin="shape-snap">✓ 插件A：智能直线/圆矫正</button>
          <button type="button" class="ink-btn" data-plugin="highlighter">+ 插件B：荧光笔工具</button>
          <button type="button" class="ink-btn" data-plugin="laser-pointer">+ 插件C：临时激光笔</button>
        </div>

        <div class="ink-lab-row" data-group="actions">
          <span class="ink-lab-label">4. 压测与控制：</span>
          <button type="button" class="ink-btn" data-action="stress">注入 500 条模拟笔迹压测</button>
          <button type="button" class="ink-btn" data-action="undo">撤销上一笔</button>
          <button type="button" class="ink-btn" data-action="clear">清空画布</button>
        </div>
      </div>

      <div class="ink-stage-wrap" id="ink-stage-wrap">
        <canvas data-role="paper"></canvas>
        <canvas data-role="cached"></canvas>
        <canvas data-role="active"></canvas>
        <canvas data-role="overlay"></canvas>
        <div class="ink-stage-hint">在此区域手写或拖拽（画一条近似直线或圆环抬笔，可触发插件A矫正）</div>
      </div>

      <div class="ink-metrics">
        <div class="ink-metric">
          <div class="ink-metric-k">输入设备 (pointerType)</div>
          <div class="ink-metric-v" data-m="device">等待落笔</div>
        </div>
        <div class="ink-metric">
          <div class="ink-metric-k">最近一笔 RDP 压缩</div>
          <div class="ink-metric-v" data-m="rdp">—</div>
        </div>
        <div class="ink-metric">
          <div class="ink-metric-k">静态缓存层笔迹数</div>
          <div class="ink-metric-v" data-m="count">0 条</div>
        </div>
        <div class="ink-metric">
          <div class="ink-metric-k">活跃层本帧耗时</div>
          <div class="ink-metric-v accent-ok" data-m="active-ms">0.00 ms</div>
        </div>
        <div class="ink-metric">
          <div class="ink-metric-k">若单层全量重绘耗时</div>
          <div class="ink-metric-v accent-csr" data-m="full-ms">0.00 ms</div>
        </div>
      </div>

      <div class="ink-log" data-role="log"></div>
    `;

    const stageWrap = container.querySelector('#ink-stage-wrap');
    const paperCanvas = container.querySelector('canvas[data-role="paper"]');
    const cachedCanvas = container.querySelector('canvas[data-role="cached"]');
    const activeCanvas = container.querySelector('canvas[data-role="active"]');
    const overlayCanvas = container.querySelector('canvas[data-role="overlay"]');
    const logEl = container.querySelector('[data-role="log"]');

    const ctxPaper = paperCanvas.getContext('2d');
    const ctxCached = cachedCanvas.getContext('2d');
    const ctxActive = activeCanvas.getContext('2d');
    const ctxOverlay = overlayCanvas.getContext('2d');

    function pushLog(html) {
      state.logs.unshift(html);
      if (state.logs.length > 8) state.logs.pop();
      logEl.innerHTML = state.logs.map((line) => `<div class="ink-log-line">${line}</div>`).join('');
    }

    const host = createPluginHost(pushLog);

    // Plugin A: Shape Snap (hooks into onStrokeEnd)
    const shapeSnapPlugin = {
      id: 'shape-snap',
      label: '智能几何矫正',
      onStrokeEnd(stroke, log) {
        if (stroke.tool !== 'pen' || stroke.points.length < 8) return { stroke };
        const pts = stroke.points;
        const first = pts[0];
        const last = pts[pts.length - 1];
        let totalLen = 0;
        for (let i = 1; i < pts.length; i++) totalLen += dist(pts[i - 1], pts[i]);
        if (totalLen < 40) return { stroke };

        const chord = dist(first, last);
        // Line detection: path length close to straight-line distance
        if (chord > 35 && totalLen / chord < 1.07) {
          const snapped = [];
          const steps = 16;
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            snapped.push({
              x: first.x + (last.x - first.x) * t,
              y: first.y + (last.y - first.y) * t,
              p: 0.55,
            });
          }
          log(`<strong>[Hook:onStrokeEnd]</strong> <code>shape-snap</code> 检测到近似直线（弯曲比 ${(totalLen / chord).toFixed(2)}），已自动矫正`);
          return {
            stroke: {
              ...stroke,
              points: snapped,
              bbox: computeBBox(snapped, 6),
              snapped: 'line',
            },
          };
        }

        // Circle detection: start and end close together & points roughly equidistant from center
        if (chord < totalLen * 0.24 && totalLen > 90) {
          let cx = 0;
          let cy = 0;
          pts.forEach((p) => {
            cx += p.x;
            cy += p.y;
          });
          cx /= pts.length;
          cy /= pts.length;
          const radii = pts.map((p) => Math.hypot(p.x - cx, p.y - cy));
          const meanR = radii.reduce((a, b) => a + b, 0) / radii.length;
          const variance =
            radii.reduce((acc, r) => acc + Math.abs(r - meanR), 0) / radii.length / (meanR || 1);
          if (meanR > 16 && variance < 0.22) {
            const snapped = [];
            const steps = 40;
            for (let i = 0; i <= steps; i++) {
              const ang = (Math.PI * 2 * i) / steps;
              snapped.push({
                x: cx + Math.cos(ang) * meanR,
                y: cy + Math.sin(ang) * meanR,
                p: 0.55,
              });
            }
            log(`<strong>[Hook:onStrokeEnd]</strong> <code>shape-snap</code> 检测到闭合圆环（偏差 ${(variance * 100).toFixed(0)}%），已矫正为标准圆`);
            return {
              stroke: {
                ...stroke,
                points: snapped,
                bbox: computeBBox(snapped, 6),
                snapped: 'circle',
              },
            };
          }
        }
        return { stroke };
      },
    };

    // Plugin B: Highlighter Tool Slot
    const highlighterPlugin = {
      id: 'highlighter',
      label: '荧光笔工具槽',
      activate() {
        state.activeTool = 'highlighter';
      },
      deactivate() {
        if (state.activeTool === 'highlighter') state.activeTool = 'pen';
      },
    };

    // Plugin C: Ephemeral Laser Pointer (does NOT write to persistent CRDT/Document Model)
    const laserPlugin = {
      id: 'laser-pointer',
      label: '演示激光笔（不入文档层）',
      activate() {
        state.activeTool = 'laser';
      },
      deactivate() {
        if (state.activeTool === 'laser') state.activeTool = 'pen';
      },
      onStrokeEnd(stroke, log) {
        if (stroke.tool !== 'laser') return { stroke };
        state.laserTrails.push({ points: stroke.points, createdAt: performance.now() });
        log(`<strong>[Hook:onStrokeEnd]</strong> <code>laser-pointer</code> 拦截落笔：仅保留在临时动画覆层，不写入文档与 CRDT`);
        startLaserLoop();
        return { stroke: null, ephemeral: true };
      },
    };

    // Enable Plugin A by default so users immediately experience microkernel hooks
    host.register(shapeSnapPlugin);

    let width = 600;
    let height = 320;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resizeCanvases() {
      const rect = stageWrap.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(240, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      [paperCanvas, cachedCanvas, activeCanvas, overlayCanvas].forEach((c) => {
        c.width = Math.floor(width * dpr);
        c.height = Math.floor(height * dpr);
        const ctx = c.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      });

      drawPaperLayer();
      rebuildCachedLayer();
      drawOverlayLayer();
    }

    function drawPaperLayer() {
      ctxPaper.clearRect(0, 0, width, height);
      if (!state.layers.paper) return;
      const colors = readCssColors();
      const step = 24;
      ctxPaper.strokeStyle = colors.grid;
      ctxPaper.lineWidth = 1;
      ctxPaper.beginPath();
      for (let x = step; x < width; x += step) {
        ctxPaper.moveTo(x + 0.5, 0);
        ctxPaper.lineTo(x + 0.5, height);
      }
      for (let y = step; y < height; y += step) {
        ctxPaper.moveTo(0, y + 0.5);
        ctxPaper.lineTo(width, y + 0.5);
      }
      ctxPaper.stroke();
    }

    function renderStroke(ctx, stroke, mode, colors) {
      const pts = stroke.points;
      if (!pts || pts.length === 0) return;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (stroke.tool === 'highlighter') {
        ctx.strokeStyle = colors.accentWarn;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          const prev = pts[i - 1];
          const curr = pts[i];
          const mx = (prev.x + curr.x) / 2;
          const my = (prev.y + curr.y) / 2;
          ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (stroke.tool === 'laser') {
        ctx.strokeStyle = colors.accentCsr;
        ctx.lineWidth = 4;
        ctx.shadowColor = colors.accentCsr;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
        ctx.restore();
        return;
      }

      const strokeColor = stroke.color || (stroke.synthetic ? colors.muted : colors.ink);
      ctx.strokeStyle = strokeColor;
      ctx.fillStyle = strokeColor;

      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      if (mode === 'raw') {
        // Deliberately raw constant-width moveTo/lineTo polyline
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();
      } else {
        // Variable-width quadratic Bézier smoothing simulating pressure-sensitive ink
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const midX = (p0.x + p1.x) / 2;
          const midY = (p0.y + p1.y) / 2;
          const prevMidX = i === 1 ? p0.x : (pts[i - 2].x + p0.x) / 2;
          const prevMidY = i === 1 ? p0.y : (pts[i - 2].y + p0.y) / 2;
          const pressure = (p0.p + p1.p) * 0.5;
          ctx.lineWidth = Math.max(1.2, 1.1 + pressure * 4.4);
          ctx.beginPath();
          ctx.moveTo(prevMidX, prevMidY);
          ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
          ctx.stroke();
        }
      }

      if (mode === 'debug' && !stroke.synthetic) {
        ctx.fillStyle = colors.accentCsr;
        for (let i = 0; i < pts.length; i++) {
          ctx.beginPath();
          ctx.arc(pts[i].x, pts[i].y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    function rebuildCachedLayer() {
      const t0 = performance.now();
      ctxCached.clearRect(0, 0, width, height);
      if (state.layers.cached) {
        const colors = readCssColors();
        for (let i = 0; i < state.strokes.length; i++) {
          renderStroke(ctxCached, state.strokes[i], state.renderMode, colors);
        }
      }
      state.lastFullMs = performance.now() - t0;
      updateMetrics();
    }

    function drawActiveLayer() {
      const t0 = performance.now();
      ctxActive.clearRect(0, 0, width, height);
      if (state.layers.active && state.currentStroke) {
        const colors = readCssColors();
        renderStroke(ctxActive, state.currentStroke, state.renderMode, colors);
      }
      state.lastActiveMs = performance.now() - t0;
      updateMetrics();
    }

    let laserRaf = null;
    function startLaserLoop() {
      if (laserRaf) return;
      function tick() {
        const now = performance.now();
        state.laserTrails = state.laserTrails.filter((tr) => now - tr.createdAt < 1200);
        drawOverlayLayer();
        if (state.laserTrails.length > 0) {
          laserRaf = requestAnimationFrame(tick);
        } else {
          laserRaf = null;
        }
      }
      laserRaf = requestAnimationFrame(tick);
    }

    function drawOverlayLayer() {
      ctxOverlay.clearRect(0, 0, width, height);
      const colors = readCssColors();

      // 1. R-Tree Bounding Boxes
      if (state.layers.bbox || state.renderMode === 'debug') {
        ctxOverlay.save();
        ctxOverlay.strokeStyle = colors.accentSsr;
        ctxOverlay.setLineDash([4, 3]);
        ctxOverlay.lineWidth = 1;
        // Draw up to last 40 boxes to keep debug readable
        const start = Math.max(0, state.strokes.length - 40);
        for (let i = start; i < state.strokes.length; i++) {
          const b = state.strokes[i].bbox;
          if (!b) continue;
          ctxOverlay.strokeRect(b.minX, b.minY, b.maxX - b.minX, b.maxY - b.minY);
        }
        ctxOverlay.restore();
      }

      // 2. Ephemeral Laser Pointer Trails
      if (state.laserTrails.length > 0) {
        const now = performance.now();
        state.laserTrails.forEach((tr) => {
          const alpha = Math.max(0, 1 - (now - tr.createdAt) / 1200);
          ctxOverlay.save();
          ctxOverlay.globalAlpha = alpha;
          renderStroke(ctxOverlay, { tool: 'laser', points: tr.points }, 'smooth', colors);
          ctxOverlay.restore();
        });
      }
    }

    function updateMetrics() {
      container.querySelector('[data-m="device"]').textContent = state.lastPointerType;
      container.querySelector('[data-m="count"]').textContent = `${state.strokes.length} 条`;
      container.querySelector('[data-m="active-ms"]').textContent = `${state.lastActiveMs.toFixed(2)} ms`;
      container.querySelector('[data-m="full-ms"]').textContent = `${state.lastFullMs.toFixed(2)} ms`;

      if (state.lastRawCount > 0) {
        const saved = Math.max(0, Math.round((1 - state.lastRdpCount / state.lastRawCount) * 100));
        container.querySelector('[data-m="rdp"]').textContent = `${state.lastRawCount}→${state.lastRdpCount}点 (-${saved}%)`;
      } else {
        container.querySelector('[data-m="rdp"]').textContent = '—';
      }
    }

    function eventToPoint(e, prevPt) {
      const rect = stageWrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      let p = typeof e.pressure === 'number' && e.pressure > 0 && e.pointerType === 'pen' ? e.pressure : 0.5;
      if (e.pointerType !== 'pen' && prevPt) {
        // Velocity-based pressure simulation for mouse/trackpad
        const d = Math.hypot(x - prevPt.x, y - prevPt.y);
        const targetP = Math.max(0.18, Math.min(0.92, 0.85 - d * 0.025));
        p = prevPt.p * 0.65 + targetP * 0.35;
      }
      return { x, y, p };
    }

    stageWrap.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      stageWrap.setPointerCapture(e.pointerId);
      state.isDrawing = true;
      state.pointerId = e.pointerId;
      state.lastPointerType = `${e.pointerType}${e.pointerType === 'pen' ? ' (压感)' : ' (速度模拟)'}`;
      const pt = eventToPoint(e, null);
      state.currentStroke = {
        tool: state.activeTool,
        points: [pt],
      };
      drawActiveLayer();
    });

    stageWrap.addEventListener('pointermove', (e) => {
      if (!state.isDrawing || e.pointerId !== state.pointerId || !state.currentStroke) return;
      e.preventDefault();
      // Use getCoalescedEvents when supported (Safari 18.2+ / Chromium)
      const samples = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
      const list = samples.length > 0 ? samples : [e];
      const pts = state.currentStroke.points;
      for (let i = 0; i < list.length; i++) {
        const prev = pts[pts.length - 1];
        const pt = eventToPoint(list[i], prev);
        if (!prev || dist(prev, pt) >= 1.5) {
          pts.push(pt);
        }
      }
      drawActiveLayer();
    });

    function finishStroke() {
      if (!state.isDrawing || !state.currentStroke) return;
      state.isDrawing = false;
      state.pointerId = null;

      const rawStroke = state.currentStroke;
      state.currentStroke = null;
      ctxActive.clearRect(0, 0, width, height);

      const rawCount = rawStroke.points.length;
      const simplified = rawStroke.tool === 'pen' ? simplifyRDP(rawStroke.points, 1.4) : rawStroke.points;
      state.lastRawCount = rawCount;
      state.lastRdpCount = simplified.length;

      let committed = {
        ...rawStroke,
        points: simplified,
        bbox: computeBBox(simplified, 5),
      };

      const hookResult = host.runStrokeEnd(committed);
      if (!hookResult.ephemeral && hookResult.stroke) {
        state.strokes.push(hookResult.stroke);
        // Incremental paint into static cached layer (no full redraw needed!)
        if (state.layers.cached) {
          renderStroke(ctxCached, hookResult.stroke, state.renderMode, readCssColors());
        }
      }

      drawOverlayLayer();
      updateMetrics();
    }

    stageWrap.addEventListener('pointerup', finishStroke);
    stageWrap.addEventListener('pointercancel', finishStroke);

    // UI Controls
    container.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.renderMode = btn.dataset.mode;
        container.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        rebuildCachedLayer();
        drawOverlayLayer();
      });
    });

    container.querySelectorAll('[data-layer]').forEach((cb) => {
      cb.addEventListener('change', () => {
        state.layers[cb.dataset.layer] = cb.checked;
        drawPaperLayer();
        rebuildCachedLayer();
        drawActiveLayer();
        drawOverlayLayer();
      });
    });

    function syncPluginButtons() {
      const btnSnap = container.querySelector('[data-plugin="shape-snap"]');
      const btnHigh = container.querySelector('[data-plugin="highlighter"]');
      const btnLaser = container.querySelector('[data-plugin="laser-pointer"]');

      const snapOn = host.isActive('shape-snap');
      const highOn = host.isActive('highlighter');
      const laserOn = host.isActive('laser-pointer');

      btnSnap.classList.toggle('plugin-on', snapOn);
      btnSnap.textContent = `${snapOn ? '✓' : '+'} 插件A：智能直线/圆矫正`;

      btnHigh.classList.toggle('plugin-on', highOn);
      btnHigh.textContent = `${highOn ? '✓' : '+'} 插件B：荧光笔工具`;

      btnLaser.classList.toggle('plugin-on', laserOn);
      btnLaser.textContent = `${laserOn ? '✓' : '+'} 插件C：临时激光笔`;
    }

    container.querySelectorAll('[data-plugin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.plugin;
        if (id === 'shape-snap') {
          if (host.isActive(id)) host.unregister(id);
          else host.register(shapeSnapPlugin);
        } else if (id === 'highlighter') {
          if (host.isActive(id)) {
            host.unregister(id);
          } else {
            if (host.isActive('laser-pointer')) host.unregister('laser-pointer');
            host.register(highlighterPlugin);
          }
        } else if (id === 'laser-pointer') {
          if (host.isActive(id)) {
            host.unregister(id);
          } else {
            if (host.isActive('highlighter')) host.unregister('highlighter');
            host.register(laserPlugin);
          }
        }
        syncPluginButtons();
      });
    });

    container.querySelector('[data-action="stress"]').addEventListener('click', () => {
      const colors = readCssColors();
      const batch = 500;
      for (let i = 0; i < batch; i++) {
        const x0 = 20 + Math.random() * (width - 80);
        const y0 = 20 + Math.random() * (height - 40);
        const pts = [];
        for (let k = 0; k < 10; k++) {
          pts.push({
            x: x0 + k * 5.2,
            y: y0 + Math.sin(k * 0.7 + i) * 6,
            p: 0.3 + (k % 4) * 0.12,
          });
        }
        state.strokes.push({
          tool: 'pen',
          synthetic: true,
          points: pts,
          bbox: computeBBox(pts, 4),
        });
      }
      rebuildCachedLayer();
      drawOverlayLayer();
      pushLog(
        `<strong>[Stress]</strong> 已注入 ${batch} 条历史笔迹（静态层共 ${state.strokes.length} 条）。单层全量重绘需 <strong>${state.lastFullMs.toFixed(2)} ms</strong>；现在你继续写字，活跃层仅重绘当前 1 笔！`
      );
    });

    container.querySelector('[data-action="undo"]').addEventListener('click', () => {
      if (state.strokes.length === 0) return;
      state.strokes.pop();
      rebuildCachedLayer();
      drawOverlayLayer();
      pushLog('<strong>[CommandStack]</strong> Undo：弹出栈顶笔迹并重绘静态缓存层');
    });

    container.querySelector('[data-action="clear"]').addEventListener('click', () => {
      state.strokes = [];
      state.laserTrails = [];
      state.lastRawCount = 0;
      state.lastRdpCount = 0;
      rebuildCachedLayer();
      drawOverlayLayer();
      pushLog('<strong>[Document]</strong> 已清空全部笔迹');
    });

    // React to theme changes (light <-> dark) so canvas ink stays legible
    const observer = new MutationObserver(() => {
      drawPaperLayer();
      rebuildCachedLayer();
      drawOverlayLayer();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        drawPaperLayer();
        rebuildCachedLayer();
        drawOverlayLayer();
      });
    }

    window.addEventListener('resize', resizeCanvases);
    resizeCanvases();
    pushLog('<strong>[Tip]</strong> 试着先点「注入 500 条模拟笔迹压测」，再落笔写字，对比下方「活跃层本帧耗时」与「单层全量重绘耗时」。');
  }

  window.InkArchLab = { mount: mountInkArchLab };
})();
