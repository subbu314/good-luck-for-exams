const fs = require('fs');
const path = require('path');
const examData = require('./exam-data.json');
const { renderTemplate, generateAll } = require('./generate');

const templatePath = path.join(__dirname, 'template.html');
const template = fs.readFileSync(templatePath, 'utf-8');

describe('Exam Data Integrity', () => {
  test('has exactly 9 exams', () => {
    expect(examData.exams).toHaveLength(9);
  });

  test('each exam has required fields', () => {
    const required = ['sr', 'subject', 'slug', 'date', 'time', 'joke', 'themeColor'];
    examData.exams.forEach((exam) => {
      required.forEach((field) => {
        expect(exam).toHaveProperty(field);
        expect(exam[field]).toBeTruthy();
      });
    });
  });

  test('dates are in chronological order', () => {
    for (let i = 1; i < examData.exams.length; i++) {
      const prev = new Date(examData.exams[i - 1].date);
      const curr = new Date(examData.exams[i].date);
      expect(curr.getTime()).toBeGreaterThan(prev.getTime());
    }
  });

  test('no duplicate jokes', () => {
    const jokes = examData.exams.map((e) => e.joke);
    const unique = new Set(jokes);
    expect(unique.size).toBe(jokes.length);
  });

  test('no duplicate slugs', () => {
    const slugs = examData.exams.map((e) => e.slug);
    const unique = new Set(slugs);
    expect(unique.size).toBe(slugs.length);
  });

  test('has correct number of greetings', () => {
    expect(examData.greetings.length).toBeGreaterThanOrEqual(examData.exams.length);
  });

  test('has correct number of quotes', () => {
    expect(examData.quotes.length).toBeGreaterThanOrEqual(examData.exams.length);
  });
});

describe('Template Placeholders', () => {
  test('template contains miniGameCSS placeholder', () => {
    expect(template).toContain('{{miniGameCSS}}');
  });

  test('template contains miniGameHTML placeholder', () => {
    expect(template).toContain('{{miniGameHTML}}');
  });

  test('template contains miniGameJS placeholder', () => {
    expect(template).toContain('{{miniGameJS}}');
  });
});

describe('Template Rendering', () => {
  const rendered = renderTemplate(template, examData.exams[0], 0, examData);

  test('replaces all placeholders', () => {
    const unreplaced = rendered.match(/\{\{[a-zA-Z]+\}\}/g);
    expect(unreplaced).toBeNull();
  });

  test('contains valid HTML structure', () => {
    expect(rendered).toContain('<!DOCTYPE html>');
    expect(rendered).toContain('<html');
    expect(rendered).toContain('<body>');
    expect(rendered).toContain('</html>');
  });

  test('contains the subject name', () => {
    expect(rendered).toContain('General Medicine - Paper I');
  });

  test('contains the joke', () => {
    expect(rendered).toContain(examData.exams[0].joke);
  });

  test('contains the theme color', () => {
    expect(rendered).toContain(examData.exams[0].themeColor);
  });

  test('contains countdown target date', () => {
    expect(rendered).toContain('2026-04-27T10:30:00');
  });

  test('contains exam number info', () => {
    expect(rendered).toContain('Exam 1 of 9');
  });
});

describe('Progress Tracker', () => {
  test('exam 1 shows 0 completed', () => {
    const html = renderTemplate(template, examData.exams[0], 0, examData);
    expect(html).toContain('0 of 9 exams done');
  });

  test('exam 5 shows 4 completed', () => {
    const html = renderTemplate(template, examData.exams[4], 4, examData);
    expect(html).toContain('4 of 9 exams done');
  });

  test('exam 9 shows 8 completed', () => {
    const html = renderTemplate(template, examData.exams[8], 8, examData);
    expect(html).toContain('8 of 9 exams done');
  });

  test('progress dots are generated for all 9 exams', () => {
    const html = renderTemplate(template, examData.exams[4], 4, examData);
    const completedDots = (html.match(/progress-dot completed/g) || []).length;
    const currentDots = (html.match(/progress-dot current/g) || []).length;
    const upcomingDots = (html.match(/progress-dot upcoming/g) || []).length;
    expect(completedDots).toBe(4);
    expect(currentDots).toBe(1);
    expect(upcomingDots).toBe(4);
  });
});

describe('Generator Output', () => {
  let files;

  beforeAll(() => {
    files = generateAll(examData, template);
  });

  test('produces exactly 9 files', () => {
    expect(files).toHaveLength(9);
  });

  test('each file has a distinct filename', () => {
    const names = files.map((f) => f.filename);
    const unique = new Set(names);
    expect(unique.size).toBe(9);
  });

  test('each file contains its correct subject name', () => {
    files.forEach((file, i) => {
      expect(file.content).toContain(examData.exams[i].subject);
    });
  });

  test('each file contains a different joke', () => {
    const jokes = files.map((f) => {
      const exam = examData.exams[files.indexOf(f)];
      return exam.joke;
    });
    const unique = new Set(jokes);
    expect(unique.size).toBe(9);
  });

  test('filenames follow the expected pattern', () => {
    files.forEach((file) => {
      expect(file.filename).toMatch(/^day-\d{2}-[\w-]+\.html$/);
    });
  });
});

describe('Mini-Game Integration', () => {
  let files;

  beforeAll(() => {
    files = generateAll(examData, template);
  });

  test('no leftover miniGame placeholders in rendered HTML', () => {
    files.forEach((file) => {
      expect(file.content).not.toContain('{{miniGameCSS}}');
      expect(file.content).not.toContain('{{miniGameHTML}}');
      expect(file.content).not.toContain('{{miniGameJS}}');
    });
  });

  test('each page contains its mini-game HTML', () => {
    files.forEach((file) => {
      expect(file.content).toContain('id="mini-game"');
      expect(file.content).toContain('mini-game-title');
    });
  });

  test('each page has unique game content', () => {
    const gameHtmls = files.map((f) => {
      const match = f.content.match(/id="mini-game"[\s\S]*?<\/div>\s*<button class="confetti-btn"/);
      return match ? match[0] : '';
    });
    const unique = new Set(gameHtmls);
    expect(unique.size).toBe(9);
  });

  test('each page has mini-game CSS injected', () => {
    files.forEach((file) => {
      expect(file.content).toContain('.mini-game-card');
    });
  });

  test('specific games appear on correct pages', () => {
    expect(files[0].content).toContain('Spot the Diagnosis');
    expect(files[1].content).toContain('ECG or Modern Art');
    expect(files[2].content).toContain('Speed Suture');
    expect(files[3].content).toContain('Steady Hand');
    expect(files[4].content).toContain('Due Date Predictor');
    expect(files[5].content).toContain('Baby Name or Medical Term');
    expect(files[6].content).toContain('Growth Milestone Quiz');
    expect(files[7].content).toContain('The Eye Test');
    expect(files[8].content).toContain('Tuning Fork Challenge');
  });
});
