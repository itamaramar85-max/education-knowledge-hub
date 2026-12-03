(() => {
  const form = document.getElementById('quiz-builder');
  const title = document.getElementById('quiz-title');
  const questions = document.getElementById('questions');
  const add = document.getElementById('add-question');
  const status = document.getElementById('quiz-status');
  const links = document.getElementById('quiz-links');
  const letters = ['א', 'ב', 'ג', 'ד'];
  const maxQuestions = 40;
  let fileUrl;

  const escape = (value) => value.replace(/[&<>"']/g, (char) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

  function updateNumbers() {
    const total = questions.childElementCount;
    [...questions.children].forEach((card, index) => {
      card.querySelector('legend').textContent = 'שאלה ' + (index + 1);
      const remove = card.querySelector('button');
      remove.disabled = total === 1;
      remove.setAttribute('aria-label', 'מחיקת שאלה ' + (index + 1));
    });
    add.disabled = total >= maxQuestions;
  }

  function clearPreview() {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    fileUrl = undefined;
    links.hidden = true;
    status.textContent = '';
  }

  function newQuestion(moveFocus) {
    const card = document.createElement('fieldset');
    card.innerHTML = '<legend></legend><label>נוסח השאלה<input required maxlength="500"></label>' +
      letters.map((letter) => `<label>תשובה ${letter}<input required maxlength="300"></label>`).join('') +
      '<label class="answer-key">תשובה נכונה<select>' +
      letters.map((letter, index) => `<option value="${index}">תשובה ${letter}</option>`).join('') +
      '</select></label><button type="button">מחיקת שאלה</button>';
    card.querySelector('button').addEventListener('click', () => {
      const next = card.nextElementSibling || card.previousElementSibling;
      card.remove();
      clearPreview();
      updateNumbers();
      (next?.querySelector('input') || add).focus();
    });
    questions.append(card);
    setGrading();
    updateNumbers();
    if (moveFocus) card.querySelector('input').focus();
  }

  const autoGrade = document.getElementById('auto-grade');
  function setGrading() {
    for (const label of questions.querySelectorAll('.answer-key')) label.hidden = !autoGrade.checked;
  }
  autoGrade.addEventListener('change', setGrading);
  add.addEventListener('click', () => { clearPreview(); newQuestion(true); });
  newQuestion(false);

  // This function runs locally in the downloaded HTML file.
  function runQuiz() {
    const quiz = document.querySelector('form');
    const result = document.getElementById('result');
    quiz.addEventListener('submit', (event) => {
      event.preventDefault();
      const groups = [...quiz.querySelectorAll('fieldset')];
      if (quiz.dataset.grade === 'yes') {
        let score = 0;
        groups.forEach((group) => {
          const chosen = group.querySelector('input:checked');
          const answer = group.querySelector('input[value="' + group.dataset.correct + '"]');
          const correct = chosen === answer;
          if (correct) score++;
          group.querySelector('.feedback').textContent = correct ? 'תשובה נכונה' :
            'תשובה שגויה. התשובה הנכונה: ' + answer.parentElement.textContent.trim();
        });
        result.textContent = `ציון: ${Math.round(score / groups.length * 100)} מתוך 100. ${score} תשובות נכונות מתוך ${groups.length}.`;
      } else {
        result.textContent = 'כל התשובות מולאו. אפשר להדפיס או לשמור את הדף כ־PDF ולהעביר למורה.';
      }
      result.focus();
    });
    quiz.addEventListener('change', () => {
      result.textContent = '';
      for (const note of quiz.querySelectorAll('.feedback')) note.textContent = '';
    });
  }

  function buildQuiz(name, rows, grade) {
    const groups = rows.map((row, index) =>
      `<fieldset${grade ? ` data-correct="${row.correct}"` : ''}><legend>${index + 1}. ${escape(row.question)}</legend>` +
      row.answers.map((answer, choice) => `<label><input type="radio" name="q${index}" value="${choice}" required> ${escape(answer)}</label>`).join('') +
      '<p class="feedback"></p></fieldset>').join('');
    return `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(name)}</title><style>
body{max-width:48rem;margin:auto;padding:1rem;font:1rem/1.65 Arial,sans-serif;color:#132234;background:#fff}
fieldset{border:1px solid #667085;border-radius:.5rem;margin:1rem 0;min-width:0;overflow-wrap:anywhere}
legend{font-weight:bold}label{display:flex;align-items:center;gap:.6rem;min-height:44px}
input{width:1.2rem;height:1.2rem;flex:none}button{min-height:44px;font:inherit;padding:.5rem 1rem}
:focus-visible{outline:3px solid #174b8a;outline-offset:3px}.feedback:empty,#result:empty{display:none}
</style></head><body><main><h1>${escape(name)}</h1><p>בחרו תשובה אחת לכל שאלה.</p>
<form data-grade="${grade ? 'yes' : 'no'}">${groups}<button>${grade ? 'בדיקת תשובות' : 'סיום המבחן'}</button></form>
<p id="result" role="status" tabindex="-1"></p></main><script>(${runQuiz.toString()})();</script></body></html>`;
  }

  form.addEventListener('input', clearPreview);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = [title, ...questions.querySelectorAll('input')];
    const blank = fields.find((input) => !input.value.trim());
    if (blank) {
      status.textContent = 'מלאו את שם המבחן ואת כל השאלות והתשובות.';
      blank.focus();
      return;
    }
    const rows = [];
    for (const card of questions.children) {
      const [question, ...answers] = [...card.querySelectorAll('input')].map((input) => input.value.trim());
      if (new Set(answers).size !== answers.length) {
        status.textContent = card.querySelector('legend').textContent + ' כוללת תשובות זהות. שנו אחת מהן.';
        card.querySelector('input').focus();
        return;
      }
      rows.push({ question, answers, correct: Number(card.querySelector('select').value) });
    }
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    fileUrl = URL.createObjectURL(new Blob([buildQuiz(title.value.trim(), rows, autoGrade.checked)], { type: 'text/html;charset=utf-8' }));
    document.getElementById('quiz-preview').href = fileUrl;
    document.getElementById('quiz-download').href = fileUrl;
    links.hidden = false;
    status.textContent = 'המבחן מוכן. אפשר להציג אותו או להוריד את הקובץ.';
  });
})();
