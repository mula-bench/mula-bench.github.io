'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
let zh=new URLSearchParams(location.search).get('lang')==='zh', task=0, group='all', by=1, order=-1, metric=2, feedback;
const tr=(a,b)=>zh?b:a;
const types=[
 ['Long-range','长距离检索','How many times had the speaker visited before, and what colors had the detector shown?','讲述者以前来过几次？那时探测器显示过哪些颜色？','Twice. He remembers the detector showing green or blue.','两次。他记得探测器当时显示的是绿色或蓝色。','화자가 다시 찾은 해당 흉가에 관해, 그는 이곳을 이전에 몇 번 방문했다고 했으며 당시 도깨비 탐지기에 어떤 색 계열이 떴다고 기억했나요?',[
 ['00:25','He recalls visiting twice before.','他说自己以前来过两次。'],['32:05','He describes the earlier colors as green or blue.','他回忆之前看到的是绿色或蓝色。']]],
 ['Acoustic','声音辨识','What sound can you hear at 23:37?','录音的第 23 分 37 秒有什么声音？','A man laughs.','一名男子发出了笑声。','녹음의 23분 37초 지점에서 어떤 소리가 들리나요?',[
 ['23:37','A brief laugh is audible in the recording.','录音中可以听到一声短促的笑声。']]],
 ['Factual','事实提取','How high does the speaker rate the haunting at this house?','讲述者给这间房子的灵异指数打了多少分？','About 85.','大约 85 分。','촬영자가 이곳의 흉가 기운 지수를 어느 정도로 평가했나요?',[
 ['14:10','The speaker gives his estimate.','讲述者给出了估计分数。']]],
 ['Temporal','时间关系','When did the speaker first visit the house?','讲述者第一次来这里是什么时候？','In early winter 2020.','2020 年初冬。','화자가 언급한 첫 번째 방문은 언제였나요?',[
 ['01:23','He recalls the season and year of his first visit.','他回忆起第一次到访的季节和年份。']]],
 ['Reasoning','推理','Why did the speaker find the detector reading unusual on this visit?','讲述者为什么觉得这次探测器的反应不同寻常？','It turned red for the first time. On earlier visits it had only shown green or blue.','这是探测器第一次亮红灯，此前两次只显示过绿色或蓝色。','화자가 이번 방문에서 확인한 도깨비 탐지기 반응이 이전 두 차례 방문과 비교해 이례적이었던 이유는 무엇인가요?',[
 ['08:03','The speaker reacts to the first red reading.','他对第一次出现的红色读数感到意外。'],['31:51','He compares it with readings from earlier visits.','他将这次的读数与此前做了对比。']]]
];
const labels=[['Model','模型'],['Overall','综合'],['Semantic','语义'],['Acoustic','声学'],['Factual','事实'],['Reasoning','推理'],['Temporal','时间'],['Long-range','长距离']];
const scores=[
 ['Gemini 3.8 Flash',73.48,79.06,55.59,71.44,72.60,66.67,85.30,'api'],
 ['Gemini 3.7 Flash',73.14,78.96,54.51,70.91,72.51,66.17,85.20,'api'],
 ['Qwen3.8-Omni-Flash',72.57,78.93,52.17,67.95,74.26,66.17,85.90,'api'],
 ['Gemini 3.1 Pro',61.39,72.27,26.54,56.58,68.85,39.68,83.99,'api'],
 ['Qwen3.5-Omni-Plus',60.92,66.77,42.15,61.92,60.38,40.67,80.16,'api'],
 ['Qwen3.5-Omni-Flash',46.47,52.34,27.63,48.02,44.24,27.28,65.56,'api'],
 ['Doubao seed 2.0 Lite',57.01,62.92,38.06,60.07,60.21,26.98,77.95,'api'],
 ['Muse Spark 1.2',33.78,36.67,24.54,37.28,33.60,13.19,48.24,'api'],
 ['MOSS-Audio-8B-Thinking',13.42,13.49,13.19,14.60,14.05,6.75,17.22,'open'],
 ['Qwen3-Omni-30B-A3B-Instruct',24.77,28.91,11.52,28.29,23.39,10.91,33.74,'open'],
 ['Audio Flamingo Next 8B',13.46,15.16,8.01,16.66,11.95,5.16,17.52,'open']
];
const el=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e};
function showTask(){
 $$('#categories button').forEach((b,i)=>{b.textContent=types[i][zh?1:0];b.setAttribute('aria-pressed',i===task)});
 const item=types[task];
 $('#q').textContent=item[zh?3:2];$('#a').textContent=item[zh?5:4];$('#korean').textContent=item[6];
 $('#track').replaceChildren();$('#evi').replaceChildren();$('#original').open=false;
 const pos=item[7].map(([ts,eng,cn])=>{
   const p=el('p');p.append(el('time',ts),el('span',tr(eng,cn)));$('#evi').appendChild(p);
   const [m,s]=ts.split(':').map(Number);return (60*m+s)*100/1977
 });
 if(pos.length>1){const bar=el('b');bar.style.left=pos[0]+'%';bar.style.width=pos[1]-pos[0]+'%';$('#track').append(bar)}
 pos.forEach(x=>{const marker=el('i');marker.style.left=x+'%';$('#track').append(marker)});
}
types.forEach((_,i)=>{const b=el('button');b.onclick=()=>{task=i;showTask()};$('#categories').appendChild(b)});
function table(){
 const filtered=scores.filter(r=>group==='all'||r[8]===group);
 const best=labels.map((_,i)=>i?Math.max(...filtered.map(r=>r[i])):0);
 filtered.sort((a,b)=>order*(by===0?a[0].localeCompare(b[0]):a[by]-b[by]));
 $$('#filter button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===group));
 $$('#columns th').forEach((th,i)=>{
  th.classList.toggle('metric',i===metric);th.firstChild.textContent=tr(...labels[i]);
  if(i===by)th.setAttribute('aria-sort',order===1?'ascending':'descending');
  else th.removeAttribute('aria-sort')
 });
 $('#scores').replaceChildren(...filtered.map(row=>{
  const r=el('tr');row.slice(0,8).forEach((val,i)=>{
   const td=el('td',i?val.toFixed(2):val);
   if(i===metric)td.classList.add('metric');if(i===by)td.classList.add('selected');
   if(i&&best[i]===val)td.classList.add('best');
   r.appendChild(td)
  });return r;
 }));
}
labels.forEach((l,i)=>{
 const th=el('th'),b=el('button');th.scope='col';th.appendChild(b);$('#columns').appendChild(th);
 b.onclick=()=>{order=by===i?-order:i===0?1:-1;by=i;if(i>1){metric=i;$('#metric').value=i}table()};
});
$$('#filter button').forEach(b=>b.onclick=()=>{group=b.dataset.group;table()});
$('#metric').onchange=e=>{const prev=metric;metric=Number(e.target.value);if(by===prev)by=metric;table()};
const content=$$('[data-zh]').map(e=>[e,e.textContent,e.dataset.zh]);
function refresh(){
 clearTimeout(feedback);document.documentElement.lang=tr('en','zh-CN');content.forEach(([e,a,b])=>e.textContent=tr(a,b));
 if(zh&&innerWidth>760)$('.subtitle').textContent=$('.subtitle').textContent.replace('\n','');const sw=$('#language span');sw.textContent=tr('中文','EN');sw.lang=tr('zh-CN','en');
 $('#menu').setAttribute('aria-label',tr('Menu','导航菜单'));
 $('#categories').setAttribute('aria-label',tr('Question type','题型'));
 $('#metric').replaceChildren(...labels.slice(2).map((l,i)=>new Option(tr(...l),i+2)));$('#metric').value=metric;
 showTask();table();setActive()
}
function menu(show=false){$('#nav').classList.toggle('open',show);$('#menu').setAttribute('aria-expanded',show)}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){menu();$('#menu').focus()}});
const anchors=$$('nav a'),panels=anchors.map(a=>$(a.hash));
function setActive(){
 let pos=0;panels.forEach((p,i)=>{if(p.getBoundingClientRect().top<Math.max(110,innerHeight*.23))pos=i});
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)pos=panels.length-1;
 anchors.forEach((a,i)=>{a.classList.toggle('current',i===pos);if(i===pos)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
window.addEventListener('scroll',setActive,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>760)menu();setActive()});
$('#language').onclick=()=>{
 const old=panels.findLast(p=>p.getBoundingClientRect().top<115)||panels[0],top=old.getBoundingClientRect().top;
 zh=!zh;const url=new URL(location.href);if(zh)url.searchParams.set('lang','zh');else url.searchParams.delete('lang');
 history.replaceState(null,'',url);refresh();window.scrollBy({top:old.getBoundingClientRect().top-top,behavior:'instant'})
};
$('#copy').onclick=async()=>{
 const text=$('#bibtex').textContent;let ok=false;clearTimeout(feedback);
 try{await Promise.race([navigator.clipboard.writeText(text),new Promise((_,reject)=>setTimeout(reject,800))]);ok=true}catch{
 const s=window.getSelection();s.removeAllRanges();const range=document.createRange();range.selectNodeContents($('#bibtex'));s.addRange(range);
 try{ok=document.execCommand('copy')}catch{}if(ok)s.removeAllRanges()
 }
 $('#copyText').textContent=ok?tr('Copied','已复制'):tr('Text selected','已选中文字');
 feedback=setTimeout(()=>$('#copyText').textContent=tr('Copy BibTeX','复制 BibTeX'),2400)
}
refresh();
