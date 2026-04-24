/**
 * @jest-environment jsdom
 */
const games = require('./index');
const examData = require('../exam-data.json');

const expectedSlugs = examData.exams.map((e) => e.slug);

describe('Game Module Registry', () => {
  test('has a game for every exam slug', () => {
    expectedSlugs.forEach((slug) => {
      expect(games).toHaveProperty(slug);
    });
  });

  test('has exactly 9 games', () => {
    expect(Object.keys(games)).toHaveLength(9);
  });
});

describe('Game Module Shape', () => {
  Object.entries(games).forEach(([slug, game]) => {
    describe(slug, () => {
      test('exports html as a non-empty string', () => {
        expect(typeof game.html).toBe('string');
        expect(game.html.length).toBeGreaterThan(0);
      });

      test('exports css as a non-empty string', () => {
        expect(typeof game.css).toBe('string');
        expect(game.css.length).toBeGreaterThan(0);
      });

      test('exports js as a non-empty string', () => {
        expect(typeof game.js).toBe('string');
        expect(game.js.length).toBeGreaterThan(0);
      });

      test('html contains a mini-game container', () => {
        expect(game.html).toContain('id="mini-game"');
      });

      test('html contains a game title', () => {
        expect(game.html).toContain('mini-game-title');
      });

      test('css contains mini-game-card styles', () => {
        expect(game.css).toContain('.mini-game-card');
      });
    });
  });
});

describe('Game Content Uniqueness', () => {
  test('each game has unique HTML content', () => {
    const htmls = Object.values(games).map((g) => g.html);
    const unique = new Set(htmls);
    expect(unique.size).toBe(9);
  });

  test('each game has unique JS content', () => {
    const jss = Object.values(games).map((g) => g.js);
    const unique = new Set(jss);
    expect(unique.size).toBe(9);
  });
});

describe('Specific Game Data', () => {
  test('spot-the-diagnosis has quiz options in JS', () => {
    expect(games['general-medicine-1'].js).toContain('options');
    expect(games['general-medicine-1'].js).toContain('Pneumonia');
  });

  test('ecg-or-art has canvas drawing', () => {
    expect(games['general-medicine-2'].html).toContain('ecg-canvas');
    expect(games['general-medicine-2'].js).toContain('drawECG');
  });

  test('speed-suture has tap mechanic', () => {
    expect(games['general-surgery-1'].html).toContain('suture');
    expect(games['general-surgery-1'].js).toContain('tap');
  });

  test('steady-hand has canvas path tracing', () => {
    expect(games['general-surgery-2'].html).toContain('steady-canvas');
    expect(games['general-surgery-2'].js).toContain('onMove');
  });

  test('due-date-predictor has wheel', () => {
    expect(games['obg-1'].html).toContain('wheel-canvas');
    expect(games['obg-1'].js).toContain('spin');
  });

  test('baby-name-or-term has word guessing', () => {
    expect(games['obg-2'].js).toContain('Braxton');
    expect(games['obg-2'].js).toContain('Lochia');
  });

  test('milestone-quiz has developmental milestones', () => {
    expect(games['paediatrics'].js).toContain('Social smile');
    expect(games['paediatrics'].js).toContain('2 months');
  });

  test('eye-test has Snellen-style letters', () => {
    expect(games['ophthalmology'].html).toContain('eye-letter');
    expect(games['ophthalmology'].js).toContain('20/20');
  });

  test('tuning-fork has Weber/Rinne scenarios', () => {
    expect(games['ent'].js).toContain('Weber');
    expect(games['ent'].js).toContain('Rinne');
  });
});

describe('Speed Suture – post-game behavior', () => {
  let btn, fb;

  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML = games['general-surgery-1'].html;
    btn = document.getElementById('suture-btn');
    fb = document.getElementById('game-feedback');
    // eslint-disable-next-line no-eval
    eval(games['general-surgery-1'].js);
  });

  afterEach(() => {
    jest.useRealTimers();
    delete window._sutureGame;
  });

  function tapToWin() {
    for (let i = 0; i < 30; i++) window._sutureGame.tap();
  }

  function tapAndTimeout() {
    window._sutureGame.tap();
    jest.advanceTimersByTime(5000);
  }

  test('button is disabled for 3 seconds after winning', () => {
    tapToWin();
    expect(btn.disabled).toBe(true);
  });

  test('button is disabled for 3 seconds after losing', () => {
    tapAndTimeout();
    expect(btn.disabled).toBe(true);
  });

  test('feedback shows a success message after winning', () => {
    tapToWin();
    expect(fb.textContent).toMatch(/wound closed/i);
  });

  test('feedback shows a message after losing', () => {
    tapAndTimeout();
    expect(fb.textContent.length).toBeGreaterThan(0);
  });

  test('button re-enables as Play Again after 3 seconds (win)', () => {
    tapToWin();
    jest.advanceTimersByTime(3000);
    expect(btn.disabled).toBe(false);
    expect(btn.textContent).toMatch(/play again/i);
  });

  test('button re-enables as Play Again after 3 seconds (lose)', () => {
    tapAndTimeout();
    jest.advanceTimersByTime(3000);
    expect(btn.disabled).toBe(false);
    expect(btn.textContent).toMatch(/play again/i);
  });

  test('button stays disabled before 3 seconds elapse', () => {
    tapToWin();
    jest.advanceTimersByTime(2999);
    expect(btn.disabled).toBe(true);
  });

  test('taps are ignored while button is disabled after game ends', () => {
    tapToWin();
    const textAfterWin = fb.textContent;
    window._sutureGame.tap();
    expect(fb.textContent).toBe(textAfterWin);
  });
});
