import {challenges,families,validValues,parseNumber,check,customFromToken,dailyIndex} from './challenge-data.mjs';
import {drawGraph,element,tableFor} from './challenge-graph.mjs';
const STORAGE='marbleslidesGraphChallengeProgressV1';
function read(){
    try {const v=JSON.parse(localStorage.getItem(STORAGE));return new Set(Array.isArray(v)?v.filter(id=>challenges.some(c=>c.id===id)):[]);}
    catch{return new Set();}
}
let completed=read();
function syncProgress(){
    document.querySelector('#completion-count').textContent=completed.size+' / '+challenges.length+' curated challenges completed';
    document.querySelector('#completion-meter').value=completed.size;
    document.querySelectorAll('[data-completion]').forEach(el=>{el.hidden=!completed.has(el.dataset.completion);});
}
const reset=document.querySelector('#reset-completion');
reset.hidden=false;reset.addEventListener('click',()=>{completed=new Set();try{localStorage.removeItem(STORAGE);}catch{}syncProgress();});
syncProgress();
const url=new URL(location.href), params=url.searchParams;
const custom=params.has('custom')?customFromToken(params.get('custom')):null;
const chosen=custom||challenges.find(p=>p.id===params.get('problem'))||(params.get('daily')==='1'?challenges[dailyIndex()]:challenges[0]);
const mount=document.querySelector('#workspace');mount.replaceChildren();
if(params.has('custom')&&!custom)mount.append(element('p','This custom link is invalid. Showing the first curated challenge instead.',{'role':'status'}));
const top=element('div',null,{'class':'workspace-heading'});
top.append(element('h2',chosen.title),element('p',chosen.context),element('p',families[chosen.family].form,{'class':'equation-form'}));mount.append(top);
const cols=element('div',null,{'class':'fit-layout'}), left=element('div',null,{'class':'fit-controls'}), right=element('div',null,{'class':'fit-visual'});
const form=element('form',null,{'class':'parameter-form'});
const inputs=families[chosen.family].params.map(([id,label,lo,hi],i)=>{
    const field=element('div',null,{'class':'coefficient-field'}), input=element('input',null,{id:'coefficient-'+id,type:'text',inputmode:'decimal',autocomplete:'off',maxlength:'48',value:String(families[chosen.family].defaults[i]),'aria-describedby':'range-'+id});
    field.append(element('label',label+' ('+id+')',{'for':input.id}),input,element('small','Allowed: '+lo+' to '+hi,{id:'range-'+id}));form.append(field);return input;
});
const submit=element('button','Check my fit',{type:'submit','class':'primary-link'});
const feedback=element('p','Adjust the coefficients to see your predicted curve.',{role:'status','class':'fit-feedback'});
form.append(submit,feedback);left.append(form);
const hint=element('details',null);hint.append(element('summary','Show a hint'),element('p',chosen.hint));left.append(hint);
const solution=element('details',null);solution.append(element('summary','Show worked solution'),element('p',chosen.solution));left.append(solution);
if(chosen.lesson)left.append(element('a','Review this topic',{href:'/learn/'+chosen.lesson+'/'}));
const canvas=element('canvas',null,{width:'720',height:'420','aria-label':'Graph of the target points and predicted curve. Numerical values are listed below.',role:'img'});
const legend=element('p','● Orange: target data     — Blue: your predicted graph',{'class':'graph-legend'});
const tableWrap=element('div',null,{'class':'fit-table-wrap'});right.append(canvas,legend,tableWrap);
cols.append(left,right);mount.append(cols);
const bottom=element('div',null,{'class':'page-actions'});
const idx=challenges.findIndex(c=>c.id===chosen.id);
if(idx>=0){
    bottom.append(element('a','Next challenge →',{href:'?problem='+challenges[(idx+1)%challenges.length].id+'#workspace','class':'secondary-link'}));
}
const link=element('button','Copy challenge link',{type:'button','class':'ghost-link'});
const shareStatus=element('span','',{role:'status'});
link.addEventListener('click',async()=>{
    const share=new URL('/challenges/',location.origin);
    if(custom)share.searchParams.set('custom',params.get('custom'));else share.searchParams.set('problem',chosen.id);
    share.hash='workspace';
    try{await navigator.clipboard.writeText(share.href);shareStatus.textContent='Link copied.';}catch{shareStatus.textContent='Select and copy this link: ';const field=element('input',null,{readonly:'','aria-label':'Share link',value:share.href});shareStatus.append(field);field.select();}
});bottom.append(link,shareStatus);mount.append(bottom);
function values(){return inputs.map(i=>parseNumber(i.value));}
function refresh(){
    const v=values(); const valid=validValues(chosen.family,v);
    drawGraph(canvas,chosen,valid?v:null);tableWrap.replaceChildren(tableFor(chosen,valid?v:null));
    feedback.textContent=valid?'Compare your predictions with every target.':'Enter valid numbers within the displayed ranges (decimals or fractions).';
    feedback.className='fit-feedback';submit.disabled=!valid;
}
inputs.forEach(i=>i.addEventListener('input',refresh));
form.addEventListener('submit',e=>{
    e.preventDefault();const result=check(chosen,values());
    if(!validValues(chosen.family,values()))return;
    if(result.ok){
        feedback.textContent='Correct! Every predicted value matches the targets.';feedback.className='fit-feedback correct';
        if(idx>=0){completed.add(chosen.id);try{localStorage.setItem(STORAGE,JSON.stringify([...completed]));}catch{}syncProgress();}
    }else{
        feedback.textContent='Not quite. Largest absolute error: '+Math.max(...result.errors.map(Math.abs)).toFixed(4)+'. Check the target table.';feedback.className='fit-feedback incorrect';
    }
});
refresh();
