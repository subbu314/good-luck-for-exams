const html = `
<div id="mini-game" class="mini-game-card">
  <div class="mini-game-title">🏥 Operation Steady Hand</div>
  <div class="mini-game-desc">Trace the path without touching the red edges!</div>
  <canvas id="steady-canvas" width="360" height="260" class="steady-canvas"></canvas>
  <div id="game-feedback" class="game-feedback">Drag your finger/mouse along the blue path!</div>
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
.steady-canvas {
  width: 100%;
  max-width: 360px;
  height: 260px;
  border: 2px solid var(--theme-light);
  border-radius: 12px;
  margin-bottom: 1rem;
  background: #fafafa;
  cursor: crosshair;
  touch-action: none;
}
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
  var canvas = document.getElementById('steady-canvas');
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var pathWidth = 40;
  var points = [];
  var numPoints = 8;
  var progress = 0, hits = 0, drawing = false, finished = false;

  for (var i = 0; i < numPoints; i++) {
    points.push({
      x: (W / (numPoints - 1)) * i,
      y: H/2 + Math.sin(i * 1.2) * 60 + (Math.cos(i * 0.8) * 30)
    });
  }

  function getPathY(x) {
    for (var i = 0; i < points.length - 1; i++) {
      if (x >= points[i].x && x <= points[i+1].x) {
        var t = (x - points[i].x) / (points[i+1].x - points[i].x);
        return points[i].y + t * (points[i+1].y - points[i].y);
      }
    }
    return points[points.length-1].y;
  }

  function drawPath() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#eee';
    ctx.fillRect(0, 0, W, H);

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y - pathWidth/2);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y - pathWidth/2);
    for (var i = points.length-1; i >= 0; i--) ctx.lineTo(points[i].x, points[i].y + pathWidth/2);
    ctx.closePath();
    ctx.fillStyle = '#e3f2fd';
    ctx.fill();
    ctx.strokeStyle = '#ef5350';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.strokeStyle = '#1976D2';
    ctx.lineWidth = 1;
    ctx.setLineDash([4,4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(points[0].x + 5, points[0].y, 8, 0, Math.PI*2);
    ctx.fillStyle = '#4CAF50';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', points[0].x + 5, points[0].y);

    ctx.beginPath();
    ctx.arc(points[points.length-1].x - 5, points[points.length-1].y, 8, 0, Math.PI*2);
    ctx.fillStyle = '#f44336';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText('E', points[points.length-1].x - 5, points[points.length-1].y);
  }

  function getPos(e) {
    var rect = canvas.getBoundingClientRect();
    var touch = e.touches ? e.touches[0] : e;
    return {
      x: (touch.clientX - rect.left) * (W / rect.width),
      y: (touch.clientY - rect.top) * (H / rect.height)
    };
  }

  function onMove(e) {
    if (!drawing || finished) return;
    e.preventDefault();
    var pos = getPos(e);
    var pathY = getPathY(pos.x);
    var dist = Math.abs(pos.y - pathY);

    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 3, 0, Math.PI*2);
    ctx.fillStyle = dist > pathWidth/2 ? '#ef5350' : '#4CAF50';
    ctx.fill();

    if (dist > pathWidth/2) hits++;
    progress = Math.max(progress, pos.x / W);

    document.getElementById('game-score').textContent =
      'Progress: ' + Math.round(progress*100) + '% | Hits: ' + hits;

    if (progress > 0.95) {
      finished = true;
      drawing = false;
      var fb = document.getElementById('game-feedback');
      if (hits <= 3) {
        fb.textContent = '🎉 Surgical precision! Steady hands!';
        if (typeof fireConfetti === 'function') fireConfetti();
      } else if (hits <= 10) {
        fb.textContent = '👏 Good work! Minor tremors only!';
      } else {
        fb.textContent = '😅 A bit shaky! ' + hits + ' edge touches. Try again?';
      }
    }
  }

  canvas.addEventListener('mousedown', function(e) { drawing = true; onMove(e); });
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseup', function() { drawing = false; });
  canvas.addEventListener('touchstart', function(e) { drawing = true; onMove(e); }, {passive:false});
  canvas.addEventListener('touchmove', onMove, {passive:false});
  canvas.addEventListener('touchend', function() { drawing = false; });

  drawPath();
})();
`;

module.exports = { html, css, js };
