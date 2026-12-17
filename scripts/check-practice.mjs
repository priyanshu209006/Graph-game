import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const html = await readFile(new URL('../practice/index.html', import.meta.url), 'utf8');
const script = await readFile(new URL('../practice.js', import.meta.url), 'utf8');

class Element {
    constructor() { this.hidden = true; this.dataset = {}; this.value = ''; this.open = false; this.events = {}; this.attrs = {}; this.textContent = ''; }
    addEventListener(event, fn) { this.events[event] = fn; }
    trigger(event, args = {}) { this.events[event]?.(args); }
    setAttribute(name, value) { this.attrs[name] = value; }
    removeAttribute(name) { delete this.attrs[name]; }
}
const questions = [...html.matchAll(/class="practice-question" data-answer="([^"]+)"/g)].map(([,answer])=>{
    const question = new Element();
    question.dataset.answer = answer;
    const elements = Object.fromEntries(['input','.practice-controls','.check-answer','.practice-feedback','details'].map(key=>[key,new Element()]));
    question.querySelector = key=>elements[key];
    return question;
});
assert.equal(questions.length,36);
const ids = Object.fromEntries(['practice-score','practice-meter','practice-progress','practice-reset'].map(key=>[key,new Element()]));
const document = {querySelectorAll:()=>questions,getElementById:id=>ids[id]};
vm.runInNewContext(script,{document});
assert.equal(ids['practice-progress'].hidden,false);
assert.equal(ids['practice-score'].textContent,'0 / 36 correct');
function check(question,value) {
    const input = question.querySelector('input');
    input.value=value; input.trigger('input');
    question.querySelector('.check-answer').trigger('click');
}
check(questions[0],'10');
assert.equal(questions[0].dataset.status,'correct');
assert.equal(ids['practice-meter'].value,1);
check(questions[4],'-3/4');
assert.equal(questions[4].dataset.status,'correct');
assert.equal(ids['practice-meter'].value,2);
check(questions[4],'−0.75');
assert.equal(questions[4].dataset.status,'correct');
check(questions[1],'1/0');
assert.equal(questions[1].dataset.status,'invalid');
check(questions[1],'1+1');
assert.equal(questions[1].dataset.status,'invalid');
check(questions[1],'2');
assert.equal(questions[1].dataset.status,'incorrect');
assert.equal(questions[1].querySelector('input').attrs['aria-invalid'],'true');
for (const question of questions) check(question,question.dataset.answer);
assert.equal(ids['practice-meter'].value,36);
questions[0].querySelector('details').open=true;
ids['practice-reset'].trigger('click');
assert.equal(ids['practice-meter'].value,0);
assert.equal(questions[0].querySelector('input').value,'');
assert.equal(questions[0].querySelector('details').open,false);
console.log('Practice workbook passed: 36 questions, decimal and fraction answers, invalid input, correct/incorrect status, score and reset.');
