import assert from 'node:assert/strict';
import {challenges} from '../challenge-data.mjs';
class Node {
  constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.events={};this.dataset={};this.value='';this.hidden=false;this.textContent='';}
  setAttribute(k,v){this.attrs[k]=String(v);if(k==='id'||k==='value'||k==='href'||k==='class')this[k==='class'?'className':k]=String(v);if(k==='width'||k==='height')this[k]=Number(v);}
  append(...nodes){this.children.push(...nodes);if(this.tag==='select'&&!this.value&&nodes[0]?.tag==='option')this.value=nodes[0].value;}
  replaceChildren(...nodes){this.children=nodes;}
  addEventListener(key,fn){this.events[key]=fn;}
  fire(key){return this.events[key]?.({preventDefault(){}});}
  createTHead(){const n=new Node('thead');this.append(n);return n;}
  createTBody(){const n=new Node('tbody');this.append(n);return n;}
  insertRow(){const n=new Node('tr');this.append(n);return n;}
  insertCell(){const n=new Node('td');this.append(n);return n;}
  getContext(){return new Proxy({}, {get:()=>()=>{},set:()=>true});}
  select(){}
}
const find=(n,p)=>p(n)?n:n.children.filter(c=>c instanceof Node).map(c=>find(c,p)).find(Boolean);
const ids=Object.fromEntries(['workspace','completion-count','completion-meter','reset-completion','studio-app'].map(id=>[id,new Node('div')]));
const stored=new Map();
globalThis.document={createElement:tag=>new Node(tag),querySelector:s=>ids[s.slice(1)],querySelectorAll:()=>[]};
globalThis.localStorage={getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)};
globalThis.location={href:'https://marbleslides.email/challenges/?problem=sensor',origin:'https://marbleslides.email'};
await import('../challenge-ui.mjs');
const root=ids.workspace, form=find(root,n=>n.tag==='form'), m=find(root,n=>n.id==='coefficient-m'), b=find(root,n=>n.id==='coefficient-b');
m.value='1';b.value='3';m.fire('input');form.fire('submit');
assert.match(find(root,n=>n.className==='fit-feedback incorrect').textContent,/Not quite/);
m.value='4/2';m.fire('input');form.fire('submit');
assert.match(find(root,n=>n.className==='fit-feedback correct').textContent,/Correct/);
assert.equal(ids['completion-meter'].value,1);
assert.ok(stored.get('marbleslidesGraphChallengeProgressV1').includes('sensor'));
ids['reset-completion'].fire('click');assert.equal(ids['completion-meter'].value,0);
m.value='1/0';m.fire('input');assert.ok(find(root,n=>n.tag==='button'&&n.textContent==='Check my fit').disabled);
await import('../studio.mjs');
const studio=ids['studio-app'],select=find(studio,n=>n.id==='studio-family');
select.value='quadratic';select.fire('change');
const a=find(studio,n=>n.id==='studio-a'),h=find(studio,n=>n.id==='studio-h'),k=find(studio,n=>n.id==='studio-k');
a.value='-0.5';h.value='1';k.value='5';a.fire('input');
const link=find(studio,n=>n.id==='studio-link');
assert.equal(new URL(link.value).searchParams.get('custom'),'quadratic,-0.5,1,5');
a.value='0';a.fire('input');assert.equal(link.value,'');
a.value='1';a.fire('input');assert.ok(link.value.includes('custom='));
console.log('Challenge interactions passed: wrong/right answer, fraction parsing, stored progress, reset, invalid input, custom builder and share URL.');
