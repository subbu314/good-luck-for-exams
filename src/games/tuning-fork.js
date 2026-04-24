const html = `
<div id="mini-game" class="mini-game-card">
  <div class="mini-game-title">🎵 Tuning Fork Challenge</div>
  <div class="mini-game-desc">Test your ENT knowledge with Weber & Rinne!</div>
  <div id="game-scenario" class="game-scenario"></div>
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
.game-scenario {
  font-size: 1.05rem;
  font-weight: 700;
  color: #444;
  margin-bottom: 1rem;
  padding: 1.2rem;
  background: var(--theme-light);
  border-radius: 16px;
  line-height: 1.6;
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
  font-size: 0.9rem;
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
  var questions = [
    {
      scenario: '🎵 Weber test: Sound lateralizes to the LEFT ear. Rinne: LEFT ear BC > AC, RIGHT ear AC > BC.',
      options: ['Left conductive loss', 'Right conductive loss', 'Left sensorineural loss', 'Normal hearing'],
      answer: 0,
      explain: 'Weber lateralizes to affected side in conductive loss!'
    },
    {
      scenario: '🎵 Weber test: Sound lateralizes to the RIGHT ear. Rinne: Both ears AC > BC.',
      options: ['Right conductive loss', 'Left sensorineural loss', 'Right sensorineural loss', 'Bilateral loss'],
      answer: 1,
      explain: 'Weber lateralizes to better ear in sensorineural loss!'
    },
    {
      scenario: '🎵 Weber test: No lateralization. Rinne: Both ears AC > BC.',
      options: ['Left conductive loss', 'Right sensorineural loss', 'Normal hearing', 'Bilateral conductive'],
      answer: 2,
      explain: 'No lateralization + positive Rinne = normal!'
    },
    {
      scenario: '🎵 Weber: Lateralizes RIGHT. Rinne: RIGHT BC > AC, LEFT AC > BC.',
      options: ['Left sensorineural', 'Right sensorineural', 'Left conductive', 'Right conductive'],
      answer: 3,
      explain: 'Lateralizes to affected side + negative Rinne = conductive!'
    },
    {
      scenario: '🎵 A patient can\\'t hear whispered voice on the LEFT. Weber lateralizes RIGHT. Rinne: LEFT AC > BC.',
      options: ['Left conductive', 'Left sensorineural', 'Right conductive', 'Normal'],
      answer: 1,
      explain: 'Weber away from affected ear + positive Rinne = sensorineural!'
    },
    {
      scenario: '🔊 Which test uses a 512 Hz tuning fork placed on the mastoid then near the ear canal?',
      options: ['Weber test', 'Rinne test', 'Romberg test', 'Dix-Hallpike'],
      answer: 1,
      explain: 'Rinne compares bone vs air conduction!'
    }
  ];

  var current = 0, score = 0;

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
  }

  shuffle(questions);
  var total = Math.min(questions.length, 5);

  function showQuestion() {
    var q = questions[current];
    document.getElementById('game-scenario').textContent = q.scenario;
    document.getElementById('game-feedback').textContent = '';
    var optEl = document.getElementById('game-options');
    optEl.innerHTML = '';
    q.options.forEach(function(opt, i) {
      var btn = document.createElement('button');
      btn.className = 'game-option-btn';
      btn.textContent = opt;
      btn.onclick = function() { checkAnswer(i, btn); };
      optEl.appendChild(btn);
    });
    document.getElementById('game-score').textContent =
      'Question ' + (current + 1) + ' of ' + total + ' | Score: ' + score;
  }

  function checkAnswer(idx, chosenBtn) {
    var q = questions[current];
    var btns = document.querySelectorAll('#game-options .game-option-btn');
    btns.forEach(function(b, i) {
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
    });
    if (idx === q.answer) {
      score++;
      document.getElementById('game-feedback').textContent = '✅ ' + q.explain;
      if (typeof fireConfetti === 'function') fireConfetti();
    } else {
      chosenBtn.classList.add('wrong');
      document.getElementById('game-feedback').textContent = '❌ ' + q.explain;
    }
    current++;
    if (current < total) {
      setTimeout(showQuestion, 1800);
    } else {
      setTimeout(function() {
        document.getElementById('game-feedback').textContent =
          score === total ? '🎉 Perfect! ENT specialist material!' :
          score >= 3 ? '👏 Good ears! Keep it up!' :
          '👂 Time to tune in to those ENT notes!';
        document.getElementById('game-score').textContent = 'Final: ' + score + '/' + total;
        document.getElementById('game-options').innerHTML =
          '<button class="game-option-btn" style="grid-column:1/-1" onclick="location.reload()">🔄 Play Again</button>';
      }, 1800);
    }
  }

  showQuestion();
})();
`;

module.exports = { html, css, js };
