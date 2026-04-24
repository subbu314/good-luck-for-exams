const html = `
<div id="mini-game" class="mini-game-card">
  <div class="mini-game-title">🎡 Due Date Predictor</div>
  <div class="mini-game-desc">Spin the wheel for your exam-stress delivery prediction!</div>
  <div class="wheel-container">
    <canvas id="wheel-canvas" width="280" height="280" class="wheel-canvas"></canvas>
    <div class="wheel-pointer">▼</div>
  </div>
  <button class="game-option-btn wheel-spin-btn" id="spin-btn" onclick="window._wheelGame.spin()">
    🎡 Spin the Wheel!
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
.wheel-container {
  position: relative;
  display: inline-block;
  margin-bottom: 1rem;
}
.wheel-canvas {
  width: 280px;
  height: 280px;
  max-width: 100%;
}
.wheel-pointer {
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 1.5rem;
  color: var(--theme-dark);
  z-index: 2;
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
}
.wheel-spin-btn {
  background: linear-gradient(135deg, var(--theme), var(--theme-dark)) !important;
  color: #fff !important;
  padding: 0.8rem 2rem !important;
  font-size: 1.05rem !important;
  border-radius: 50px !important;
  border: none !important;
  cursor: pointer;
  font-family: 'Nunito', sans-serif;
  font-weight: 800;
  box-shadow: 0 6px 20px rgba(0,0,0,0.15);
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
  var predictions = [
    '🍼 Delivering... an A+ result!',
    '⏰ Labour of love: 3hrs of writing!',
    '👶 It\\'s a... PASS! Congratulations!',
    '🎉 Due date: Results day, looking good!',
    '💪 Delivering strong answers today!',
    '😅 Mild contractions... of the hand muscles!',
    '🌟 Crowning achievement incoming!',
    '📝 Pushing through... one answer at a time!'
  ];
  var colors = ['#AD1457','#D81B60','#E91E63','#F06292','#880E4F','#C2185B','#EC407A','#F48FB1'];
  var canvas = document.getElementById('wheel-canvas');
  var ctx = canvas.getContext('2d');
  var angle = 0, spinning = false;
  var sliceAngle = (2 * Math.PI) / predictions.length;

  function drawWheel() {
    ctx.clearRect(0, 0, 280, 280);
    var cx = 140, cy = 140, r = 130;
    for (var i = 0; i < predictions.length; i++) {
      var start = angle + i * sliceAngle;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + sliceAngle);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + sliceAngle / 2);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((i+1).toString(), r * 0.7, 4);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#333';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎡', cx, cy);
  }

  window._wheelGame = {
    spin: function() {
      if (spinning) return;
      spinning = true;
      document.getElementById('spin-btn').disabled = true;
      document.getElementById('game-feedback').textContent = '';
      var totalRotation = Math.PI * (6 + Math.random() * 8);
      var duration = 3000;
      var start = Date.now();
      var startAngle = angle;

      function animate() {
        var elapsed = Date.now() - start;
        var t = Math.min(elapsed / duration, 1);
        var ease = 1 - Math.pow(1 - t, 3);
        angle = startAngle + totalRotation * ease;
        drawWheel();
        if (t < 1) {
          requestAnimationFrame(animate);
        } else {
          spinning = false;
          var norm = ((angle % (2*Math.PI)) + 2*Math.PI) % (2*Math.PI);
          var pointerAngle = (2*Math.PI - norm + Math.PI/2) % (2*Math.PI);
          var idx = Math.floor(pointerAngle / sliceAngle) % predictions.length;
          document.getElementById('game-feedback').textContent = predictions[idx];
          document.getElementById('spin-btn').disabled = false;
          document.getElementById('spin-btn').textContent = '🎡 Spin Again!';
          if (typeof fireConfetti === 'function') fireConfetti();
        }
      }
      animate();
    }
  };

  drawWheel();
})();
`;

module.exports = { html, css, js };
