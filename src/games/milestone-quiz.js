const html = `
<div id="mini-game" class="mini-game-card">
  <div class="mini-game-title">📊 Growth Milestone Quiz</div>
  <div class="mini-game-desc">At what age does a child reach this milestone?</div>
  <div id="game-milestone" class="game-milestone"></div>
  <div id="game-options" class="game-options"></div>
  <div id="game-feedback" class="game-feedback"></div>
  <div id="game-score" class="game-score"></div>
</div>
`;

const css = `
.mini-game-card {
  background: #fff;
  border-radius: 20px;
  padding: 2rem;
  width: 100%;
  box-shadow: 0 10px 40px rgba(0,0,0,0.08);
  border: 2px solid var(--theme-light);
  margin-bottom: 1.5rem;
  text-align: center;
}
.mini-game-title {
  font-size: 1.4rem;
  font-weight: 900;
  color: var(--theme-dark);
  margin-bottom: 0.3rem;
}
.mini-game-desc {
  font-size: 0.9rem;
  color: #999;
  font-weight: 600;
  margin-bottom: 1.2rem;
}
.game-milestone {
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--theme);
  margin-bottom: 1rem;
  padding: 1.2rem;
  background: var(--theme-light);
  border-radius: 16px;
  line-height: 1.5;
}
.game-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
  margin-bottom: 1rem;
}
.game-option-btn {
  background: var(--theme-light);
  border: 2px solid transparent;
  border-radius: 12px;
  padding: 0.8rem;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'Nunito', sans-serif;
  color: var(--theme-dark);
}
.game-option-btn:hover { border-color: var(--theme); transform: scale(1.03); }
.game-option-btn.correct { background: #4CAF50; color: #fff; border-color: #4CAF50; }
.game-option-btn.wrong { background: #ef5350; color: #fff; border-color: #ef5350; }
.game-option-btn:disabled { cursor: default; opacity: 0.7; transform: none; }
.game-feedback {
  font-size: 1.1rem;
  font-weight: 800;
  min-height: 1.5rem;
  margin-bottom: 0.5rem;
}
.game-score {
  font-size: 0.9rem;
  font-weight: 700;
  color: #999;
}
`;

const js = `
(function() {
  var milestones = [
    { milestone: '🧸 Social smile', answer: '2 months', options: ['1 month', '2 months', '4 months', '6 months'] },
    { milestone: '🗣️ First words (mama/dada)', answer: '9-12 months', options: ['6 months', '9-12 months', '15 months', '18 months'] },
    { milestone: '🚶 Walks independently', answer: '12-15 months', options: ['9 months', '12-15 months', '18 months', '24 months'] },
    { milestone: '🧱 Builds tower of 2 blocks', answer: '15 months', options: ['9 months', '12 months', '15 months', '24 months'] },
    { milestone: '✏️ Copies a circle', answer: '3 years', options: ['2 years', '3 years', '4 years', '5 years'] },
    { milestone: '👕 Dresses without help', answer: '5 years', options: ['3 years', '4 years', '5 years', '6 years'] },
    { milestone: '🪜 Climbs stairs (one foot per step)', answer: '3 years', options: ['18 months', '2 years', '3 years', '4 years'] },
    { milestone: '🫱 Pincer grasp', answer: '9 months', options: ['6 months', '9 months', '12 months', '15 months'] },
  ];

  var current = 0, score = 0;

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
  }

  shuffle(milestones);
  var total = Math.min(milestones.length, 6);

  function showQuestion() {
    var q = milestones[current];
    document.getElementById('game-milestone').textContent = q.milestone;
    document.getElementById('game-feedback').textContent = '';
    var optEl = document.getElementById('game-options');
    optEl.innerHTML = '';
    q.options.forEach(function(opt) {
      var btn = document.createElement('button');
      btn.className = 'game-option-btn';
      btn.textContent = opt;
      btn.onclick = function() { checkAnswer(opt, btn); };
      optEl.appendChild(btn);
    });
    document.getElementById('game-score').textContent =
      'Question ' + (current + 1) + ' of ' + total + ' | Score: ' + score;
  }

  function checkAnswer(chosen, chosenBtn) {
    var q = milestones[current];
    var btns = document.querySelectorAll('#game-options .game-option-btn');
    btns.forEach(function(b) {
      b.disabled = true;
      if (b.textContent === q.answer) b.classList.add('correct');
    });
    if (chosen === q.answer) {
      score++;
      document.getElementById('game-feedback').textContent = '✅ Correct!';
      if (typeof fireConfetti === 'function') fireConfetti();
    } else {
      chosenBtn.classList.add('wrong');
      document.getElementById('game-feedback').textContent = '❌ It\\'s ' + q.answer + '!';
    }
    current++;
    if (current < total) {
      setTimeout(showQuestion, 1200);
    } else {
      setTimeout(function() {
        document.getElementById('game-feedback').textContent =
          score === total ? '🎉 Perfect! Paediatrician material!' :
          score >= 4 ? '👏 Great! Kids love you already!' :
          '📚 Time to review those milestones!';
        document.getElementById('game-score').textContent = 'Final: ' + score + '/' + total;
        document.getElementById('game-options').innerHTML =
          '<button class="game-option-btn" style="grid-column:1/-1" onclick="location.reload()">🔄 Play Again</button>';
      }, 1200);
    }
  }

  showQuestion();
})();
`;

module.exports = { html, css, js };
