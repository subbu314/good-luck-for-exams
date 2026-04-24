const html = `
<div id="mini-game" class="mini-game-card">
  <div class="mini-game-title">📈 ECG or Modern Art?</div>
  <div class="mini-game-desc">Is this squiggle a real ECG pattern or just random art?</div>
  <canvas id="ecg-canvas" width="400" height="180" class="ecg-canvas"></canvas>
  <div id="game-options" class="game-options">
    <button class="game-option-btn ecg-btn" id="btn-ecg" onclick="window._ecgGame.guess('ecg')">📟 Real ECG</button>
    <button class="game-option-btn ecg-btn" id="btn-art" onclick="window._ecgGame.guess('art')">🎨 Modern Art</button>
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
.ecg-canvas {
  width: 100%;
  max-width: 400px;
  height: 180px;
  border: 2px solid var(--theme-light);
  border-radius: 12px;
  margin-bottom: 1rem;
  background: #f9f9f9;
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
  var canvas = document.getElementById('ecg-canvas');
  var ctx = canvas.getContext('2d');
  var round = 0, score = 0, total = 5, currentAnswer = '';

  function drawECG(isReal) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = isReal ? '#1976D2' : '#e91e63';
    ctx.lineWidth = 2;
    ctx.beginPath();
    var y = canvas.height / 2;
    ctx.moveTo(0, y);
    for (var x = 0; x < canvas.width; x += 2) {
      if (isReal) {
        var phase = (x % 80) / 80;
        if (phase < 0.1) y = canvas.height/2 - Math.sin(phase*Math.PI*10)*8;
        else if (phase < 0.2) y = canvas.height/2 + 5;
        else if (phase < 0.25) y = canvas.height/2 - 60;
        else if (phase < 0.3) y = canvas.height/2 + 25;
        else if (phase < 0.35) y = canvas.height/2 - 10;
        else if (phase < 0.6) y = canvas.height/2 + Math.sin((phase-0.35)*Math.PI*4)*5;
        else y = canvas.height/2 + Math.sin(phase*2)*2;
      } else {
        y = canvas.height/2 + Math.sin(x*0.05 + Math.random()*2)*40 + Math.cos(x*0.1)*20*(Math.random()-0.5);
      }
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function newRound() {
    currentAnswer = Math.random() > 0.5 ? 'ecg' : 'art';
    drawECG(currentAnswer === 'ecg');
    document.getElementById('game-feedback').textContent = '';
    document.getElementById('btn-ecg').disabled = false;
    document.getElementById('btn-art').disabled = false;
    document.getElementById('btn-ecg').className = 'game-option-btn ecg-btn';
    document.getElementById('btn-art').className = 'game-option-btn ecg-btn';
    document.getElementById('game-score').textContent =
      'Round ' + (round + 1) + ' of ' + total + ' | Score: ' + score;
  }

  window._ecgGame = {
    guess: function(choice) {
      document.getElementById('btn-ecg').disabled = true;
      document.getElementById('btn-art').disabled = true;
      var correctBtn = currentAnswer === 'ecg' ? 'btn-ecg' : 'btn-art';
      var chosenBtn = choice === 'ecg' ? 'btn-ecg' : 'btn-art';
      document.getElementById(correctBtn).classList.add('correct');
      if (choice === currentAnswer) {
        score++;
        document.getElementById('game-feedback').textContent = '✅ Correct!';
        if (typeof fireConfetti === 'function') fireConfetti();
      } else {
        document.getElementById(chosenBtn).classList.add('wrong');
        document.getElementById('game-feedback').textContent =
          '❌ That was ' + (currentAnswer === 'ecg' ? 'a real ECG!' : 'modern art!');
      }
      round++;
      if (round < total) {
        setTimeout(newRound, 1200);
      } else {
        setTimeout(function() {
          document.getElementById('game-feedback').textContent =
            score >= 4 ? '🎉 ECG expert! Cardiologists hate this trick!' :
            score >= 2 ? '👏 Not bad, future cardiologist!' : '🎨 Maybe try art school?';
          document.getElementById('game-score').textContent = 'Final: ' + score + '/' + total;
          document.getElementById('game-options').innerHTML =
            '<button class="game-option-btn" style="grid-column:1/-1" onclick="location.reload()">🔄 Play Again</button>';
        }, 1200);
      }
    }
  };

  newRound();
})();
`;

module.exports = { html, css, js };
