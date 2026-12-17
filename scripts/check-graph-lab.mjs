import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const script = await readFile(new URL('../graph-lab.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../explore/index.html', import.meta.url), 'utf8');

class Element {
    constructor() { this.children = []; this.handlers = {}; this.attrs = {}; this.hidden = false; this.value = ''; this.checked = false; this.textContent = ''; }
    append(...children) { this.children.push(...children); }
    appendChild(child) { this.children.push(child); }
    replaceChildren(...children) { this.children = children; }
    addEventListener(event, fn) { this.handlers[event] = fn; }
    trigger(event) { this.handlers[event]?.(); }
    setAttribute(name, value) { this.attrs[name] = value; }
    get valueAsNumber() { return this.value === '' ? NaN : Number(this.value); }
}
const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, new Element()]));
const byId = id => elements.get(id);
byId('lab-canvas').width = 640;
const methods = ['clearRect','fillRect','beginPath','moveTo','lineTo','stroke','fillText','save','rect','clip','arc','fill','restore'];
byId('lab-canvas').getContext = () => Object.fromEntries(methods.map(m => [m, () => {}]));
const tableBody = new Element();
byId('lab-table').querySelector = name => { assert.equal(name, 'tbody'); return tableBody; };
const document = {getElementById: byId, createElement: () => new Element()};
vm.runInNewContext(script, {document, location: {search: ''}, URLSearchParams, console});
assert.equal(byId('graph-lab').hidden, false);
assert.equal(byId('lab-equation').textContent, 'y = -0.5*x + 1');
const param = (key, value) => {
    const input = byId('coefficient-controls').children.map(el => el.children[1]).find(el => el.id === 'lab-param-' + key);
    input.value = String(value); input.trigger('input');
};
const family = name => { byId('family').value = name; byId('family').trigger('change'); };
byId('target-toggle').trigger('click');
param('m', -0.75); param('b', 2);
assert.match(byId('target-feedback').textContent, /3\/3/);
byId('limit-domain').checked = true; byId('domain-min').value = '0'; byId('domain-max').value = '4'; byId('limit-domain').trigger('change');
assert.match(byId('target-feedback').textContent, /2\/3/);
assert.equal(tableBody.children[0].children[1].textContent, 'Not plotted');
byId('domain-max').value = '-2'; byId('domain-max').trigger('input');
assert.equal(byId('lab-play').hidden, true);
assert.match(byId('domain-message').textContent, /Enter bounds/);
byId('reset-lab').trigger('click');
assert.equal(byId('limit-domain').checked, false);
assert.equal(byId('lab-equation').textContent, 'y = -0.5*x + 1');
family('quadratic'); byId('target-toggle').trigger('click'); param('h', 2); param('k', -3);
assert.match(byId('target-feedback').textContent, /3\/3/);
family('absolute'); param('a', 1); param('h', 1); param('k', -3);
assert.match(byId('target-feedback').textContent, /3\/3/);
family('wave'); param('A', 3); param('D', 1);
assert.match(byId('target-feedback').textContent, /3\/3/);
assert.equal(new URL(byId('lab-play').href, 'https://marbleslides.email').searchParams.get('equation'), 'y = 3*sin(1*x) + 1');
console.log('Graph lab passed: all four function families, exercise targets, domain validation, reset, numerical table and game deep link.');
