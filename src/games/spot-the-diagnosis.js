const gameData = {
  questions: [
    { symptoms: '🤒🫁😮‍💨', options: ['Pneumonia', 'Migraine', 'Fracture', 'Gastritis'], answer: 0 },
    { symptoms: '💛👀🤢', options: ['Malaria', 'Jaundice', 'Anaemia', 'Dengue'], answer: 1 },
    { symptoms: '🫀💨😰', options: ['Asthma', 'GERD', 'Heart Failure', 'Anxiety'], answer: 2 },
    { symptoms: '🦵🔴🌡️', options: ['Fracture', 'DVT', 'Cellulitis', 'Gout'], answer: 3 },
    { symptoms: '🧠🌀🤮', options: ['Meningitis', 'Vertigo', 'Migraine', 'Stroke'], answer: 0 },
  ],
};

const html = `
<div id="mini-game" class="mini-game-card">
  <div class="mini-game-title">🔍 Spot the Diagnosis</div>
  <div class="mini-game-desc">Match the emoji symptoms to the correct diagnosis!</div>
  <div id="game-symptoms" class="game-symptoms"></div>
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
.game-symptoms {
  font-size: 3rem;
  margin-bottom: 1rem;
  min-height: 3.5rem;
  letter-spacing: 0.3rem;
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
  var questions = ${JSON.stringify(gameData.questions)};
  var currentQ = 0, score = 0;

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  shuffle(questions);

  function showQuestion() {
    var q = questions[currentQ];
    document.getElementById('game-symptoms').textContent = q.symptoms;
    document.getElementById('game-feedback').textContent = '';
    var optEl = document.getElementById('game-options');
    optEl.innerHTML = '';
    q.options.forEach(function(opt, i) {
      var btn = document.createElement('button');
      btn.className = 'game-option-btn';
      btn.textContent = opt;
      btn.onclick = function() { checkAnswer(i); };
      optEl.appendChild(btn);
    });
    document.getElementById('game-score').textContent =
      'Question ' + (currentQ + 1) + ' of ' + questions.length + ' | Score: ' + score;
  }

  function checkAnswer(idx) {
    var q = questions[currentQ];
    var btns = document.querySelectorAll('.game-option-btn');
    btns.forEach(function(b) { b.disabled = true; });
    btns[q.answer].classList.add('correct');
    if (idx === q.answer) {
      score++;
      document.getElementById('game-feedback').textContent = '✅ Correct!';
      if (typeof fireConfetti === 'function') fireConfetti();
    } else {
      btns[idx].classList.add('wrong');
      document.getElementById('game-feedback').textContent = '❌ It was ' + q.options[q.answer] + '!';
    }
    currentQ++;
    if (currentQ < questions.length) {
      setTimeout(showQuestion, 1200);
    } else {
      setTimeout(function() {
        document.getElementById('game-feedback').textContent =
          score === questions.length ? '🎉 Perfect score! Future doctor confirmed!' :
          score >= 3 ? '👏 Great job, Dr. in the making!' : '📚 Keep studying, you got this!';
        document.getElementById('game-score').textContent = 'Final Score: ' + score + '/' + questions.length;
        document.getElementById('game-options').innerHTML =
          '<button class="game-option-btn" style="grid-column:1/-1" onclick="location.reload()">🔄 Play Again</button>';
      }, 1200);
    }
  }

  showQuestion();
})();
`;

module.exports = { html, css, js };
