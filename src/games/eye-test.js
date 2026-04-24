const html = `
<div id="mini-game" class="mini-game-card">
  <div class="mini-game-title">👓 The Eye Test</div>
  <div class="mini-game-desc">Read the shrinking letters — how small can you go?</div>
  <div id="eye-chart" class="eye-chart">
    <div id="eye-letter" class="eye-letter">E</div>
    <div id="eye-line" class="eye-line">Line 1 / 8</div>
  </div>
  <div id="eye-input-area" class="eye-input-area">
    <div id="eye-options" class="game-options"></div>
  </div>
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
.eye-chart {
  background: #fff;
  border: 2px solid #eee;
  border-radius: 12px;
  padding: 2rem 1rem;
  margin-bottom: 1rem;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.eye-letter {
  font-family: 'Courier New', monospace;
  font-weight: 900;
  color: #222;
  transition: font-size 0.3s;
  letter-spacing: 0.3em;
  line-height: 1.2;
}
.eye-line {
  font-size: 0.75rem;
  color: #bbb;
  font-weight: 600;
  margin-top: 0.5rem;
}
.eye-input-area {
  margin-bottom: 0.5rem;
}
.game-options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.game-option-btn {
  background: var(--theme-light);
  border: 2px solid transparent;
  border-radius: 12px;
  padding: 0.7rem 0.5rem;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'Nunito', sans-serif;
  color: var(--theme-dark);
}
.game-option-btn:hover { border-color: var(--theme); transform: scale(1.05); }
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
  var letters = 'EFPTODZLCR';
  var sizes = [4, 3.2, 2.5, 2, 1.5, 1.1, 0.8, 0.6];
  var acuities = ['20/200', '20/100', '20/70', '20/50', '20/40', '20/30', '20/25', '20/20'];
  var line = 0, score = 0, totalLines = sizes.length;
  var currentLetters = '';

  function pickLetters(count) {
    var s = '';
    for (var i = 0; i < count; i++) {
      s += letters[Math.floor(Math.random() * letters.length)];
    }
    return s;
  }

  function showLine() {
    var count = Math.min(line + 1, 4);
    currentLetters = pickLetters(count);
    document.getElementById('eye-letter').textContent = currentLetters;
    document.getElementById('eye-letter').style.fontSize = sizes[line] + 'rem';
    document.getElementById('eye-line').textContent =
      'Line ' + (line + 1) + ' / ' + totalLines + ' (' + acuities[line] + ')';
    document.getElementById('game-feedback').textContent = '';

    var optionsEl = document.getElementById('eye-options');
    optionsEl.innerHTML = '';
    var choices = [currentLetters];
    while (choices.length < 4) {
      var fake = pickLetters(count);
      if (choices.indexOf(fake) === -1) choices.push(fake);
    }
    for (var i = choices.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = choices[i]; choices[i] = choices[j]; choices[j] = t;
    }
    choices.forEach(function(c) {
      var btn = document.createElement('button');
      btn.className = 'game-option-btn';
      btn.textContent = c;
      btn.onclick = function() { checkAnswer(c); };
      optionsEl.appendChild(btn);
    });

    document.getElementById('game-score').textContent = 'Score: ' + score;
  }

  function checkAnswer(chosen) {
    var btns = document.querySelectorAll('#eye-options .game-option-btn');
    btns.forEach(function(b) {
      b.disabled = true;
      if (b.textContent === currentLetters) b.classList.add('correct');
    });
    if (chosen === currentLetters) {
      score++;
      document.getElementById('game-feedback').textContent = '✅ Correct! ' + acuities[line] + ' vision!';
      line++;
      if (line < totalLines) {
        setTimeout(showLine, 800);
      } else {
        endGame();
      }
    } else {
      btns.forEach(function(b) {
        if (b.textContent === chosen) b.classList.add('wrong');
      });
      document.getElementById('game-feedback').textContent = '❌ Wrong! It was: ' + currentLetters;
      endGame();
    }
  }

  function endGame() {
    setTimeout(function() {
      var bestAcuity = score > 0 ? acuities[score - 1] : 'needs glasses';
      document.getElementById('game-feedback').textContent =
        score >= 7 ? '🎉 ' + acuities[score-1] + ' vision! Eagle eyes!' :
        score >= 4 ? '👓 ' + bestAcuity + ' — not bad!' :
        '🔍 ' + bestAcuity + ' — time for some specs!';
      document.getElementById('game-score').textContent = 'Reached line ' + score + '/' + totalLines;
      if (score >= 4 && typeof fireConfetti === 'function') fireConfetti();
      document.getElementById('eye-options').innerHTML =
        '<button class="game-option-btn" style="grid-column:1/-1" onclick="location.reload()">🔄 Play Again</button>';
    }, 1000);
  }

  showLine();
})();
`;

module.exports = { html, css, js };
