/* ==========================================================================
   Reusable Retrieval-Practice Quiz Component
   Used across lessons to build storage strength via immediate feedback.
   ========================================================================== */
(function () {
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  function mountQuiz(container, questions) {
    if (!container || !Array.isArray(questions)) return;

    const state = {
      answers: new Array(questions.length).fill(null),
    };

    function render() {
      container.innerHTML = '';

      questions.forEach((q, qIndex) => {
        const card = document.createElement('div');
        card.className = 'quiz-card';

        const header = document.createElement('div');
        header.className = 'quiz-q-header';
        header.textContent = `自测题 ${qIndex + 1} / ${questions.length}`;
        card.appendChild(header);

        const prompt = document.createElement('p');
        prompt.className = 'quiz-q-text';
        prompt.textContent = q.question;
        card.appendChild(prompt);

        const optsWrap = document.createElement('div');
        optsWrap.className = 'quiz-options';

        const picked = state.answers[qIndex];
        const answered = picked !== null;

        q.options.forEach((optText, oIndex) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'quiz-option';
          btn.disabled = answered;

          if (answered) {
            if (oIndex === q.correctIndex) {
              btn.classList.add('is-correct');
            } else if (oIndex === picked) {
              btn.classList.add('is-wrong');
            }
          }

          const keySpan = document.createElement('span');
          keySpan.className = 'opt-key';
          keySpan.textContent = `${LETTERS[oIndex]}.`;

          const textSpan = document.createElement('span');
          textSpan.textContent = optText;

          btn.appendChild(keySpan);
          btn.appendChild(textSpan);

          btn.addEventListener('click', () => {
            if (state.answers[qIndex] !== null) return;
            state.answers[qIndex] = oIndex;
            render();
          });

          optsWrap.appendChild(btn);
        });

        card.appendChild(optsWrap);

        const fb = document.createElement('div');
        fb.className = 'quiz-feedback';
        if (answered) {
          const isRight = picked === q.correctIndex;
          fb.classList.add('show', isRight ? 'ok' : 'wrong');
          fb.innerHTML = `<strong>${isRight ? '回答正确。' : `回答有误（正确答案是 ${LETTERS[q.correctIndex]}）。`}</strong> ${q.explanation}`;
        }
        card.appendChild(fb);

        container.appendChild(card);
      });

      const answeredCount = state.answers.filter((a) => a !== null).length;
      const correctCount = state.answers.reduce(
        (acc, ans, i) => acc + (ans === questions[i].correctIndex ? 1 : 0),
        0
      );

      const summary = document.createElement('div');
      summary.className = 'quiz-summary';

      const scoreText = document.createElement('span');
      if (answeredCount === 0) {
        scoreText.textContent = '先不看上文，凭记忆作答——主动提取比重复阅读更能建立长期记忆。';
      } else if (answeredCount < questions.length) {
        scoreText.textContent = `已完成 ${answeredCount} / ${questions.length} 题，当前答对 ${correctCount} 题。`;
      } else {
        scoreText.textContent = `全部完成：答对 ${correctCount} / ${questions.length} 题。${
          correctCount === questions.length
            ? '核心机制已掌握，可以进入下方的面试口述演练！'
            : '建议重点复盘答错题目的解析，然后点击重置再测一次。'
        }`;
      }

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn';
      resetBtn.textContent = '重置重测';
      resetBtn.disabled = answeredCount === 0;
      resetBtn.addEventListener('click', () => {
        state.answers.fill(null);
        render();
      });

      summary.appendChild(scoreText);
      summary.appendChild(resetBtn);
      container.appendChild(summary);
    }

    render();
  }

  window.CourseQuiz = { mount: mountQuiz };
})();
