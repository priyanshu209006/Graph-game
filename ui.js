/**
 * ============================================================================
 * UI MANAGER
 * ============================================================================
 */

class UIManager {
    constructor() {
        this.equationInput = document.getElementById('equationInput');
        this.addEquationBtn = document.getElementById('addEquationBtn');
        this.cancelEditBtn = document.getElementById('cancelEditBtn');
        this.launchBtn = document.getElementById('launchBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.newPuzzleBtn = document.getElementById('newPuzzleBtn');
        this.equationsList = document.getElementById('equationsList');
        this.feedback = document.getElementById('feedback');
        this.starsCollected = document.getElementById('starsCollected');
        this.totalStars = document.getElementById('totalStars');
        this.starsCollectedSide = document.getElementById('starsCollectedSide');
        this.totalStarsSide = document.getElementById('totalStarsSide');
        this.equationCount = document.getElementById('equationCount');
        this.bestScore = document.getElementById('bestScore');
        this.runCount = document.getElementById('runCount');
        this.streakCount = document.getElementById('streakCount');
        this.activeModeName = document.getElementById('activeModeName');
        this.modeHint = document.getElementById('modeHint');
        this.timerReadout = document.getElementById('timerReadout');
        this.missionTitle = document.getElementById('missionTitle');
        this.equationLimit = document.getElementById('equationLimit');
        this.modeGrid = document.getElementById('modeGrid');
        this.startX = document.getElementById('startX');
        this.startY = document.getElementById('startY');
        this.undoBtn = document.getElementById('undoBtn');
        this.redoBtn = document.getElementById('redoBtn');
        this.hintBtn = document.getElementById('hintBtn');
        this.hintText = document.getElementById('hintText');
        this.dailyControls = document.getElementById('dailyControls');
        this.zenControls = document.getElementById('zenControls');
        this.zenPattern = document.getElementById('zenPattern');
        this.draftIndicator = document.getElementById('draftIndicator');
        this.archiveDate = document.getElementById('archiveDate');
        this.result = document.getElementById('puzzleResult');
        this.resultText = document.getElementById('resultText');
        this.solveBadge = document.getElementById('solveBadge');
        this.resultActions = document.getElementById('resultActions');
        this.coordsDialog = document.getElementById('coordsDialog');
        this.archiveDialog = document.getElementById('archiveDialog');
        this.shareDialog = document.getElementById('shareDialog');
        this.reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
        this.timed = false;

        this.feedbackTimeout = null;
        this.setupEventListeners();
        this.setupPuzzleControls();
    }

    setupEventListeners() {
        if (this.addEquationBtn) {
            this.addEquationBtn.addEventListener('click', () => {
                window.game?.addEquation(this.equationInput.value);
            });
        }

        if (this.cancelEditBtn) {
            this.cancelEditBtn.addEventListener('click', () => window.game?.cancelEditEquation());
        }

        if (this.equationInput) {
            this.equationInput.addEventListener('input', () => {
                window.game?.queueEquationPreview(this.equationInput.value);
            });
            this.equationInput.addEventListener('keydown', (event) => {
                if (event.key === 'Enter') {
                    window.game?.addEquation(this.equationInput.value);
                }
            });
        }

        if (this.launchBtn) {
            this.launchBtn.addEventListener('click', () => window.game?.launchMarbles());
        }

        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => window.game?.reset());
        }

        if (this.newPuzzleBtn) {
            this.newPuzzleBtn.addEventListener('click', () => window.game?.startNewPuzzle());
        }

        if (this.modeGrid) {
            this.modeGrid.addEventListener('click', (event) => {
                const button = event.target.closest('[data-mode]');
                if (button) {
                    window.game?.setMode(button.dataset.mode);
                }
            });
        }

        [this.startX, this.startY].forEach((input) => {
            if (input) {
                input.addEventListener('input', () => {
                    this.validateCoordinateInput(input);
                    window.game?.refreshGraph(false);
                });
            }
        });
    }

    setupPuzzleControls() {
        for (const [id, label] of Object.entries(ZEN_PATTERNS)) {
            this.zenPattern.add(new Option(label, id));
        }
        this.zenPattern.addEventListener('change', () => window.game.setZenPattern(this.zenPattern.value));
        this.undoBtn.addEventListener('click', () => {
            const game = window.game;
            game.restoreEquations(game.undoStack, game.redoStack);
        });
        this.redoBtn.addEventListener('click', () => {
            const game = window.game;
            game.restoreEquations(game.redoStack, game.undoStack);
        });
        this.hintBtn.addEventListener('click', () => window.game.showHint());
        document.getElementById('downloadGraphBtn').addEventListener('click', () => window.game.saveGraph());
        this.reduceMotion.addEventListener('change', () => window.game?.refreshGraph(false));
        document.getElementById('shareDailyBtn').addEventListener('click', () => window.game.shareDaily());
        document.getElementById('nextLessonBtn').addEventListener('click', () => window.game.nextLesson());
        document.getElementById('resultShareBtn').addEventListener('click', () => window.game.shareDaily());
        document.getElementById('coordsBtn').addEventListener('click', () => this.coordsDialog.showModal());
        document.getElementById('archiveBtn').addEventListener('click', () => this.archiveDialog.showModal());
        document.getElementById('todayBtn').addEventListener('click', () => {
            this.archiveDialog.close();
            window.game.openDaily(utcDateKey());
        });
        document.getElementById('archiveForm').addEventListener('submit', (event) => {
            event.preventDefault();
            const date = this.archiveDate.value;
            if (isDateKey(date) && date <= utcDateKey()) {
                this.archiveDialog.close();
                window.game.openDaily(date);
            }
        });
        document.getElementById('copyShareBtn').addEventListener('click', async () => {
            const field = document.getElementById('shareText');
            const status = document.getElementById('shareStatus');
            field.select();
            try {
                await navigator.clipboard.writeText(field.value);
                status.textContent = 'Copied.';
                recordGameplayEvent('daily_share', 'daily');
            } catch {
                status.textContent = 'Select and copy the text above.';
            }
        });
        document.getElementById('nativeShareBtn').addEventListener('click', async () => {
            try {
                await navigator.share(this.shareData);
                recordGameplayEvent('daily_share', 'daily');
            } catch (error) {
                if (error.name !== 'AbortError') {
                    document.getElementById('shareStatus').textContent = 'Use the copy button to share instead.';
                }
            }
        });
    }

    validateCoordinateInput(input) {
        const value = parseFloat(input.value);
        const wrapper = input.closest('.coord-box');
        const invalid = Number.isNaN(value) || value < -10 || value > 10;
        input.style.borderColor = invalid ? '#ef4444' : '';
        if (wrapper) wrapper.style.borderColor = invalid ? '#ef4444' : '';
    }

    getStartPosition() {
        const x = parseFloat(this.startX.value);
        const y = parseFloat(this.startY.value);

        return {
            x: Number.isFinite(x) ? Math.max(-10, Math.min(10, x)) : -8,
            y: Number.isFinite(y) ? Math.max(-10, Math.min(10, y)) : 8
        };
    }

    setEquationInput(value) {
        this.equationInput.value = value;
        this.equationInput.dispatchEvent(new Event('input', { bubbles: true }));
    }

    showEquationPreview(visible) {
        this.draftIndicator.hidden = !visible;
    }

    updateHistory(undoCount, redoCount) {
        this.undoBtn.disabled = undoCount === 0;
        this.redoBtn.disabled = redoCount === 0;
    }

    showPuzzle(game) {
        const { lesson, lessonPack, dailyDate } = game;
        this.hideWin();
        this.hintBtn.hidden = !lesson;
        this.hintBtn.disabled = false;
        this.hintBtn.textContent = 'Hint';
        this.hintText.hidden = true;
        this.hintText.textContent = '';
        this.dailyControls.hidden = !dailyDate;
        this.zenControls.hidden = game.mode.id !== 'zen';
        this.zenPattern.value = game.zenPattern;
        this.newPuzzleBtn.textContent = lesson || dailyDate ? 'Restart' : 'New puzzle';
        if (lesson) {
            this.activeModeName.textContent = lessonPack ? `${lessonPack.name} · ${lesson.name}` : lesson.name;
        } else if (game.boardPattern) {
            this.activeModeName.textContent = `${game.mode.name} · ${game.boardPattern}`;
        }
        if (dailyDate) {
            this.archiveDate.max = utcDateKey();
            this.archiveDate.value = dailyDate;
            this.activeModeName.textContent = `Daily · ${dailyDate}`;
            this.missionTitle.textContent = dailyDate === utcDateKey()
                ? 'Collect all five stars in today’s shared challenge.'
                : 'Play this past Daily challenge.';
        }
    }

    showHint(hint, finalHint) {
        this.result.hidden = true;
        this.hintText.textContent = hint;
        this.hintText.hidden = false;
        this.hintBtn.textContent = finalHint ? 'Hint' : 'Next hint';
    }

    hideWin() {
        this.result.hidden = true;
        this.solveBadge.hidden = true;
        this.resultActions.hidden = true;
    }

    showAttempt(best, total) {
        this.resultActions.hidden = true;
        this.showResult(`Best attempt: ${best} of ${total} stars.`, false);
    }

    showWin(game, score) {
        const runs = `${game.puzzleRuns} ${game.puzzleRuns === 1 ? 'run' : 'runs'}`;
        const plots = `${game.equations.length} ${game.equations.length === 1 ? 'equation' : 'equations'}`;
        this.clearFeedback();
        this.showResult(`${score} points · ${runs} · ${plots}`, true);
        const lastInPack = Boolean(game.lessonPack && game.lessonPack.puzzles.at(-1) === game.lesson);
        document.getElementById('nextLessonBtn').hidden = !game.lesson || lastInPack;
        document.getElementById('resultPracticeLink').hidden = !lastInPack;
        document.getElementById('resultShareBtn').hidden = !game.dailyDate;
        this.resultActions.hidden = !game.lesson && !game.dailyDate;
    }

    showResult(message, solved) {
        this.hintText.hidden = true;
        this.solveBadge.hidden = !solved;
        this.resultText.textContent = message;
        this.result.classList.toggle('solved', solved);
        this.result.hidden = false;
    }

    showShare(text, url) {
        this.shareData = { title: 'Marbleslides Daily', text, url };
        const field = document.getElementById('shareText');
        field.value = `${text}\n${url}`;
        document.getElementById('shareStatus').textContent = '';
        document.getElementById('nativeShareBtn').hidden = !navigator.share;
        this.shareDialog.showModal();
    }

    showFeedback(message, type = 'info') {
        if (!this.feedback) return;
        clearTimeout(this.feedbackTimeout);

        this.feedback.textContent = message;
        this.feedback.className = 'toast ' + type;

        this.feedbackTimeout = setTimeout(() => this.clearFeedback(), 3200);
    }

    clearFeedback() {
        clearTimeout(this.feedbackTimeout);
        this.feedbackTimeout = null;
        this.feedback.className = 'toast';
        this.feedback.textContent = '';
    }

    updateEquationsList(equations, editingIndex = -1) {
        if (this.equationCount) this.equationCount.textContent = equations.length;
        if (!this.equationsList) return;

        if (equations.length === 0) {
            this.equationsList.innerHTML = '<div class="empty-state">No equations yet. Add one above.</div>';
            return;
        }

        this.equationsList.innerHTML = '';

        equations.forEach((equation, index) => {
            const equationDiv = document.createElement('div');
            equationDiv.className = 'equation-item' + (index === editingIndex ? ' editing' : '');

            const color = document.createElement('div');
            color.className = 'equation-color';
            color.style.backgroundColor = equation.color;

            const text = document.createElement('div');
            text.className = 'equation-text';
            text.title = equation.original;
            text.textContent = equation.original;

            const buttons = document.createElement('div');
            buttons.className = 'equation-buttons';

            const edit = document.createElement('button');
            edit.className = 'edit-btn';
            edit.type = 'button';
            edit.textContent = index === editingIndex ? 'Editing' : 'Edit';
            edit.setAttribute('aria-label', `Edit equation ${index + 1}`);
            edit.addEventListener('click', () => window.game?.editEquation(index));

            const remove = document.createElement('button');
            remove.className = 'remove-btn';
            remove.type = 'button';
            remove.textContent = 'Del';
            remove.setAttribute('aria-label', `Remove equation ${index + 1}`);
            remove.addEventListener('click', () => window.game?.removeEquation(index));

            buttons.append(edit, remove);
            equationDiv.append(color, text, buttons);
            this.equationsList.appendChild(equationDiv);
        });
    }

    setEditingState(isEditing, equation = '') {
        if (this.addEquationBtn) {
            this.addEquationBtn.textContent = isEditing ? 'Save' : 'Plot';
        }

        const keyboardSubmit = document.querySelector('.keyboard-action.action-submit');
        if (keyboardSubmit) {
            keyboardSubmit.textContent = isEditing ? 'Save' : 'Plot';
        }

        if (this.cancelEditBtn) {
            this.cancelEditBtn.hidden = !isEditing;
        }

        if (isEditing && this.equationInput) {
            this.setEquationInput(equation);
            this.equationInput.focus();
            this.equationInput.select();
        }
    }

    updateStats(starsCollected, totalStars) {
        if (this.starsCollected) this.starsCollected.textContent = starsCollected;
        if (this.totalStars) this.totalStars.textContent = totalStars;
        if (this.starsCollectedSide) this.starsCollectedSide.textContent = starsCollected;
        if (this.totalStarsSide) this.totalStarsSide.textContent = totalStars;
    }

    updateMode(mode, playerStats = {}) {
        if (!mode) return;

        if (this.activeModeName) this.activeModeName.textContent = mode.name;
        if (this.modeHint) this.modeHint.textContent = mode.hint;
        if (this.missionTitle) this.missionTitle.textContent = mode.mission;
        if (this.equationLimit) {
            const eqLabel = mode.maxEquations === Infinity ? 'unlimited plots' : `${mode.maxEquations} plot limit`;
            const marbles = mode.marbleCount || 3;
            this.equationLimit.textContent = `${eqLabel} · ${marbles} marble${marbles > 1 ? 's' : ''}`;
        }

        document.querySelectorAll('[data-mode]').forEach((button) => {
            button.classList.toggle('active', button.dataset.mode === mode.id);
            button.setAttribute('aria-pressed', String(button.dataset.mode === mode.id));
        });

        this.timed = Boolean(mode.timer);
        this.timerReadout.closest('.timer-chip').hidden = !this.timed;
        this.updateTimer(mode.timer);
        this.updatePlayerStats(playerStats);
    }

    updatePlayerStats(stats = {}) {
        if (this.bestScore) this.bestScore.textContent = stats.bestScore ?? 0;
        if (this.runCount) this.runCount.textContent = stats.runs ?? 0;
        if (this.streakCount) this.streakCount.textContent = stats.streak ?? 0;
    }

    updateTimer(seconds) {
        if (!this.timerReadout) return;

        if (!Number.isFinite(seconds) || seconds < 0) {
            this.timerReadout.textContent = 'No timer';
            this.timerReadout.closest('.timer-chip')?.classList.remove('timer-urgent', 'timer-active');
            return;
        }

        if (seconds === 0 && !this.timed) {
            this.timerReadout.textContent = 'No timer';
            this.timerReadout.closest('.timer-chip')?.classList.remove('timer-urgent', 'timer-active');
            return;
        }

        const wholeSeconds = Math.max(0, Math.ceil(seconds));
        const minutes = Math.floor(wholeSeconds / 60);
        const remainder = wholeSeconds % 60;
        this.timerReadout.textContent = `${minutes}:${String(remainder).padStart(2, '0')}`;

        const chip = this.timerReadout.closest('.timer-chip');
        if (chip) {
            chip.classList.add('timer-active');
            chip.classList.toggle('timer-urgent', wholeSeconds <= 15 && wholeSeconds > 0);
        }

        if (wholeSeconds === 0) {
            this.timerReadout.textContent = '0:00';
        }
    }

    clearInput() {
        if (this.equationInput) {
            this.setEquationInput('');
        }
    }

    setButtonState(button, enabled) {
        if (!button) return;
        button.disabled = !enabled;
        button.style.opacity = enabled ? '1' : '0.6';
    }
}
