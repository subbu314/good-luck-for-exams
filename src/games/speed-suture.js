const html = `
<div id="mini-game" class="mini-game-card">
  <div class="mini-game-title">🪡 Speed Suture</div>
  <div class="mini-game-desc">Tap as fast as you can in 5 seconds to complete the suture!</div>
  <div class="suture-wound" id="suture-wound">
    <div class="suture-fill" id="suture-fill"></div>
  </div>
  <div id="suture-count" class="suture-count">0 stitches</div>
  <div id="suture-timer" class="suture-timer">5.0s</div>
  <button class="game-option-btn suture-tap-btn" id="suture-btn" onclick="window._sutureGame.tap()">
    🪡 Start Tapping!
  </button>
  <div id="game-feedback" class="game-feedback"></div>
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
.suture-wound {
  width: 100%;
  height: 30px;
  background: #ffcdd2;
  border-radius: 15px;
  overflow: hidden;
  margin-bottom: 0.8rem;
  border: 2px solid #ef9a9a;
  position: relative;
}
.suture-fill {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #4CAF50, #66BB6A);
  border-radius: 15px;
  transition: width 0.1s;
}
.suture-count {
  font-size: 1.3rem;
  font-weight: 900;
  color: var(--theme);
  margin-bottom: 0.3rem;
}
.suture-timer {
  font-size: 1.1rem;
  font-weight: 700;
  color: #999;
  margin-bottom: 0.8rem;
  font-variant-numeric: tabular-nums;
}
.suture-tap-btn {
  background: linear-gradient(135deg, var(--theme), var(--theme-dark)) !important;
  color: #fff !important;
  padding: 1rem 2.5rem !important;
  font-size: 1.1rem !important;
  border-radius: 50px !important;
  border: none !important;
  cursor: pointer;
  font-family: 'Nunito', sans-serif;
  font-weight: 800;
  box-shadow: 0 6px 20px rgba(0,0,0,0.15);
  transition: all 0.15s;
  user-select: none;
  -webkit-user-select: none;
}
.suture-tap-btn:active {
  transform: scale(0.95) !important;
}
.game-feedback {
  font-size: 1.1rem;
  font-weight: 800;
  min-height: 1.5rem;
  margin-top: 0.8rem;
}
`;

const js = `
(function() {
  var taps = 0, started = false, finished = false, timerInterval;
  var TARGET = 30, DURATION = 5000;
  var startTime;

  window._sutureGame = {
    tap: function() {
      if (finished) return;
      if (!started) {
        started = true;
        startTime = Date.now();
        document.getElementById('suture-btn').textContent = '🪡 TAP TAP TAP!';
        timerInterval = setInterval(updateTimer, 50);
      }
      taps++;
      var pct = Math.min((taps / TARGET) * 100, 100);
      document.getElementById('suture-fill').style.width = pct + '%';
      document.getElementById('suture-count').textContent = taps + ' stitches';
      if (taps >= TARGET && !finished) {
        endGame(true);
      }
    }
  };

  function updateTimer() {
    var elapsed = Date.now() - startTime;
    var remaining = Math.max(0, (DURATION - elapsed) / 1000);
    document.getElementById('suture-timer').textContent = remaining.toFixed(1) + 's';
    if (elapsed >= DURATION) {
      endGame(false);
    }
  }

  function endGame(completed) {
    finished = true;
    clearInterval(timerInterval);
    var btn = document.getElementById('suture-btn');
    var fb = document.getElementById('game-feedback');
    if (completed || taps >= TARGET) {
      var elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      fb.textContent = '🎉 Wound closed in ' + elapsed + 's! ' + taps + ' stitches!';
      document.getElementById('suture-fill').style.width = '100%';
      if (typeof fireConfetti === 'function') fireConfetti();
    } else {
      fb.textContent = taps >= 20 ? '👏 ' + taps + ' stitches! Almost there!' :
        taps >= 10 ? '🩹 ' + taps + ' stitches. The patient is patient...' :
        '😅 ' + taps + ' stitches. Maybe try orthopedics?';
    }
    btn.disabled = true;
    btn.textContent = completed || taps >= TARGET ? '✅ Suture Complete!' : "⏱️ Time's Up!";
    setTimeout(function() {
      btn.disabled = false;
      btn.textContent = '🔄 Play Again';
      btn.onclick = function() { location.reload(); };
    }, 3000);
  }
})();
`;

module.exports = { html, css, js };
