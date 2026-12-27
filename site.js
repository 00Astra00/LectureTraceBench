'use strict';
const $ = (s, root=document) => root.querySelector(s);
const all = (s, root=document) => [...root.querySelectorAll(s)];
const {items,systems,counts,stats,paired,human} = benchmark;
const icon = key => `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">${icons[key]}</svg>`;
const esc = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const number = n => n.toLocaleString('en-US');
const pct = (v,total) => (v*100/total).toFixed(2);
const pad = v => String(v).padStart(2,'0');
const clock = t => [Math.floor(t/3600)||'',pad(Math.floor(t/60)%60),pad(Math.floor(t%60))].filter(Boolean).join(':');
const precise = t => clock(t)+'.'+pad(Math.round(t*100)%100);
const times = arr => arr.map(clock).join(' – ');
const tasks = ['Detail','Reasoning','Cross-segment','Timestamp'];
const types = {detail:'Scan',reasoning:'Brain',cross_segment:'Combine',timestamp:'Clock3'};
const dialog=$('dialog');
all('[data-icon]').forEach(el=>{if(!el.id)el.outerHTML=icon(el.dataset.icon);else el.innerHTML=icon(el.dataset.icon)});
// Two traces recall the two time intervals in a cross-segment question.
$('.traces').innerHTML=['l','r'].map((side,i)=>{
 const hue=i?'#458cd2':'#119d86';
 const curve=i?'M-10 128 C76 125 98 211 181 171 S236 65 312 94 S389 169 464 136':'M-10 180 C72 182 102 75 169 104 S217 200 304 162 S391 71 468 86';
 const [x,y]=i?[181,171]:[169,104];
 return `<svg class="${side}" viewBox="0 0 460 300" preserveAspectRatio="none"><path d="${curve}" fill="none" stroke="${hue}" stroke-width="1.8" opacity=".49"/>
 ${Array.from({length:17},(_,n)=>`<path d="${curve}" transform="translate(0 ${(n+1)*4})" fill="none" stroke="${hue}" opacity="${.21-.011*n}" stroke-width="1"/>`).join('')}
 <path d="M${x} ${y}V${y+116}" stroke="${hue}" stroke-dasharray="4 4" opacity=".6"/>
 <circle cx="${x}" cy="${y}" r="12" fill="${hue}" opacity=".12"/><circle cx="${x}" cy="${y}" r="5.7" fill="${hue}" stroke="white" stroke-width="2"/></svg>`
}).join('');
function menu(open){
 $('nav').classList.toggle('open',open);
 $('.mobile').setAttribute('aria-expanded',open);
 $('.mobile').innerHTML=icon(open?'X':'Menu');
}
$('.mobile').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes($('.mobile'))&&$('nav').classList.contains('open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function activeNav(){
 let active=all('nav a').filter(a=>$(a.hash).getBoundingClientRect().top<=115).pop();
 if(window.innerHeight+scrollY>=document.documentElement.scrollHeight-2)active=$('nav a:last-child');
 all('nav a').forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',activeNav,{passive:true});
activeNav();

let index=0, frameIndex=0, timer, panel='';
const current=()=>items[index];
const at=(t,c)=>c.frames.reduce((best,f,i)=>Math.abs(t-f[0])<Math.abs(t-c.frames[best][0])?i:best,0);
const inside=(t,w)=>t>=w[0]&&t<w[1];
function showFrame(n){
 const c=current();
 frameIndex=(n+c.frames.length)%c.frames.length;
 const [time,file]=c.frames[frameIndex];
 const label=c.course+' · '+precise(time);
 $('#frame').src='frames/'+file;
 $('#frame').alt=label;
 $('#time').textContent=precise(time)+' / '+clock(c.seconds);
 all('#film button').forEach((b,i)=>b.setAttribute('aria-pressed',i===frameIndex));
 all('#jumps button').forEach((b,i)=>b.classList.toggle('active',inside(time,c.intervals[i])));
 const pos=100*time/c.seconds+'%';
 $('#track .handle').style.left=pos;
 $('#track .progress').style.width=pos;
 if(dialog.open && dialog.classList.contains('wide')){
  $('#modal img').src=$('#frame').src;$('#modal img').alt=label;$('#zoomTime').textContent=precise(time);
 }
}
function pause(){
 clearInterval(timer);timer=null;
 $('#play').innerHTML=icon('Play');$('#play').setAttribute('aria-label','Play sampled frames');$('#play').title='Play sampled frames';
}
function jump(n){pause();showFrame(n)}
$('#play').onclick=()=>{
 if(timer){pause();return}
 if(frameIndex>=current().frames.length-2)showFrame(0);
 $('#play').innerHTML=icon('Pause');$('#play').setAttribute('aria-label','Pause frames');$('#play').title='Pause frames';
 timer=setInterval(()=>{showFrame(frameIndex+1);if(frameIndex===current().frames.length-1)pause()},1350)
};
$('#track').onclick=e=>{
 const b=$('#track').getBoundingClientRect();
 jump(at(current().seconds*(e.clientX-b.left)/b.width,current()));
};
$('#film').onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();jump(frameIndex+(e.key==='ArrowLeft'?-1:1));all('#film button')[frameIndex].focus();
};
function loadExample(n){
 pause();
 index=(n+items.length)%items.length;
 const c=current();
 $('#position').textContent=pad(index+1)+' / '+items.length;
 $('#task').value=c.task;$('#language').value=c.lang;
 $('#typeIcon').innerHTML=icon(types[c.task]);
 $('#course').textContent=c.course;
 $('#question').textContent=c.question;$('#question').lang=c.lang;
 $('#source').textContent=c.topic+' · '+(c.license.startsWith('CC')?'MIT OpenCourseWare · '+c.license:'Bilibili');
 $('#sourceLink').href=c.source;
 $('#film').innerHTML=c.frames.map(([t,file])=>`<button aria-label="Frame at ${precise(t)}" title="${precise(t)}" class="${c.intervals.some(w=>inside(t,w))?'evidence':''}"><img alt="" src="frames/${file}"></button>`).join('');
 all('#film button').forEach((b,i)=>b.onclick=()=>jump(i));
 $('#track').innerHTML='<span class="progress"></span>'+c.intervals.map(w=>`<span class="window" style="left:${100*w[0]/c.seconds}%;width:${100*(w[1]-w[0])/c.seconds}%"></span>`).join('')+'<span class="handle"></span>';
 $('#hint').textContent=c.intervals.length===2?'Two passages':'One passage';
 $('#jumps').innerHTML=c.intervals.map(w=>`<button title="Jump to evidence">${icon('Clock3')}${times(w)}</button>`).join('');
 all('#jumps button').forEach((b,i)=>b.onclick=()=>{
  const w=c.intervals[i],f=c.frames.findIndex(([t])=>inside(t,w));
  jump(inside(c.first,w)?at(c.first,c):f);
 });
 showFrame(at(c.first,c));setPanel('');
}
$('#prev').onclick=()=>loadExample(index-1);
$('#next').onclick=()=>loadExample(index+1);
$('#task').onchange=$('#language').onchange=()=>loadExample(items.findIndex(c=>c.lang===$('#language').value && c.task===$('#task').value));
function answer(v){return typeof v==='number'?precise(v)+' ('+number(v)+' s)':esc(v)}
function setPanel(next){
 panel=next;
 const c=current(),compare=next==='compare',open=!!next;
 $('#solution').hidden=!open;
 $('#reveal').setAttribute('aria-expanded',open);
 $('#compare').setAttribute('aria-expanded',compare);
 $('#reveal').innerHTML=icon(open?'ChevronDown':'Eye')+(open?'Hide answer':'Reveal answer');
 $('#compare').innerHTML=compare?'Hide comparison '+icon('ChevronDown'):'Compare models '+icon('ArrowRight');
 if(!open){$('#solution').replaceChildren();return}
 const refs=`<div class="solutionGrid"><div><h4>Reference answer</h4><p lang="${c.lang}">${answer(c.answer)}</p></div><div><h4>What to look for</h4><p lang="${c.lang}">${esc(c.explain)}</p></div></div>`;
 const responses=c.predictions.map(([prediction,pass],i)=>{
 const timed=c.task==='timestamp';
 const msg=timed?'Absolute error '+Math.abs(prediction-c.answer).toFixed(2)+' s · ±10 s tolerance':'Graded by GPT-6 Astra';
 return `<div><h4>${i?'Routed-Fusion':'Window-RAG'} <span class="tag ${pass?'':'no'}">${icon(pass?'CircleCheck':'CircleX')}${pass?'Correct':'Incorrect'}</span></h4><p>${answer(prediction)}</p><small>${msg}</small></div>`
 }).join('');
 $('#solution').innerHTML=refs+(compare?'<div class="solutionGrid">'+responses+'</div>':'');
}
function reveal(which){
 pause();setPanel(which);
 const bottom=$('#solution').getBoundingClientRect().bottom;
 if(which&&bottom>innerHeight-20)window.scrollBy(0,Math.min(bottom-innerHeight+25,$('.qaFoot').getBoundingClientRect().top-92))
}
$('#reveal').onclick=()=>reveal(panel?'':'answer');
$('#compare').onclick=()=>reveal(panel==='compare'?'answer':'compare');
loadExample(0);

const colors=['#288e87','#709ace','#e2a251','#9d8dc4'];
function bar(name,v,width,c){
 return `<div class="bar"><div class="row"><span>${esc(name)}</span><strong>${v}</strong></div><div class="barRail"><div style="width:${width}%;--bar:${c}"></div></div></div>`
}
let statUnit=2;
function histogram(){
 const stat=$('#stat').value;
 const labels=['20 – <30 min','30 – <40 min','40 – <50 min','50 – <60 min','60 – <90 min','90+ min'];
 const data=stat==='task'?tasks.map((t,i)=>[t,0,counts.full[i+1]]):stats[stat].slice();
 if(stat==='discipline')data.sort((a,b)=>b[statUnit]-a[statUnit]);
 const total=statUnit===2?3491:320;
 const max=Math.max(...data.map(r=>r[statUnit]));
 $('#distribution').innerHTML=data.map((r,i)=>bar(stat==='duration'?labels[r[0]]:r[0],number(r[statUnit])+' · '+(r[statUnit]*100/total).toFixed(1)+'%',100*r[statUnit]/max,stat==='task'?colors[i]:'#228f88')).join('');
 $('#distribution').classList.toggle('long',data.length>8);
 $('#statFoot').innerHTML=`<span>${number(total)} ${statUnit===2?'questions':'lectures'}</span>`+(stat==='task'?'<span>2,026 visually tagged</span>':`<button class="textBtn" id="changeUnit">Show ${statUnit===2?'lectures':'questions'} ${icon('RotateCcw')}</button>`);
 if($('#changeUnit'))$('#changeUnit').onclick=()=>{statUnit=statUnit===1?2:1;histogram()};
}
$('#stat').onchange=()=>{statUnit=2;histogram()};
histogram();
const headings=['System','Access','Overall',...tasks];
let scope='reviewed',key=2,direction=-1,shown=[];
function renderTable(){
 const grade=Number($('#grade').value);
 const filter=$('#group').value;
 const rows=systems.filter(m=>m[scope]&&(!filter||m.group===filter)).map(m=>[m.name,m.mode,...m[scope].map((v,i)=>Number(pct(v[grade],counts[scope][i])))]);
 rows.sort((a,b)=>direction*(key<2?a[key].localeCompare(b[key]):a[key]-b[key]));
 shown=rows;
 $('#thead').innerHTML='<tr><th>#</th>'+headings.map((h,i)=>`<th scope="col" ${i===key?'aria-sort="'+(direction===1?'ascending':'descending')+'"':''}><button class="tablebtn">${h}${icon(i===key?direction===1?'ArrowUp':'ArrowDown':'ArrowUpDown')}</button>${i>=2?'<br><small>'+number(counts[scope][i-2])+' QA</small>':''}</th>`).join('')+'</tr>';
 all('.tablebtn').forEach((b,i)=>b.onclick=()=>{
  direction=key===i?-direction:i<2?1:-1;key=i;renderTable();all('.tablebtn')[i].focus({preventScroll:true})
 });
 const best=headings.map((_,k)=>Math.max(...rows.map(r=>r[k])));
 let rank=1;
 $('#body').innerHTML=rows.map((row,i)=>{
  if(!i||row[key]!==rows[i-1][key])rank=i+1;
  return '<tr><td>'+(key<2?i+1:rank)+'</td>'+row.map((v,k)=>`<td class="${k===2?'major':''} ${k>1&&v===best[k]?'best':''}">${k<2?esc(v):v.toFixed(2)+'%'}</td>`).join('')+'</tr>'
 }).join('');

}
all('[data-scope]').forEach(b=>b.onclick=()=>{
 scope=b.dataset.scope;all('[data-scope]').forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
 $('#group').value='';renderTable()
});
$('#group').onchange=$('#grade').onchange=renderTable;
function saveFile(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type}));
 const a=document.createElement('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
$('#csv').onclick=()=>{
 const grade=$('#grade').selectedOptions[0].textContent;
 const grid=[['Test scope','Grading rule',...headings.map((h,i)=>i<2?h:h+' (%)')],...shown.map(r=>[scope,grade,...r])];
 saveFile('LectureTraceBench-'+scope+'.csv',grid.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n','text/csv;charset=utf-8')
};
renderTable();
$('#pairs').innerHTML=['detail','reasoning','cross_segment'].map((task,i)=>{
 const values=['retrieved_correct','audited_correct'].map(k=>paired[task][k]);
 return `<div class="duo">${tasks[i]}${values.map((v,k)=>`<div><i style="width:${v/80*90}%;background:${k?'#008d79':'var(--blue)'}"></i><span class="sr">${k?'Reviewed':'Retrieved'}</span>${v}/80</div>`).join('')}</div>`
}).join('');
function renderPeople(){
 const [n, a, b, c, d] = {reviewed:[210,331,351,94,101],all:[300,425,417,130,145],text:[143,211,231,71,76]}[$('#people').value];
 $('#human').innerHTML=['H-full','H-oracle','Window-RAG','Routed-Fusion'].map((name,i)=>{
 const v=pct([a,b,c,d][i],i<2?2*n:n);
 return bar(name,v+'%',v,i<2?'#008d79':'var(--blue)')
}).join('');
}
$('#people').onchange=renderPeople;
renderPeople();


const bib=`@unpublished{lecturetracebench,
  author = {Anonymous},
  title  = {{LectureTraceBench}: A Bilingual Benchmark for Evidence-Driven Question Answering on Long Lecture Videos},
  url    = {https://github.com/00Astra00/LectureTraceBench},
  note   = {Manuscript}
}`;
function sample(c){
 return {qid:c.qid,language:c.lang,answer_type:c.task,question:c.question,answer:c.answer,evidence_intervals:c.intervals,source_url:c.source,source_license:c.license}
}
const code=`import json
from pathlib import Path

# Run beside the ten downloaded sample records.
file = Path("lecturetracebench-sample.jsonl")
rows = [json.loads(line) for line in
        file.read_text(encoding="utf-8").splitlines()]

def score_time(predicted, reference):
    return int(abs(predicted - reference) <= 10)

def majority(astra, qwen, sonnet):
    return int(sum([astra, qwen, sonnet]) >= 2)

item = next(x for x in rows
            if x["answer_type"] == "timestamp")
print(item["question"])
for seconds in [2724.65, 2737.65]:
    print(seconds, score_time(seconds, item["answer"]))

# For text items, supply three binary grader decisions.
print(majority(True, False, True))`;
const buttons=(label,id,ico)=>`<button class="btn compact" id="${id}">${icon(ico)}${label}</button>`;
function openPanel(kind){
 pause();menu(false);
 const c=current();
 const titles={cite:'Citation',data:'Dataset preview',rules:'Scoring rules',code:'Scoring example',zoom:c.course,sources:'Sources & licensing'};
 const text={
  cite:`<p>BibTeX for the current anonymous manuscript.</p><pre>${esc(bib)}</pre>`,
  data:`<p>This sample contains ten test questions, five in each language. Times are measured in seconds from the beginning of each lecture.</p><h4>Current example</h4><pre>${esc(JSON.stringify(sample(c),null,2))}</pre><p>For internal review. The complete splits are not bundled with this website.</p>`,
  rules:`<p><b>Text answers.</b> GPT-6 Astra, Qwen3-VL-32B-Instruct-AWQ and Claude Sonnet 5.5 compare each response with the reference. A majority vote accepts an answer when at least two graders accept it.</p><p><b>Event times.</b> All grading rules accept times within 10 seconds of the reference, including the endpoints. Missing or unusable answers receive zero.</p><p><b>Overall accuracy.</b> Divide the number of correct answers by the number of questions. The reviewed subset uses the original predictions with reviewed references.</p>`,
  code:`<p>Run this Python 3 example beside the sample JSONL file. It scores two timestamp predictions and demonstrates voting with three supplied text judgments.</p><pre>${esc(code)}</pre><p>The example runs offline. It does not call a model or require an API key.</p>`,
  sources:`<p>The manuscript, questions and scores are from LectureTraceBench. The manuscript uses an anonymous byline.</p><p>The MIT frames come from <a href="${items[0].source}" target="_blank" rel="noopener">18.065 Matrix Methods</a> and <a href="${items[2].source}" target="_blank" rel="noopener">18.02 Multivariable Calculus</a>, MIT OpenCourseWare (CC BY-NC-SA). The Chinese examples link to their individual recordings. See each recording for its source and attribution.</p><p>Rights in each recording remain with its respective rights holder.</p><p><a href="lucide-LICENSE.txt" target="_blank">Lucide icon credits and license</a></p>`,
  zoom:`<img alt=""><div class="row"><button class="square" aria-label="Previous frame" id="frameBack">${icon('ChevronLeft')}</button><span id="zoomTime"></span><button class="square" aria-label="Next frame" id="frameNext">${icon('ChevronRight')}</button></div>`
 };
 dialog.classList.toggle('wide',kind==='zoom');
 $('#modalTitle').textContent=titles[kind];
 $('#modal').innerHTML=text[kind];
 if(['code','data','cite'].includes(kind)){
  const data={cite:bib,code,data:items.map(x=>JSON.stringify(sample(x))).join('\n')}[kind];
  const ext={cite:'bib',code:'py',data:'jsonl'}[kind];
  $('#modal').insertAdjacentHTML('beforeend',`<div class="linkrow">${buttons('Download .'+ext,'save','Download')}${buttons('Copy','copy','Copy')}${kind==='code'?buttons('Get sample','sample','Database'):''}<span role="status"></span></div>`);
  $('#save').onclick=()=>saveFile('lecturetracebench-sample.'+ext,data+'\n','text/plain;charset=utf-8');
  if($('#sample'))$('#sample').onclick=()=>openPanel('data');
  $('#copy').onclick=async()=>{
   let ok=false;
   try {await navigator.clipboard.writeText(data);ok=true}
   catch{const area=document.createElement('textarea');$('#modal').append(area);area.value=data;area.select();ok=document.execCommand('copy');area.remove()}
   $('#modal [role=status]').textContent=ok?'Copied':'Use Download instead';
  };
 }
 if(!dialog.open)dialog.showModal();
 if(kind==='zoom'){
  $('#frameBack').onclick=()=>jump(frameIndex-1);$('#frameNext').onclick=()=>jump(frameIndex+1);showFrame(frameIndex);
 }
}
all('[data-open]').forEach(b=>b.onclick=()=>openPanel(b.dataset.open));
$('#enlarge').onclick=()=>openPanel('zoom');
dialog.onkeydown=e=>{if(dialog.classList.contains('wide')&&['ArrowLeft','ArrowRight'].includes(e.key))jump(frameIndex+(e.key==='ArrowRight'?1:-1))};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{const b=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

;(()=>{
 const scenes=[
 ['Lecture timeline','Index subtitles and board text in overlapping 30-second windows.'],
 ['Cross-segment search','Retrieve each part separately and keep a window for each.'],
 ['Both reference windows covered','Full coverage on 665 reviewed cross-segment questions.',['Window-RAG',25],['Routed-Fusion',61]],
 ['Correct answers with Trace-SFT','Separate 80-question control with the same answering model.',['First only',13],['Second only',13],['Both',32]]]
 const nav=[...document.querySelectorAll('.walkNav button')],play=document.querySelector('#routePlay')
 let i=0,timer
 function draw(n){
 i=n;let [title,desc,...scores]=scenes[i]
 nav.forEach((b,k)=>b.setAttribute('aria-pressed',k===n))
 document.querySelector('#phase').textContent=title
 document.querySelector('#explain').textContent=desc
 document.querySelector('#scene').innerHTML=scores.length?scores.map(([name,num])=>'<div class="scoreLine">'+name+'<span><b style="width:'+num*100/(i===2?665:80)+'%"></b></span>'+num+' / '+(i===2?665:80)+'</div>').join(''):'<div class="timeLine '+(i?'matched':'')+'">'+Array.from({length:24},(_,k)=>'<i style="animation-delay:'+k*.07+'s">'+(i&&k===4?'A':i&&k===18?'B':'')+'</i>').join('')+'</div>'
 }
 function run(on){clearInterval(timer);timer=on?setInterval(()=>draw((i+1)%4),5000):null;play.textContent=on?'Pause':'Play'}
 nav.forEach((b,k)=>b.onclick=()=>{run(false);draw(k)})
 play.onclick=()=>run(!timer);draw(0);run(!matchMedia('(prefers-reduced-motion: reduce)').matches)
})()
