class MathKeyboard {
    constructor(inputElement, options = {}) {
        this.input = inputElement;
        this.options = {
            showPreview: options.showPreview ?? true,
            ...options
        };

        this.container = null;
        this.previewElement = null;
        this.keyDefinitions = this.getKeyDefinitions();
        this.deleteTokens = Object.values(this.keyDefinitions).flat()
            .map(key => key.value)
            .filter(value => value.length > 1)
            .sort((a, b) => b.length - a.length);

        this.build();
        this.attachEventListeners();
        this.updatePreview();
    }

    getKeyDefinitions() {
        return {
            equations: [
                { label: 'y =', value: 'y = ', type: 'template' },
                { label: 'x =', value: 'x = ', type: 'template' },
                { label: 'r =', value: 'r = ', type: 'template' }
            ],
            numbers: [
                { label: '7', value: '7', type: 'number' },
                { label: '8', value: '8', type: 'number' },
                { label: '9', value: '9', type: 'number' },
                { label: '/', value: '/', type: 'operator' },
                { label: '4', value: '4', type: 'number' },
                { label: '5', value: '5', type: 'number' },
                { label: '6', value: '6', type: 'number' },
                { label: '*', value: '*', type: 'operator' },
                { label: '1', value: '1', type: 'number' },
                { label: '2', value: '2', type: 'number' },
                { label: '3', value: '3', type: 'number' },
                { label: '-', value: '-', type: 'operator' },
                { label: '0', value: '0', type: 'number' },
                { label: '.', value: '.', type: 'number' },
                { label: '=', value: ' = ', type: 'operator' },
                { label: '+', value: '+', type: 'operator' }
            ],
            variables: [
                { label: 'x', value: 'x', type: 'variable' },
                { label: 'y', value: 'y', type: 'variable' },
                { label: 'theta', value: 'theta', type: 'variable' },
                { label: 't', value: 't', type: 'variable' },
                { label: 'τ', value: 'tau', name: 'Tau', type: 'constant' },
                { label: 'φ', value: 'phi', name: 'Phi', type: 'constant' },
                { label: 'pi', value: 'pi', type: 'constant' },
                { label: 'e', value: 'e', type: 'constant' },
                { label: '°', value: 'deg', name: 'Degrees', type: 'constant' }
            ],
            grouping: [
                { label: '(', value: '(', type: 'grouping' },
                { label: ')', value: ')', type: 'grouping' },
                { label: '[', value: '[', type: 'grouping' },
                { label: ']', value: ']', type: 'grouping' },
                { label: '{', value: '{', type: 'grouping' },
                { label: '}', value: '}', type: 'grouping' },
                { label: '|', value: '|', type: 'grouping' },
                { label: ',', value: ', ', type: 'grouping' },
                { label: ';', value: '; ', type: 'grouping' }
            ],
            powers: [
                { label: 'x^2', value: '^2', type: 'power' },
                { label: 'x^3', value: '^3', type: 'power' },
                { label: 'x^n', value: '^', type: 'power' },
                { label: 'sqrt', value: 'sqrt(', type: 'function' },
                { label: '1/x', value: '1/', type: 'fraction' },
                { label: 'abs', value: 'abs(', type: 'function' },
                { label: 'cbrt', value: 'cbrt(', type: 'function' },
                { label: 'root', value: 'root(', type: 'function' }
            ],
            trig: [
                { label: 'sin', value: 'sin(', type: 'function' },
                { label: 'cos', value: 'cos(', type: 'function' },
                { label: 'tan', value: 'tan(', type: 'function' },
                { label: 'sec', value: 'sec(', type: 'function' },
                { label: 'csc', value: 'csc(', type: 'function' },
                { label: 'cot', value: 'cot(', type: 'function' },
                { label: 'asin', value: 'asin(', type: 'function' },
                { label: 'acos', value: 'acos(', type: 'function' },
                { label: 'atan', value: 'atan(', type: 'function' }
            ],
            logExp: [
                { label: 'ln', value: 'ln(', type: 'function' },
                { label: 'log', value: 'log(', type: 'function' },
                { label: 'log10', value: 'log10(', type: 'function' },
                { label: 'log2', value: 'log2(', type: 'function' },
                { label: 'e^x', value: 'e^', type: 'power' },
                { label: 'exp', value: 'exp(', type: 'function' }
            ],
            utility: [
                { label: 'min', value: 'min(', type: 'function' },
                { label: 'max', value: 'max(', type: 'function' },
                { label: 'clamp', value: 'clamp(', type: 'function' },
                { label: 'floor', value: 'floor(', type: 'function' },
                { label: 'ceil', value: 'ceil(', type: 'function' },
                { label: 'round', value: 'round(', type: 'function' },
                { label: 'step', value: 'step(', type: 'function' },
                { label: 'sigmoid', value: 'sigmoid(', type: 'function' },
                { label: 'sign', value: 'sign(', type: 'function' },
                { label: 'mod', value: 'mod(', type: 'function' },
                { label: 'sinh', value: 'sinh(', type: 'function' },
                { label: 'cosh', value: 'cosh(', type: 'function' },
                { label: 'tanh', value: 'tanh(', type: 'function' },
                { label: 'x(t)', value: 'x(t) = ', name: 'Parametric x equation', type: 'template' },
                { label: 'y(t)', value: 'y(t) = ', name: 'Parametric y equation', type: 'template' }
            ],
            comparison: [
                { label: '<', value: ' < ', type: 'operator' },
                { label: '>', value: ' > ', type: 'operator' },
                { label: '<=', value: ' <= ', type: 'operator' },
                { label: '>=', value: ' >= ', type: 'operator' },
                { label: '==', value: ' == ', type: 'operator' },
                { label: '!=', value: ' != ', type: 'operator' }
            ]
        };
    }

    build() {
        this.container = document.createElement('div');
        this.container.className = 'math-keyboard';

        if (this.options.showPreview) {
            this.previewElement = document.createElement('div');
            this.previewElement.className = 'math-preview';
            this.previewElement.innerHTML = '<span class="preview-placeholder">Equation preview</span>';
            this.container.appendChild(this.previewElement);
        }

        const tabBar = document.createElement('div');
        tabBar.className = 'keyboard-tabs';
        tabBar.setAttribute('aria-label', 'Math keyboard categories');

        [
            { id: 'basic', label: '123' },
            { id: 'functions', label: 'f(x)' },
            { id: 'symbols', label: 'Symbols' },
            { id: 'advanced', label: 'More' }
        ].forEach((tab, index) => {
            const tabBtn = document.createElement('button');
            tabBtn.className = 'keyboard-tab' + (index === 0 ? ' active' : '');
            tabBtn.dataset.panel = tab.id;
            tabBtn.type = 'button';
            tabBtn.textContent = tab.label;
            tabBtn.setAttribute('aria-pressed', String(index === 0));
            tabBtn.addEventListener('click', () => this.switchPanel(tab.id));
            tabBar.appendChild(tabBtn);
        });

        this.container.appendChild(tabBar);

        const panels = document.createElement('div');
        panels.className = 'keyboard-panel-container';

        const keys = this.keyDefinitions;
        const [seven, eight, nine, divide, four, five, six, multiply,
            one, two, three, minus, zero, decimal, equals, plus] = keys.numbers;
        const basicPanel = this.createPanel('basic', [
            ...keys.equations, keys.variables[0], ...keys.grouping.slice(0, 2),
            seven, eight, nine, divide, ...keys.powers.slice(0, 2),
            four, five, six, multiply, equals, plus,
            one, two, three, minus, zero, decimal
        ]);
        basicPanel.classList.add('active');
        panels.appendChild(basicPanel);

        panels.appendChild(this.createPanel('functions', [...keys.powers, ...keys.trig, ...keys.logExp]));
        panels.appendChild(this.createPanel('symbols', [...keys.variables, ...keys.grouping, ...keys.comparison]));
        panels.appendChild(this.createPanel('advanced', keys.utility));

        this.container.appendChild(panels);

        const actionBar = document.createElement('div');
        actionBar.className = 'keyboard-actions';

        [
            { label: '←', name: 'Move cursor left', action: 'left' },
            { label: '→', name: 'Move cursor right', action: 'right' },
            { label: '⌫', name: 'Backspace', action: 'backspace' },
            { label: 'Clear', action: 'clear' },
            { label: 'Plot', action: 'submit' }
        ].forEach((action) => {
            const btn = document.createElement('button');
            btn.className = 'keyboard-action action-' + action.action;
            btn.textContent = action.label;
            btn.type = 'button';
            if (action.name) btn.setAttribute('aria-label', action.name);
            btn.addEventListener('click', () => this.handleAction(action.action));
            actionBar.appendChild(btn);
        });

        this.container.appendChild(actionBar);

        const mount = document.getElementById('mathKeyboardMount');
        if (mount) {
            mount.appendChild(this.container);
        } else {
            this.input.parentNode.insertBefore(this.container, this.input.nextSibling);
        }
    }

    createPanel(id, keys) {
        const panel = document.createElement('div');
        panel.className = 'keyboard-panel';
        panel.dataset.panel = id;
        keys.forEach((keyDef) => {
            const btn = document.createElement('button');
            btn.className = 'keyboard-key key-' + keyDef.type;
            if (keyDef.label.length > 4) btn.classList.add('long-label');
            btn.textContent = keyDef.label;
            btn.type = 'button';
            if (keyDef.name) btn.setAttribute('aria-label', keyDef.name);
            btn.addEventListener('click', () => this.insert(keyDef.value, keyDef.type === 'function' ? ')' : ''));
            panel.appendChild(btn);
        });
        return panel;
    }

    switchPanel(panelId) {
        this.container.querySelectorAll('.keyboard-tab').forEach((tab) => {
            const active = tab.dataset.panel === panelId;
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-pressed', String(active));
        });
        this.container.querySelectorAll('.keyboard-panel').forEach((panel) => {
            panel.classList.toggle('active', panel.dataset.panel === panelId);
        });
    }

    insert(value, closing = '') {
        const pos = this.input.selectionStart ?? this.input.value.length;
        const end = this.input.selectionEnd ?? pos;
        const before = this.input.value.slice(0, pos);
        const after = this.input.value.slice(end);
        if (value === ')' && pos === end && after.startsWith(')')) {
            this.input.setSelectionRange(pos + 1, pos + 1);
            return;
        }
        const selection = closing ? this.input.value.slice(pos, end) : '';
        const inserted = value + selection + closing;
        if (before.length + inserted.length + after.length > this.input.maxLength) return;
        this.input.value = before + inserted + after;

        const newPos = pos + value.length + selection.length + (selection ? closing.length : 0);
        this.input.setSelectionRange(newPos, newPos);
        this.input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    handleAction(action) {
        const pos = this.input.selectionStart ?? 0;
        const end = this.input.selectionEnd ?? pos;
        const value = this.input.value;

        if (action === 'backspace' && (pos > 0 || end > pos)) {
            const count = end > pos ? 0 : this.getDeleteCount(value, pos);
            const start = pos - count;
            const after = value[pos - 1] === '(' && value[end] === ')' && end === pos ? end + 1 : end;
            this.input.value = value.slice(0, start) + value.slice(after);
            this.input.setSelectionRange(start, start);
        }

        if (action === 'clear') {
            this.input.value = '';
        }

        if (action === 'left' && pos > 0) {
            this.input.setSelectionRange(pos - 1, pos - 1);
        }

        if (action === 'right' && pos < value.length) {
            this.input.setSelectionRange(pos + 1, pos + 1);
        }

        if (action === 'submit') {
            document.getElementById('addEquationBtn')?.click();
        }

        if (this.input.value !== value) this.input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    getDeleteCount(value, pos) {
        const before = value.slice(0, pos);
        return this.deleteTokens.find(token => before.endsWith(token))?.length ?? 1;
    }

    updatePreview() {
        if (!this.previewElement) return;

        const value = this.input.value.trim();
        if (!value) {
            this.previewElement.innerHTML = '<span class="preview-placeholder">Equation preview</span>';
            return;
        }

        if (typeof katex !== 'undefined') {
            try {
                katex.render(this.toLatex(value), this.previewElement, { throwOnError: false });
                return;
            } catch (error) {
                this.previewElement.textContent = value;
                return;
            }
        }

        this.previewElement.textContent = value;
    }

    toLatex(expression) {
        return expression
            .replace(/sqrt\(([^)]+)\)/g, '\\sqrt{$1}')
            .replace(/abs\(([^)]+)\)/g, '|$1|')
            .replace(/log10\(/g, '\\log_{10}(')
            .replace(/\*/g, '\\cdot ')
            .replace(/>=/g, '\\geq ')
            .replace(/<=/g, '\\leq ')
            .replace(/!=/g, '\\neq ')
            .replace(/theta/g, '\\theta')
            .replace(/pi/g, '\\pi')
            .replace(/\^(\d+)/g, '^{$1}')
            .replace(/\^([a-zA-Z])/g, '^{$1}');
    }

    attachEventListeners() {
        this.input.addEventListener('input', () => this.updatePreview());
        this.input.addEventListener('focus', () => this.container.classList.add('keyboard-focused'));
        this.input.addEventListener('blur', () => {
            setTimeout(() => {
                if (!this.container.contains(document.activeElement)) {
                    this.container.classList.remove('keyboard-focused');
                }
            }, 150);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('equationInput');
    if (input) {
        window.mathKeyboard = new MathKeyboard(input, { showPreview: true });
    }
});
