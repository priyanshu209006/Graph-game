import {families,validValues,customFromToken} from './challenge-data.mjs';
import {drawGraph,element,tableFor} from './challenge-graph.mjs';
const mount=document.querySelector('#studio-app');mount.replaceChildren();
const panel=element('div',null,{'class':'fit-layout'}),controls=element('div',null,{'class':'fit-controls'}),visual=element('div',null,{'class':'fit-visual'});
const selector=element('select',null,{id:'studio-family'});for(const [id,f] of Object.entries(families))selector.append(element('option',f.name,{value:id}));
const fields=element('div',null,{'class':'parameter-form'}), model=element('p','',{'class':'equation-form'});
const status=element('p','',{role:'status','class':'fit-feedback'});
const linkField=element('input',null,{type:'text',readonly:'',id:'studio-link','aria-label':'Shareable puzzle URL'});
const copy=element('button','Copy link',{type:'button','class':'primary-link'});
const open=element('a','Open challenge as solver',{'class':'secondary-link',href:'/challenges/','target':'_blank',rel:'noopener'});
const share=element('div',null,{'class':'studio-share'});share.append(element('label','Shareable puzzle link',{for:'studio-link'}),linkField,copy,open,status);
controls.append(element('label','Function family',{for:selector.id}),selector,model,fields,share);
const canvas=element('canvas',null,{width:'720',height:'420',role:'img','aria-label':'Preview of your function and generated targets'});
const wrap=element('div',null,{'class':'fit-table-wrap'});
visual.append(canvas,element('p','Orange points become the solver’s targets; the solver sees an editable starting curve instead of your selected coefficients.',{'class':'graph-legend'}),wrap);
panel.append(controls,visual);mount.append(panel);
let inputs=[];
function refresh(){
    const family=selector.value,values=inputs.map(i=>i.value.trim()===''?NaN:Number(i.value));
    if(!validValues(family,values,true)||values.some(v=>Math.abs(v*4-Math.round(v*4))>1e-8)){
        status.textContent='Choose values in the listed bounds, in increments of 0.25. Nonlinear functions need a nonzero scale.';
        linkField.value='';copy.disabled=true;open.hidden=true;canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);wrap.replaceChildren();return;
    }
    const token=[family,...values].join(','), problem=customFromToken(token);
    if(!problem)return;
    drawGraph(canvas,problem,values);wrap.replaceChildren(tableFor(problem,values));
    const url=new URL('/challenges/',location.origin);url.searchParams.set('custom',token);url.hash='workspace';
    linkField.value=url.href;copy.disabled=false;open.href=url.href;open.hidden=false;status.textContent='Ready to share. The target data has a known solution.';
}
function choose(){
    const f=families[selector.value];model.textContent=f.form;fields.replaceChildren();
    inputs=f.params.map(([id,label,lo,hi],i)=>{
        const field=element('div',null,{'class':'coefficient-field'}),input=element('input',null,{type:'number',min:String(lo),max:String(hi),step:'0.25',id:'studio-'+id,value:String(f.defaults[i])});
        field.append(element('label',label+' ('+id+')',{for:input.id}),input,element('small','Allowed: '+lo+' to '+hi));fields.append(field);input.addEventListener('input',refresh);return input;
    });refresh();
}
selector.addEventListener('change',choose);copy.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(linkField.value);status.textContent='Challenge link copied.';}
    catch{linkField.select();status.textContent='Copy the selected link.';}
});choose();
