/* ==========================================================================
   Reusable Interactive Component: Micro-Frontend Isolation & Architecture Lab
   Lets learners inject real-world conflicts (JS pollution, CSS collision,
   full-screen modal) across iframe, qiankun, micro-app, and wujie.
   ========================================================================== */
(function () {
  const ARCH_DATA = {
    iframe: {
      tabLabel: '原生 iframe',
      title: '基线对照：原生 iframe（浏览器级完全隔离）',
      specs: {
        js: '独立原生 Window 上下文',
        css: '独立 Document 样式树',
        dom: '嵌入独立子文档视口',
        cost: '零改造 · 体验硬伤难绕开',
      },
      summary:
        '隔离性拉满的“老前辈”，也是国内微前端框架试图超越的基线：天然免疫 JS/CSS 冲突，但弹窗被困、URL 刷新丢失与白屏重建决定了它难以胜任复杂 B 端融合。',
      experiments: {
        js: {
          status: 'ok',
          hostRole: 'admin',
          subRole: 'guest',
          detail:
            '【JS 隔离：完美】子应用改写的是 iframe.contentWindow.userRole，主应用 window.userRole 纹丝不动，零额外运行时代理开销。',
        },
        css: {
          status: 'ok',
          hostLeaked: false,
          detail:
            '【CSS 隔离：完美】iframe 拥有独立文档与 CSSOM，子应用注入全局 .btn 样式不会渗透到主应用导航栏。',
        },
        modal: {
          status: 'danger',
          scope: 'subapp',
          broken: false,
          modalTitle: '子应用弹窗被困住了',
          modalBody: '遮罩层只能盖住右侧 iframe 区域，无法居中覆盖左侧菜单和顶部导航栏。',
          detail:
            '【弹窗体验：硬伤】弹窗受限于 iframe 矩形边界（Why Not Iframe 核心痛点），不仅无法全屏遮罩，Dropdown / Tooltip 超出边界也会被裁剪。',
        },
      },
    },
    qiankun: {
      tabLabel: 'qiankun（蚂蚁）',
      title: '路线一：qiankun（HTML Entry + Proxy JS 沙箱）',
      specs: {
        js: 'ProxySandbox 拦截 fakeWindow',
        css: '默认动态卸载 / 可选 Scoped 或 Shadow DOM',
        dom: '直接挂载至主应用容器 DOM',
        cost: '需导出生命周期 · Vite/ESM 需适配或升 3.0',
      },
      summary:
        '国内普及度最高的基石方案（基于 single-spa 封装）。靠 import-html-entry 拉取子应用并直接挂入主应用 DOM，交互如 SPA 般丝滑，但 CSS 隔离与 body 弹窗之间存在经典取舍。',
      hasStrictToggle: true,
      experiments: {
        js: {
          status: 'ok',
          hostRole: 'admin',
          subRole: 'guest (fakeWindow)',
          detail:
            '【JS 隔离：Proxy 沙箱】qiankun 为子应用构造 Proxy 代理对象拦截属性写入，userRole="guest" 仅落在子应用专属 fakeWindow 中，主应用保持 "admin"；卸载时一并清理副作用。',
        },
        css: {
          status: 'danger',
          hostLeaked: true,
          detail:
            '【CSS 隔离：默认会串台！】qiankun 默认仅在卸载子应用时移除其 style 标签——在同时运行期，子应用同名 .btn 样式直接污染了主应用顶部按钮！勾选上方 strictStyleIsolation（Shadow DOM）试试看会发生什么。',
        },
        cssStrict: {
          status: 'ok',
          hostLeaked: false,
          detail:
            '【CSS 隔离：Shadow DOM 已阻断】开启 strictStyleIsolation 后，子应用 DOM 被包进 ShadowRoot，主应用按钮不再受 .btn 样式污染——但请立刻点击“实验 C”看看弹窗会发生什么！',
        },
        modal: {
          status: 'ok',
          scope: 'host',
          broken: false,
          modalTitle: '全屏居中弹窗生效',
          modalBody: '因为子应用与主应用共享 document，弹窗挂到 body 后可完美覆盖整页。',
          detail:
            '【弹窗体验：原生全屏】默认模式下，AntD / Element 的 Modal 挂载到主应用 document.body 后可全屏居中遮罩；但主子应用需约定 CSS 前缀（prefixCls）防止样式冲突。',
        },
        modalStrict: {
          status: 'warn',
          scope: 'host',
          broken: true,
          modalTitle: '弹窗样式丢失！（经典坑）',
          modalBody: 'Modal 逃出 ShadowRoot 挂到了主应用 body，子应用 Shadow DOM 里的样式照不到它！',
          detail:
            '【面试经典坑：Shadow DOM 样式逃逸】开启 strictStyleIsolation 后，组件库默认把 Modal / Popover 插入主应用 document.body，脱离了 ShadowRoot 边界，导致弹窗彻底丢失样式——这也是生产环境常改用 Scoped 前缀（experimentalStyleIsolation）或自定义挂载容器的原因。',
        },
      },
    },
    microapp: {
      tabLabel: 'micro-app（京东）',
      title: '路线二：micro-app（类 Web Component + 双沙箱模式）',
      specs: {
        js: '默认 with+Proxy · 1.0 支持 iframe 沙箱',
        css: '模拟 Shadow DOM（选择器自动加前缀）',
        dom: '自定义标签 <micro-app> 内渲染',
        cost: '极低（子应用基本只需配 CORS）',
      },
      summary:
        '京东零售开源的组件化微前端方案。像写 <micro-app url="..."> 组件一样嵌入子应用；刻意用“模拟 Shadow DOM + 选择器改写”避开原生 Shadow DOM 对 React 事件代理的兼容问题，1.0 引入 iframe 沙箱补齐 Vite 支持。',
      experiments: {
        js: {
          status: 'ok',
          hostRole: 'admin',
          subRole: 'guest (Proxy/iframe)',
          detail:
            '【JS 隔离：双模式可选】默认用 with + Proxy 劫持作用域（主应用 window.userRole 保持 "admin"）；遇到 Vite / ESM 或严格模式脚本时，可切换开启 iframe 沙箱获得原生级隔离。',
        },
        css: {
          status: 'ok',
          hostLeaked: false,
          detail:
            '【CSS 隔离：模拟 Shadow DOM】框架解析子应用样式表并自动加上 micro-app[name=order] 选择器前缀，主应用按钮零污染，同时避免原生 Shadow DOM 破坏 React 16/17 合成事件冒泡的问题。',
        },
        modal: {
          status: 'ok',
          scope: 'host',
          broken: false,
          modalTitle: '全屏弹窗 + 样式保留',
          modalBody: '子应用位于主应用文档流中，弹窗可全屏居中，框架对常见弹层挂点做了重定向补丁。',
          detail:
            '【弹窗体验：兼顾全屏与兼容】因为未启用强边界的原生 Shadow DOM，且框架劫持了部分 document.body 插入操作指向子应用容器，全屏定位与样式都能较平稳工作。',
        },
      },
    },
    wujie: {
      tabLabel: 'wujie 无界（腾讯）',
      title: '路线三：无界 wujie（Web Component DOM + iframe JS 沙箱）',
      specs: {
        js: '隐藏同源 iframe 原生运行（完美支持 Vite）',
        css: '浏览器原生 Shadow DOM 硬隔离',
        dom: '劫持 iframe DOM 投影进主应用 ShadowRoot',
        cost: '极低 · 天然支持保活（alive）与预加载',
      },
      summary:
        '腾讯开源的“DOM 与 JS 分离”架构：把子应用 JS 丢进隐藏的同源 iframe 享受原生沙箱与 Vite 支持，同时劫持 iframe.document 把真实 DOM 渲染到主应用的 Shadow DOM 里，一举绕开传统 iframe 的 UI 硬伤。',
      experiments: {
        js: {
          status: 'ok',
          hostRole: 'admin',
          subRole: 'guest (同源 iframe)',
          detail:
            '【JS 隔离：原生同源 iframe】子应用代码真正在独立同源 iframe 里执行，不靠 with(proxy) 模拟，零全局污染、原生兼容 ESM / Vite，且切换菜单时可保留 iframe 实例实现应用级保活。',
        },
        css: {
          status: 'ok',
          hostLeaked: false,
          detail:
            '【CSS 隔离：原生 Shadow DOM】子应用 UI 投影在主应用的 Web Component ShadowRoot 中，由浏览器渲染引擎底层硬隔离，主应用顶部按钮完全不受影响。',
        },
        modal: {
          status: 'ok',
          scope: 'host',
          broken: false,
          modalTitle: '全屏遮罩 + Shadow 样式不丢',
          modalBody: 'wujie 劫持子应用 document.body 指向 ShadowRoot 内容器并修正视口定位，实现全屏且不丢样式。',
          detail:
            '【弹窗体验：劫持投影破局】子应用往 document.body 插弹窗时，被 wujie 重定向进 ShadowRoot 内部的虚拟 body，既拿到 Shadow DOM 内的完整样式，又能覆盖主应用全屏（仅需留意极少数全局字体 @font-face 与弹窗层级细节）。',
        },
      },
    },
  };

  function mount(container) {
    if (!container) return;

    const state = {
      arch: 'iframe',
      strictShadow: false,
      activeExps: {
        js: false,
        css: false,
        modal: false,
      },
    };

    function resetExps() {
      state.activeExps.js = false;
      state.activeExps.css = false;
      state.activeExps.modal = false;
    }

    function render() {
      const cfg = ARCH_DATA[state.arch];
      const cssExp =
        state.arch === 'qiankun' && state.strictShadow
          ? cfg.experiments.cssStrict
          : cfg.experiments.css;
      const modalExp =
        state.arch === 'qiankun' && state.strictShadow
          ? cfg.experiments.modalStrict
          : cfg.experiments.modal;

      const hostRole = state.activeExps.js ? cfg.experiments.js.hostRole : 'admin';
      const subRole = state.activeExps.js ? cfg.experiments.js.subRole : 'admin';
      const hostBtnLeaked = state.activeExps.css && cssExp.hostLeaked;

      const anyTriggered =
        state.activeExps.js || state.activeExps.css || state.activeExps.modal;

      const diagBlocks = [];
      if (state.activeExps.js) {
        diagBlocks.push(
          `<div class="mfe-diag-item ${cfg.experiments.js.status}">${cfg.experiments.js.detail}</div>`
        );
      }
      if (state.activeExps.css) {
        diagBlocks.push(
          `<div class="mfe-diag-item ${cssExp.status}">${cssExp.detail}</div>`
        );
      }
      if (state.activeExps.modal) {
        diagBlocks.push(
          `<div class="mfe-diag-item ${modalExp.status}">${modalExp.detail}</div>`
        );
      }

      const modalMarkup = state.activeExps.modal
        ? `<div class="mfe-modal-overlay">
             <div class="mfe-modal-card ${modalExp.broken ? 'broken-style' : ''}">
               <div class="mfe-modal-title">${modalExp.modalTitle}</div>
               <div>${modalExp.modalBody}</div>
             </div>
           </div>`
        : '';

      container.innerHTML = `
        <div class="sim-header">
          <div class="sim-tabs" role="tablist">
            ${Object.keys(ARCH_DATA)
              .map(
                (key) => `
              <button type="button" class="sim-tab ${state.arch === key ? 'active' : ''}" data-arch="${key}" data-mode="mfe">
                ${ARCH_DATA[key].tabLabel}
              </button>`
              )
              .join('')}
          </div>
          <div class="sim-controls">
            <button type="button" class="btn" data-action="reset" ${anyTriggered ? '' : 'disabled'}>重置实验</button>
          </div>
        </div>

        <div class="mfe-specs">
          <div class="mfe-spec-cell">
            <span class="mfe-spec-label">JS 运行时沙箱</span>
            <span class="mfe-spec-val">${cfg.specs.js}</span>
          </div>
          <div class="mfe-spec-cell">
            <span class="mfe-spec-label">CSS 样式隔离</span>
            <span class="mfe-spec-val">${cfg.specs.css}</span>
          </div>
          <div class="mfe-spec-cell">
            <span class="mfe-spec-label">DOM 承载位置</span>
            <span class="mfe-spec-val">${cfg.specs.dom}</span>
          </div>
          <div class="mfe-spec-cell">
            <span class="mfe-spec-label">改造与构建兼容</span>
            <span class="mfe-spec-val">${cfg.specs.cost}</span>
          </div>
        </div>

        <div class="mfe-actions">
          <button type="button" class="mfe-exp-btn ${state.activeExps.js ? 'active' : ''}" data-exp="js">
            实验 A：子应用改写 window.userRole
          </button>
          <button type="button" class="mfe-exp-btn ${state.activeExps.css ? 'active' : ''}" data-exp="css">
            实验 B：子应用声明全局 .btn 变红
          </button>
          <button type="button" class="mfe-exp-btn ${state.activeExps.modal ? 'active' : ''}" data-exp="modal">
            实验 C：子应用弹出全屏 Modal
          </button>
          ${
            cfg.hasStrictToggle
              ? `<label class="mfe-option-toggle">
                   <input type="checkbox" data-action="toggle-strict" ${state.strictShadow ? 'checked' : ''} />
                   <span>开启 strictStyleIsolation (Shadow DOM)</span>
                 </label>`
              : ''
          }
        </div>

        <div class="sim-body">
          <div class="mfe-stage">
            <div class="mock-chrome">
              <span class="mock-dots"><span></span><span></span><span></span></span>
              <span>admin.corp.cn/order-subapp（基座主应用视口）</span>
            </div>
            <div class="mfe-host-topbar">
              <span class="mfe-host-title">主应用顶栏（Vue 3 基座）</span>
              <span class="mfe-host-btn ${hostBtnLeaked ? 'leaked' : ''}">
                ${hostBtnLeaked ? '.btn 主应用按钮（被染红！）' : '.btn 主应用按钮'}
              </span>
            </div>
            <div class="mfe-shell-grid">
              <div class="mfe-sidebar">
                <div class="mfe-sidebar-item">工作台</div>
                <div class="mfe-sidebar-item active">订单子应用</div>
                <div class="mfe-sidebar-item">风控子应用</div>
              </div>
              <div class="mfe-subapp-pane">
                <div class="mfe-subapp-tag">子应用区域（React 18 订单系统）</div>
                <div class="mfe-state-readout">
                  <div class="mfe-state-row ${state.activeExps.js ? 'safe' : ''}">
                    <span>主应用 window.userRole</span>
                    <strong>"${hostRole}"</strong>
                  </div>
                  <div class="mfe-state-row ${state.activeExps.js ? 'warn' : ''}">
                    <span>子应用 window.userRole</span>
                    <strong>"${subRole}"</strong>
                  </div>
                </div>
                <button type="button" class="mfe-sub-btn ${state.activeExps.css ? 'styled-red' : ''}">
                  .btn 子应用按钮
                </button>
                ${modalExp.scope === 'subapp' ? modalMarkup : ''}
              </div>
            </div>
            ${modalExp.scope === 'host' ? modalMarkup : ''}
          </div>

          <div class="sim-detail">
            <h4>${cfg.title}</h4>
            <p style="margin-bottom: 0.5rem;">${cfg.summary}</p>
            ${
              diagBlocks.length > 0
                ? `<div class="mfe-diag-list">${diagBlocks.join('')}</div>`
                : `<p style="font-size: 0.84rem; color: var(--ink-muted); margin-bottom: 0;">点击上方的 <strong>实验 A / B / C</strong> 注入真实冲突，观察左侧画面与底层隔离机制的变化。切到 <strong>qiankun</strong> 时，别忘了试着勾选 <code>strictStyleIsolation</code> 对比弹窗差异。</p>`
            }
          </div>
        </div>
      `;

      container.querySelectorAll('[data-arch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.arch = btn.getAttribute('data-arch');
          if (state.arch !== 'qiankun') state.strictShadow = false;
          render();
        });
      });

      container.querySelectorAll('[data-exp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-exp');
          state.activeExps[key] = !state.activeExps[key];
          render();
        });
      });

      const strictToggle = container.querySelector('[data-action="toggle-strict"]');
      if (strictToggle) {
        strictToggle.addEventListener('change', (e) => {
          state.strictShadow = e.target.checked;
          render();
        });
      }

      const resetBtn = container.querySelector('[data-action="reset"]');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          resetExps();
          render();
        });
      }
    }

    render();
  }

  window.MfeSandboxSim = { mount: mount };
})();
