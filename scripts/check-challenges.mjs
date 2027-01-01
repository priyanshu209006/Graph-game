import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {challenges,families,targets,check,validValues,customFromToken,dailyIndex,parseNumber} from '../challenge-data.mjs';
assert.equal(challenges.length,20);
assert.equal(new Set(challenges.map(c=>c.id)).size,challenges.length);
for(const c of challenges){
    assert.ok(validValues(c.family,c.values,true),c.id);
    const points=targets(c);
    assert.equal(new Set(points.map(([x])=>x)).size,points.length);
    assert.ok(points.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)),c.id);
    assert.ok(check(c,c.values).ok,c.id+' expected answer fails');
    for(let i=0;i<c.values.length;i++){
        const incorrect=[...c.values];
        const [, ,lo,hi]=families[c.family].params[i];
        incorrect[i]=incorrect[i]+.25<=hi?incorrect[i]+.25:incorrect[i]-.25;
        assert.ok(!check(c,incorrect).ok,c.id+' accepts wrong coefficient '+i);
    }
    assert.equal(customFromToken([c.family,...c.values].join(',')).family,c.family);
    assert.ok(c.context&&c.hint&&c.solution&&c.lesson);
}
assert.equal(parseNumber('-3/4'),-.75);
assert.equal(parseNumber('1/0'),Infinity);
assert.ok(Number.isNaN(parseNumber('1e4')));
for(const bad of ['__proto__,1,0','line,99,0','line,,0','quadratic,0,0,0','line,0.1,0','line,1,2,3','line,NaN,1'])assert.equal(customFromToken(bad),null,bad);
for(const family of Object.keys(families)){
    const f=families[family];
    for(const v of [f.defaults, f.params.map(p=>p[3]),f.params.map(p=>p[2])]){
        const p=customFromToken([family,...v].join(','));
        assert.ok(p&&check(p,v).ok);
    }
}
assert.notEqual(dailyIndex(new Date('2027-01-01')),dailyIndex(new Date('2027-01-02')));
const html=await readFile(new URL('../dist/challenges/index.html',import.meta.url),'utf8');
for(const c of challenges)assert.ok(html.includes('id="'+c.id+'"')&&html.includes(c.title),c.id+' absent from static HTML');
const home=await readFile(new URL('../dist/index.html',import.meta.url),'utf8'),play=await readFile(new URL('../dist/play/index.html',import.meta.url),'utf8');
assert.ok(home.includes('href="/play/"')&&home.includes('legacy-play.js')&&home.includes('/challenges/'));
assert.ok(play.includes('id="gameCanvas"')&&play.includes('id="launchBtn"')&&play.includes('/game.js'));
console.log('Challenge audit passed: 20 curated problems, coefficient perturbations, custom link validation, daily rotation, static content and preserved game route.');
