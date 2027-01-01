import {families,targets,validValues,round} from './challenge-data.mjs';
export function drawGraph(canvas,problem,values=null){
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const [w,h]=[canvas.width,canvas.height], pad=48;
    const points=targets(problem), f=families[problem.family];
    const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
    const minX=Math.floor(Math.min(...xs)-1), maxX=Math.ceil(Math.max(...xs)+1);
    const yMin=Math.min(0,...ys), yMax=Math.max(0,...ys);
    const minY=Math.floor(yMin-Math.max(1,(yMax-yMin)*0.15)), maxY=Math.ceil(yMax+Math.max(1,(yMax-yMin)*0.15));
    const X=x=>pad+(x-minX)/(maxX-minX)*(w-2*pad), Y=y=>h-pad-(y-minY)/(maxY-minY)*(h-2*pad);
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
    ctx.font='14px system-ui'; ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=1;
    const grid=(start,end)=>Math.max(1,Math.ceil((end-start)/10));
    for(let x=Math.ceil(minX/grid(minX,maxX))*grid(minX,maxX);x<=maxX;x+=grid(minX,maxX)){
        ctx.strokeStyle='#e2e8f0';ctx.beginPath();ctx.moveTo(X(x),pad);ctx.lineTo(X(x),h-pad);ctx.stroke();
        ctx.fillStyle='#52627c';ctx.fillText(x,X(x),h-pad+18);
    }
    ctx.textAlign='right';
    for(let y=Math.ceil(minY/grid(minY,maxY))*grid(minY,maxY);y<=maxY;y+=grid(minY,maxY)){
        ctx.strokeStyle='#e2e8f0';ctx.beginPath();ctx.moveTo(pad,Y(y));ctx.lineTo(w-pad,Y(y));ctx.stroke();
        ctx.fillStyle='#52627c';ctx.fillText(y,pad-9,Y(y));
    }
    ctx.strokeStyle='#94a3b8';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(pad,Y(0));ctx.lineTo(w-pad,Y(0));if(minX<=0&&maxX>=0){ctx.moveTo(X(0),pad);ctx.lineTo(X(0),h-pad);}ctx.stroke();
    if(validValues(problem.family,values)){
        ctx.save();ctx.beginPath();ctx.rect(pad,pad,w-2*pad,h-2*pad);ctx.clip();
        ctx.strokeStyle='#2454c7';ctx.lineWidth=3;ctx.beginPath();
        for(let i=0;i<=450;i++){
            const x=minX+(maxX-minX)*i/450,y=f.evaluate(x,values);
            if(i===0)ctx.moveTo(X(x),Y(y));else ctx.lineTo(X(x),Y(y));
        }ctx.stroke();ctx.restore();
    }
    for(const [x,y] of points){
        ctx.fillStyle='#b96917';ctx.beginPath();ctx.arc(X(x),Y(y),6,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
    }
    ctx.fillStyle='#52627c';ctx.textAlign='left';ctx.fillText('y',pad-12,pad-18);ctx.textAlign='right';ctx.fillText('x',w-pad+10,h-pad+30);
}
export function numberText(n){return String(round(n));}
export function element(tag,text,attrs={}){
    const el=document.createElement(tag);
    if(text!==null)el.textContent=text;
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    return el;
}
export function tableFor(problem,values=null){
    const table=element('table',null,{'class':'fit-table'});
    const head=table.createTHead().insertRow();
    for(const s of ['x','Target y','Predicted y','Error'])head.append(element('th',s,{'scope':'col'}));
    const body=table.createTBody();
    for(const [x,y] of targets(problem)){
        const row=body.insertRow(), pred=validValues(problem.family,values)?families[problem.family].evaluate(x,values):null;
        for(const t of [x,y,pred===null?'—':numberText(pred),pred===null?'—':numberText(pred-y)])row.insertCell().textContent=t;
    }
    return table;
}
