(() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const lab = $('graph-lab');
    if (!lab) return;

    const families = {
        line: {
            controls: [['m', 'Slope m', -2, 2, 0.05, -0.5], ['b', 'Intercept b', -8, 8, 0.25, 1]],
            evaluate: (x, { m, b }) => m * x + b,
            equation: ({ m, b }) => `${num(m)}*x${signed(b)}`,
            explain: ({ m, b }) => `Slope ${num(m)}; y-intercept (0, ${num(b)}). ${m === 0 ? 'Horizontal line.' : m < 0 ? 'Decreases as x increases.' : 'Increases as x increases.'}`,
            targets: [[-4, 5], [0, 2], [4, -1]]
        },
        quadratic: {
            controls: [['a', 'Curvature a', -1, 1, 0.05, 0.25], ['h', 'Horizontal shift h', -6, 6, 0.25, 0], ['k', 'Vertical shift k', -6, 6, 0.25, -2]],
            evaluate: (x, { a, h, k }) => a * (x - h) ** 2 + k,
            equation: ({ a, h, k }) => `${num(a)}*(x${signed(-h)})^2${signed(k)}`,
            explain: ({ a, h, k }) => a === 0 ? `Constant line y = ${num(k)}; when a = 0 there is no unique vertex.` : `Vertex (${num(h)}, ${num(k)}); opens ${a > 0 ? 'upward' : 'downward'}. Axis of symmetry x = ${num(h)}.`,
            targets: [[-2, 1], [2, -3], [6, 1]]
        },
        absolute: {
            controls: [['a', 'Slope magnitude a (signed)', -2, 2, 0.05, 0.5], ['h', 'Horizontal shift h', -6, 6, 0.25, 0], ['k', 'Vertical shift k', -6, 6, 0.25, -1]],
            evaluate: (x, { a, h, k }) => a * Math.abs(x - h) + k,
            equation: ({ a, h, k }) => `${num(a)}*abs(x${signed(-h)})${signed(k)}`,
            explain: ({ a, h, k }) => a === 0 ? `Constant line y = ${num(k)}; no corner.` : `Corner (${num(h)}, ${num(k)}); opens ${a > 0 ? 'upward' : 'downward'}. Left slope ${num(-a)}, right slope ${num(a)}.`,
            targets: [[-3, 1], [1, -3], [5, 1]]
        },
        wave: {
            controls: [['A', 'Amplitude coefficient A', -5, 5, 0.25, 2], ['B', 'Frequency coefficient B', 0.25, 3, 0.25, 1], ['D', 'Midline D', -5, 5, 0.25, 0]],
            evaluate: (x, { A, B, D }) => A * Math.sin(B * x) + D,
            equation: ({ A, B, D }) => `${num(A)}*sin(${num(B)}*x)${signed(D)}`,
            explain: ({ A, B, D }) => A === 0 ? `Constant line y = ${num(D)}; the wave has zero amplitude.` : `Amplitude ${num(Math.abs(A))}; period ≈ ${num(2 * Math.PI / B)}; midline y = ${num(D)}.`,
            targets: [[-Math.PI / 2, -2], [0, 1], [Math.PI / 2, 4]]
        }
    };

    const num = n => String(Number(n.toFixed(3)));
    const signed = n => n < 0 ? ` - ${num(-n)}` : ` + ${num(n)}`;
    const canvas = $('lab-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const controls = $('coefficient-controls');
    const familySelect = $('family');
    const domainSwitch = $('limit-domain');
    const domainMin = $('domain-min');
    const domainMax = $('domain-max');
    const targetToggle = $('target-toggle');
    const targetFeedback = $('target-feedback');
    let selected = new URLSearchParams(location.search).get('family');
    if (!Object.hasOwn(families, selected)) selected = 'line';
    familySelect.value = selected;
    let values = {};
    let showTargets = false;

    function initFamily() {
        selected = familySelect.value;
        values = {};
        controls.replaceChildren();
        for (const [key, name, min, max, step, initial] of families[selected].controls) {
            values[key] = initial;
            const block = document.createElement('div');
            block.className = 'lab-slider';
            const label = document.createElement('label');
            const output = document.createElement('output');
            const input = document.createElement('input');
            input.id = `lab-param-${key}`;
            input.type = 'range';
            input.min = min;
            input.max = max;
            input.step = step;
            input.value = initial;
            label.htmlFor = input.id;
            label.textContent = name;
            output.htmlFor = input.id;
            output.textContent = num(initial);
            input.addEventListener('input', () => {
                values[key] = input.valueAsNumber;
                output.textContent = num(values[key]);
                render();
            });
            const heading = document.createElement('div');
            heading.className = 'lab-slider-heading';
            heading.append(label, output);
            block.append(heading, input);
            controls.appendChild(block);
        }
        render();
    }

    function domain() {
        if (!domainSwitch.checked) return null;
        const lo = domainMin.valueAsNumber, hi = domainMax.valueAsNumber;
        if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo < -10 || hi > 10 || lo >= hi) return false;
        return [lo, hi];
    }

    function inDomain(x, d) {
        return d !== false && (!d || (x >= d[0] - 1e-9 && x <= d[1] + 1e-9));
    }

    function drawGraph(f, d) {
        const size = canvas.width, padding = 43;
        const side = size - 2 * padding;
        const px = x => padding + (x + 10) / 20 * side;
        const py = y => padding + (10 - y) / 20 * side;
        ctx.clearRect(0, 0, size, size);
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, size, size);
        ctx.font = '13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let n = -10; n <= 10; n++) {
            ctx.beginPath();
            ctx.strokeStyle = n === 0 ? '#576a8b' : n % 2 === 0 ? '#cdd8e8' : '#edf1f8';
            ctx.lineWidth = n === 0 ? 2 : 1;
            ctx.moveTo(px(n), py(-10)); ctx.lineTo(px(n), py(10));
            ctx.moveTo(px(-10), py(n)); ctx.lineTo(px(10), py(n));
            ctx.stroke();
            if (n % 2 === 0) {
                ctx.fillStyle = '#435673';
                ctx.fillText(num(n), px(n), size - 25);
                ctx.fillText(num(n), 23, py(n));
            }
        }
        ctx.fillText('x', size - 20, py(0));
        ctx.fillText('y', px(0), 21);

        ctx.save();
        ctx.beginPath(); ctx.rect(padding, padding, side, side); ctx.clip();
        if (d !== false) {
            const [start, end] = d || [-10, 10];
            ctx.beginPath();
            ctx.lineWidth = 4;
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#2854d1';
            for (let i = 0; i <= 600; i++) {
                const x = start + (end - start) * i / 600;
                const y = f.evaluate(x, values);
                if (i === 0) ctx.moveTo(px(x), py(y));
                else ctx.lineTo(px(x), py(y));
            }
            ctx.stroke();
            if (d) {
                ctx.fillStyle = '#2854d1';
                for (const x of d) {
                    ctx.beginPath(); ctx.arc(px(x), py(f.evaluate(x, values)), 5, 0, 2 * Math.PI); ctx.fill();
                }
            }
        }
        if (showTargets) {
            for (const [x, y] of f.targets) {
                const matches = inDomain(x, d) && Math.abs(f.evaluate(x, values) - y) <= 0.05;
                ctx.beginPath(); ctx.arc(px(x), py(y), 8, 0, 2 * Math.PI);
                ctx.fillStyle = matches ? '#137d60' : '#b65d0a';
                ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
                ctx.fillStyle = '#263750';
                ctx.font = 'bold 13px system-ui, sans-serif';
                ctx.fillText(`(${num(x)}, ${num(y)})`, px(x), py(y) - 16);
            }
        }
        ctx.restore();
    }

    function render() {
        const f = families[selected], d = domain();
        const eq = `y = ${f.equation(values)}${d ? ` {${num(d[0])} <= x <= ${num(d[1])}}` : ''}`;
        $('domain-inputs').hidden = !domainSwitch.checked;
        $('domain-message').textContent = d === false ? 'Enter bounds between −10 and 10, with the start below the end.' : '';
        $('lab-equation').textContent = eq;
        $('lab-summary').textContent = f.explain(values);
        canvas.setAttribute('aria-label', `Coordinate graph of ${eq}. ${f.explain(values)}`);
        drawGraph(f, d);
        const tbody = $('lab-table').querySelector('tbody');
        tbody.replaceChildren();
        const points = [-4, -2, 0, 2, 4];
        for (const x of points) {
            const row = document.createElement('tr'), xCell = document.createElement('th'), yCell = document.createElement('td');
            xCell.scope = 'row';
            xCell.textContent = num(x);
            yCell.textContent = inDomain(x, d) ? num(f.evaluate(x, values)) : 'Not plotted';
            row.append(xCell, yCell); tbody.appendChild(row);
        }
        targetFeedback.hidden = !showTargets;
        if (showTargets) {
            const matched = f.targets.filter(([x,y]) => inDomain(x, d) && Math.abs(f.evaluate(x, values) - y) <= 0.05).length;
            const targetPoints = f.targets.map(([x,y]) => `(${num(x)}, ${num(y)})`).join(', ');
            targetFeedback.textContent = `${matched}/${f.targets.length} targets matched (±0.05 in y). ${targetPoints}.${matched === f.targets.length ? ' All targets matched!' : ''}`;
        }
        const play = $('lab-play');
        play.href = '/play/?' + new URLSearchParams({ mode: 'zen', equation: eq }).toString();
        play.hidden = d === false;
    }

    familySelect.addEventListener('change', initFamily);
    domainSwitch.addEventListener('change', render);
    domainMin.addEventListener('input', render);
    domainMax.addEventListener('input', render);
    targetToggle.addEventListener('click', () => {
        showTargets = !showTargets;
        targetToggle.setAttribute('aria-pressed', String(showTargets));
        targetToggle.textContent = showTargets ? 'Hide exercise targets' : 'Show exercise targets';
        render();
    });
    $('reset-lab').addEventListener('click', () => {
        domainSwitch.checked = false;
        domainMin.value = '-6';
        domainMax.value = '6';
        showTargets = false;
        targetToggle.setAttribute('aria-pressed', 'false');
        targetToggle.textContent = 'Show exercise targets';
        initFamily();
    });
    initFamily();
    lab.hidden = false;
})();
