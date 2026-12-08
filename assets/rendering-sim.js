/* ==========================================================================
   Reusable Rendering Request-Lifecycle Simulator Component
   Visualizes network/server/main-thread stages and live browser screen state.
   ========================================================================== */
(function () {
  function mountSimulator(container, config) {
    if (!container || !config || !config.modes) return;

    const modeKeys = Object.keys(config.modes);
    const state = {
      mode: modeKeys[0],
      stepIndex: 0,
      cartCount: 0,
      toastText: '',
      toastType: '',
    };

    function render() {
      const modeData = config.modes[state.mode];
      const steps = modeData.steps;
      const step = steps[state.stepIndex];

      container.innerHTML = '';

      // Header with mode tabs & prev/next controls
      const header = document.createElement('div');
      header.className = 'sim-header';

      const tabs = document.createElement('div');
      tabs.className = 'sim-tabs';
      modeKeys.forEach((key) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sim-tab' + (state.mode === key ? ' active' : '');
        btn.dataset.mode = key;
        btn.textContent = config.modes[key].label;
        btn.addEventListener('click', () => {
          state.mode = key;
          state.stepIndex = 0;
          state.cartCount = 0;
          state.toastText = '';
          state.toastType = '';
          render();
        });
        tabs.appendChild(btn);
      });

      const controls = document.createElement('div');
      controls.className = 'sim-controls';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'btn';
      prevBtn.textContent = '← 上一步';
      prevBtn.disabled = state.stepIndex === 0;
      prevBtn.addEventListener('click', () => {
        state.stepIndex = Math.max(0, state.stepIndex - 1);
        state.toastText = '';
        state.toastType = '';
        render();
      });

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn btn-primary';
      nextBtn.textContent = state.stepIndex === steps.length - 1 ? '重头演示' : '下一步 →';
      nextBtn.addEventListener('click', () => {
        if (state.stepIndex === steps.length - 1) {
          state.stepIndex = 0;
          state.cartCount = 0;
        } else {
          state.stepIndex += 1;
        }
        state.toastText = '';
        state.toastType = '';
        render();
      });

      controls.appendChild(prevBtn);
      controls.appendChild(nextBtn);
      header.appendChild(tabs);
      header.appendChild(controls);
      container.appendChild(header);

      // Stepper buttons
      const stepper = document.createElement('div');
      stepper.className = 'sim-stepper';
      steps.forEach((s, idx) => {
        const sBtn = document.createElement('button');
        sBtn.type = 'button';
        sBtn.className = 'sim-step-btn';
        if (idx === state.stepIndex) sBtn.classList.add('current');
        else if (idx < state.stepIndex) sBtn.classList.add('passed');

        sBtn.innerHTML = `<span class="step-time">${s.time}</span><span class="step-label">${idx + 1}. ${s.shortLabel}</span>`;
        sBtn.addEventListener('click', () => {
          state.stepIndex = idx;
          state.toastText = '';
          state.toastType = '';
          render();
        });
        stepper.appendChild(sBtn);
      });
      container.appendChild(stepper);

      // Two-column body: mechanism explanation + mock browser viewport
      const body = document.createElement('div');
      body.className = 'sim-body';

      const detail = document.createElement('div');
      detail.className = 'sim-detail';
      detail.innerHTML = `
        <h4>${step.title}</h4>
        <p><strong>服务端：</strong>${step.server}</p>
        <p><strong>浏览器：</strong>${step.browser}</p>
      `;

      const metricsRow = document.createElement('div');
      metricsRow.className = 'sim-metrics';
      ['TTFB', 'FCP', 'TTI'].forEach((m) => {
        const pill = document.createElement('span');
        pill.className = 'metric-pill';
        const status = step.metrics[m];
        if (status === 'reached') {
          pill.classList.add('lit');
          pill.textContent = `✓ ${m} 达成`;
        } else if (status === 'warn') {
          pill.classList.add('warn');
          pill.textContent = `⏳ ${m} 滞后`;
        } else {
          pill.textContent = `○ ${m} 未达`;
        }
        metricsRow.appendChild(pill);
      });
      detail.appendChild(metricsRow);
      body.appendChild(detail);

      // Mock Browser Viewport
      const browser = document.createElement('div');
      browser.className = 'mock-browser';
      browser.innerHTML = `
        <div class="mock-chrome">
          <span class="mock-dots"><span></span><span></span><span></span></span>
          <span>https://shop.example/item/42</span>
        </div>
      `;

      const screen = document.createElement('div');
      screen.className = 'mock-screen';

      if (step.screen === 'blank') {
        screen.innerHTML = `<div class="mock-blank">白屏（仅收到空壳 HTML 或尚未收到响应）</div>`;
      } else if (step.screen === 'loading') {
        screen.innerHTML = `<div class="mock-blank">⏳ JS 已启动，正在异步拉取商品 API 数据…</div>`;
      } else if (step.screen === 'static' || step.screen === 'interactive') {
        const isInteractive = step.screen === 'interactive';
        const prod = document.createElement('div');
        prod.className = 'mock-product';
        prod.innerHTML = `
          <div class="mock-product-title">机械键盘 Keychron Q1 Pro</div>
          <div class="mock-product-price">¥1,199 · 现货</div>
        `;

        const actionBtn = document.createElement('button');
        actionBtn.type = 'button';
        actionBtn.className = 'mock-action-btn' + (isInteractive ? '' : ' frozen');
        actionBtn.textContent = isInteractive
          ? `加入购物车（已加 ${state.cartCount} 件）`
          : '加入购物车（点我试试）';

        actionBtn.addEventListener('click', () => {
          if (!isInteractive) {
            state.toastType = 'error';
            state.toastText =
              '点击无效！HTML 已经画在屏幕上，但客户端 JS 还没完成水合（Hydration），事件监听尚未绑定——这就是“恐怖谷”。';
          } else {
            state.cartCount += 1;
            state.toastType = 'ok';
            state.toastText = `交互生效！事件监听器已就绪，购物车数量更新为 ${state.cartCount}。`;
          }
          render();
        });

        prod.appendChild(actionBtn);

        const toast = document.createElement('div');
        toast.className = 'mock-toast' + (state.toastType ? ' ' + state.toastType : '');
        toast.textContent =
          state.toastText ||
          (isInteractive
            ? '页面已完全可交互（TTI 达成），试着点击上方按钮。'
            : '内容已可见（FCP 达成），但 JS 正在下载/执行。试着点击上方按钮！');
        prod.appendChild(toast);

        screen.appendChild(prod);
      }

      browser.appendChild(screen);
      body.appendChild(browser);
      container.appendChild(body);
    }

    render();
  }

  window.RenderingSim = { mount: mountSimulator };
})();
