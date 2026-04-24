const html = `
<div id="mini-game" class="mini-game-card">
  <div class="mini-game-title">👶 Baby Name or Medical Term?</div>
  <div class="mini-game-desc">Is it a real baby name or an OBG/medical term?</div>
  <div id="game-word" class="game-word"></div>
  <div id="game-options" class="game-options">
    <button class="game-option-btn" id="btn-baby" onclick="window._nameGame.guess('baby')">👶 Baby Name</button>
    <button class="game-option-btn" id="btn-term" onclick="window._nameGame.guess('term')">📋 Medical Term</button>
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
.game-word {
  font-size: 2rem;
  font-weight: 900;
  color: var(--theme);
  margin-bottom: 1rem;
  padding: 1rem;
  background: var(--theme-light);
  border-radius: 16px;
  letter-spacing: 0.05em;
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
  var items = [
    { word: 'Braxton', type: 'baby', hint: 'A popular baby name!' },
    { word: 'Lochia', type: 'term', hint: 'Post-delivery vaginal discharge' },
    { word: 'Amara', type: 'baby', hint: 'Means "grace" in many languages' },
    { word: 'Gravida', type: 'term', hint: 'Number of pregnancies' },
    { word: 'Keira', type: 'baby', hint: 'Irish origin baby name' },
    { word: 'Meconium', type: 'term', hint: 'First stool of a newborn' },
    { word: 'Elara', type: 'baby', hint: 'Greek mythology name' },
    { word: 'Colostrum', type: 'term', hint: 'First form of breast milk' },
    { word: 'Nadia', type: 'baby', hint: 'Means "hope" in several languages' },
    { word: 'Effacement', type: 'term', hint: 'Thinning of the cervix' },
    { word: 'Zara', type: 'baby', hint: 'Arabic origin, means flower' },
    { word: 'Episiotomy', type: 'term', hint: 'Surgical cut during delivery' },
  ];

  var current = 0, score = 0;

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
  }

  shuffle(items);
  var total = Math.min(items.length, 8);

  function showWord() {
    var item = items[current];
    document.getElementById('game-word').textContent = item.word;
    document.getElementById('game-feedback').textContent = '';
    document.getElementById('btn-baby').disabled = false;
    document.getElementById('btn-term').disabled = false;
    document.getElementById('btn-baby').className = 'game-option-btn';
    document.getElementById('btn-term').className = 'game-option-btn';
    document.getElementById('game-score').textContent =
      'Round ' + (current + 1) + ' of ' + total + ' | Score: ' + score;
  }

  window._nameGame = {
    guess: function(choice) {
      var item = items[current];
      document.getElementById('btn-baby').disabled = true;
      document.getElementById('btn-term').disabled = true;
      var correctBtn = item.type === 'baby' ? 'btn-baby' : 'btn-term';
      var chosenBtn = choice === 'baby' ? 'btn-baby' : 'btn-term';
      document.getElementById(correctBtn).classList.add('correct');
      if (choice === item.type) {
        score++;
        document.getElementById('game-feedback').textContent = '✅ Correct! ' + item.hint;
        if (typeof fireConfetti === 'function') fireConfetti();
      } else {
        document.getElementById(chosenBtn).classList.add('wrong');
        document.getElementById('game-feedback').textContent = '❌ Nope! ' + item.hint;
      }
      current++;
      if (current < total) {
        setTimeout(showWord, 1500);
      } else {
        setTimeout(function() {
          document.getElementById('game-feedback').textContent =
            score >= 7 ? '🎉 OBG genius! Name consultant AND doctor!' :
            score >= 4 ? '👏 Nice! Half doctor, half baby namer!' :
            '😄 Better hit those OBG books!';
          document.getElementById('game-score').textContent = 'Final: ' + score + '/' + total;
          document.getElementById('game-options').innerHTML =
            '<button class="game-option-btn" style="grid-column:1/-1" onclick="location.reload()">🔄 Play Again</button>';
        }, 1500);
      }
    }
  };

  showWord();
})();
`;

module.exports = { html, css, js };
