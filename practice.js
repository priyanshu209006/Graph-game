(() => {
    'use strict';
    const questions = [...document.querySelectorAll('.practice-question[data-answer]')];
    const progressPanel = document.getElementById('practice-progress');
    if (!questions.length || !progressPanel) return;
    const score = document.getElementById('practice-score');
    const meter = document.getElementById('practice-meter');
    const reset = document.getElementById('practice-reset');

    // Accept ordinary signed decimals and fractions; never evaluate code or expressions.
    function parseAnswer(raw) {
        const value = raw.trim().replace(/\u2212/g, '-');
        const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
        if (decimal.test(value)) return Number(value);
        const parts = value.split('/').map(part => part.trim());
        if (parts.length !== 2 || !parts.every(part => decimal.test(part))) return NaN;
        const numerator = Number(parts[0]), denominator = Number(parts[1]);
        return denominator === 0 ? NaN : numerator / denominator;
    }

    function updateScore() {
        const correct = questions.filter(question => question.dataset.status === 'correct').length;
        score.textContent = `${correct} / ${questions.length} correct`;
        meter.max = questions.length;
        meter.value = correct;
    }

    function clearQuestion(question, clearInput = false) {
        const input = question.querySelector('input');
        if (clearInput) input.value = '';
        question.dataset.status = '';
        question.querySelector('.practice-feedback').textContent = '';
        input.removeAttribute('aria-invalid');
    }

    function check(question) {
        const input = question.querySelector('input');
        const feedback = question.querySelector('.practice-feedback');
        const answer = parseAnswer(input.value);
        const expected = Number(question.dataset.answer);
        if (!Number.isFinite(answer)) {
            question.dataset.status = 'invalid';
            input.setAttribute('aria-invalid', 'true');
            feedback.textContent = 'Enter a number or fraction, such as 2.5 or -3/4. The denominator cannot be zero.';
        } else if (Math.abs(answer - expected) <= 0.001) {
            question.dataset.status = 'correct';
            input.removeAttribute('aria-invalid');
            feedback.textContent = 'Correct. Check the worked solution to compare your method.';
        } else {
            question.dataset.status = 'incorrect';
            input.setAttribute('aria-invalid', 'true');
            feedback.textContent = 'Not quite. Recheck your calculation, or open the worked solution below.';
        }
        updateScore();
    }

    for (const question of questions) {
        const controls = question.querySelector('.practice-controls');
        const input = question.querySelector('input');
        question.querySelector('.check-answer').addEventListener('click', () => check(question));
        input.addEventListener('keydown', event => {
            if (event.key === 'Enter') { event.preventDefault(); check(question); }
        });
        input.addEventListener('input', () => { clearQuestion(question); updateScore(); });
        controls.hidden = false;
    }

    reset.addEventListener('click', () => {
        for (const question of questions) {
            clearQuestion(question, true);
            question.querySelector('details').open = false;
        }
        updateScore();
    });
    updateScore();
    progressPanel.hidden = false;
})();
