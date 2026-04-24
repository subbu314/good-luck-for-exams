const fs = require('fs');
const path = require('path');
const games = require('./games');

function buildProgressDots(currentIndex, total) {
  let dots = '';
  for (let i = 0; i < total; i++) {
    let cls, label;
    if (i < currentIndex) {
      cls = 'completed';
      label = '✓';
    } else if (i === currentIndex) {
      cls = 'current';
      label = i + 1;
    } else {
      cls = 'upcoming';
      label = i + 1;
    }
    dots += `<div class="progress-dot ${cls}" title="Exam ${i + 1}">${label}</div>\n        `;
  }
  return dots.trim();
}

function renderTemplate(template, exam, index, data) {
  const total = data.exams.length;
  const completed = index;
  const progressPercent = total > 1 ? Math.round((completed / (total - 1)) * 100) : 0;
  const isoDateTime = `${exam.date}T${exam.time}:00`;

  const game = games[exam.slug] || { html: '', css: '', js: '' };

  let html = template
    .replace(/\{\{subject\}\}/g, exam.subject)
    .replace(/\{\{emoji\}\}/g, exam.emoji || '📝')
    .replace(/\{\{themeColor\}\}/g, exam.themeColor)
    .replace(/\{\{themeColorLight\}\}/g, exam.themeColorLight)
    .replace(/\{\{themeColorDark\}\}/g, exam.themeColorDark)
    .replace(/\{\{examNumber\}\}/g, String(exam.sr))
    .replace(/\{\{totalExams\}\}/g, String(total))
    .replace(/\{\{greeting\}\}/g, data.greetings[index % data.greetings.length])
    .replace(/\{\{joke\}\}/g, exam.joke)
    .replace(/\{\{quote\}\}/g, data.quotes[index % data.quotes.length])
    .replace(/\{\{isoDateTime\}\}/g, isoDateTime)
    .replace(/\{\{progressDots\}\}/g, buildProgressDots(index, total))
    .replace(/\{\{progressPercent\}\}/g, String(progressPercent))
    .replace(/\{\{completedExams\}\}/g, String(completed))
    .replace(/\{\{miniGameCSS\}\}/g, game.css)
    .replace(/\{\{miniGameHTML\}\}/g, game.html)
    .replace(/\{\{miniGameJS\}\}/g, game.js);

  return html;
}

function generateAll(data, template) {
  const total = data.exams.length;
  return data.exams.map((exam, index) => {
    const paddedSr = String(exam.sr).padStart(2, '0');
    const filename = `day-${paddedSr}-${exam.slug}.html`;
    const content = renderTemplate(template, exam, index, data);
    return { filename, content };
  });
}

if (require.main === module) {
  const data = require('./exam-data.json');
  const templatePath = path.join(__dirname, 'template.html');
  const template = fs.readFileSync(templatePath, 'utf-8');
  const distDir = path.join(__dirname, '..', 'dist');

  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  const files = generateAll(data, template);
  files.forEach(({ filename, content }) => {
    const filePath = path.join(distDir, filename);
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`✅ Generated: ${filename}`);
  });

  // Generate an index page
  const indexHtml = buildIndexPage(data, files);
  fs.writeFileSync(path.join(distDir, 'index.html'), indexHtml, 'utf-8');
  console.log('✅ Generated: index.html');
  console.log(`\n🎉 All ${files.length} exam pages + index generated in dist/`);
}

function buildIndexPage(data, files) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Good Luck, ${data.recipient}! 🍀</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Nunito', sans-serif;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 2rem 1rem;
    }
    .container { max-width: 650px; margin: 0 auto; }
    h1 {
      color: #fff;
      text-align: center;
      font-size: 2.2rem;
      font-weight: 900;
      margin-bottom: 0.5rem;
    }
    .subtitle {
      color: rgba(255,255,255,0.8);
      text-align: center;
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 2rem;
    }
    .card {
      background: #fff;
      border-radius: 16px;
      padding: 1.2rem 1.5rem;
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      text-decoration: none;
      color: #333;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
      transition: all 0.3s ease;
      border-left: 5px solid;
    }
    .card:hover { transform: translateY(-3px) scale(1.02); box-shadow: 0 8px 30px rgba(0,0,0,0.15); }
    .card-emoji { font-size: 2rem; }
    .card-info { flex: 1; }
    .card-subject { font-weight: 800; font-size: 1rem; margin-bottom: 0.2rem; }
    .card-date { font-size: 0.85rem; color: #999; font-weight: 600; }
    .card-arrow { font-size: 1.2rem; color: #ccc; }
    .footer {
      text-align: center;
      color: rgba(255,255,255,0.6);
      font-size: 0.85rem;
      margin-top: 2rem;
      font-weight: 600;
    }
    .footer span { color: #ff6b6b; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🍀 Good Luck, ${data.recipient}!</h1>
    <p class="subtitle">Your exam good-luck pages, one for each paper</p>
    ${files.map((f, i) => {
      const exam = data.exams[i];
      const dateObj = new Date(exam.date + 'T00:00:00');
      const dateStr = dateObj.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
      return `<a class="card" href="${f.filename}" style="border-color: ${exam.themeColor};">
      <div class="card-emoji">${exam.emoji}</div>
      <div class="card-info">
        <div class="card-subject">${exam.subject}</div>
        <div class="card-date">${dateStr} · ${exam.time} AM</div>
      </div>
      <div class="card-arrow">→</div>
    </a>`;
    }).join('\n    ')}
    <div class="footer">Made with <span>&#10084;</span> for ${data.recipient}</div>
  </div>
</body>
</html>`;
}

module.exports = { renderTemplate, generateAll, buildProgressDots };
