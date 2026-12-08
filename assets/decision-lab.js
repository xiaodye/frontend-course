/* ==========================================================================
   Reusable Architecture Decision Lab Component
   Lets learners toggle real project constraints and immediately inspect
   the recommended architecture, reasoning, runner-up, and interview caveats.
   ========================================================================== */
(function () {
  function mountDecisionLab(container, config) {
    if (!container || !config || !Array.isArray(config.dimensions) || typeof config.evaluate !== 'function') {
      return;
    }

    const selections = {};
    config.dimensions.forEach((dim) => {
      selections[dim.key] = dim.options[0].value;
    });

    function render() {
      const result = config.evaluate(selections);
      container.innerHTML = '';

      const controls = document.createElement('div');
      controls.className = 'decision-controls';

      config.dimensions.forEach((dim) => {
        const group = document.createElement('div');
        group.className = 'decision-group';

        const label = document.createElement('div');
        label.className = 'decision-label';
        label.textContent = dim.label;
        group.appendChild(label);

        const pills = document.createElement('div');
        pills.className = 'decision-pills';

        dim.options.forEach((opt) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'decision-pill' + (selections[dim.key] === opt.value ? ' active' : '');
          btn.textContent = opt.label;
          btn.addEventListener('click', () => {
            selections[dim.key] = opt.value;
            render();
          });
          pills.appendChild(btn);
        });

        group.appendChild(pills);
        controls.appendChild(group);
      });

      container.appendChild(controls);

      // Result Card
      const out = document.createElement('div');
      out.className = 'decision-output';
      out.innerHTML = `
        <div class="decision-output-head">
          <span class="decision-tag">推荐选型</span>
          <strong class="decision-pick">${result.primary}</strong>
          ${result.badge ? `<span class="badge ${result.badgeClass || 'badge-ssr'}">${result.badge}</span>` : ''}
        </div>
        <p><strong>核心原理依据：</strong>${result.why}</p>
        <p><strong>备选方案对比：</strong>${result.runnerUp}</p>
        <div class="decision-caveat">
          <strong>面试官必追问的代价：</strong>${result.caveat}
        </div>
      `;
      container.appendChild(out);
    }

    render();
  }

  window.DecisionLab = { mount: mountDecisionLab };
})();
