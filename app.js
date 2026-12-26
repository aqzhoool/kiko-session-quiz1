'use strict';
const $=id=>document.getElementById(id),app=$('app'),esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const paths={
finance:'M3 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6q0-2 2-2l12-2v5 M21 12h-5a2 2 0 0 0 0 4h5 M16 14h.3',
sys:'M8 5 1.8 12 8 19M16 5l6.2 7-6.2 7M14 3l-4 18',
robo:'M12 7V3m-1 0h2M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM1 12v3m22-3v3M8 12v2m8-2v2m-6 3h4',
soc:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8.5 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8M16 3.5a4 4 0 0 1 0 7.5m2 3.5q4 1 4 6',
law:'M12 2v19M7 21h10M3 6l9-2 9 2M5 6l-4 9a5 5 0 0 0 8 0L5 6m14 0-4 9a5 5 0 0 0 8 0l-4-9M1 15h8m6 0h8',
eco:'M21 3Q18 5 11 5C1 5 1 19 10 20Q22 21 21 3ZM2 22q4-7 13-11',
security:'M12 2 3.5 5v6q0 7 8.5 11 8.5-4 8.5-11V5L12 2ZM8.5 12l2.5 2.5 5-5',
moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',errors:'M3 4v6h6M3.5 10A9 9 0 1 1 5 18M12 7v6l3 2',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
list:'M9 5h12M9 12h12M9 19h12M2 5l1 1 2-2M2 12l1 1 2-2M2 19l1 1 2-2',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',right:'M9 5l7 7-7 7',back:'M21 12H3m7-7-7 7 7 7',start:'M3 12h18m-7-7 7 7-7 7',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+(paths[k]||paths.book)+'"/></svg>';
const colors={finance:['#008866','#d8f7ed'],sys:['#245ee9','#e2edff'],robo:['#de6722','#ffecda'],soc:['#8850e8','#efe6ff'],law:['#ba790d','#fff1cb'],eco:['#299550','#e1f6d9'],security:['#0b87ac','#daf5ff']};
function badge(s){const [a,b]=colors[s.id]||colors.sys;return '<span class="ico" style="--accent:'+a+';--soft:'+b+'">'+icon(s.id)+'</span>'}
function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let dark=read('up-dark',true),weak=read('quiz-weak3',{}),best=read('quiz-best3',{}),subjects=[],run,timer;
function theme(){document.documentElement.classList.toggle('dark',dark);$('theme').innerHTML=icon(dark?'sun':'moon');$('theme').title=dark?'Светлая тема':'Тёмная тема'}
theme();$('theme').onclick=()=>{dark=!dark;save('up-dark',dark);theme()};
$('home').innerHTML=icon('grid')+'Предметы';$('errors').innerHTML=icon('errors')+'Мои ошибки';
if(weak.security){
 const data=weak.security;
 for(const q of window.QUIZ_OFFLINE_DATA?.find(s=>s.id==='security')?.q||[]){
 if(data[q[0]]){data['pdf-'+q[3].number]=1;delete data[q[0]]}
 }
 save('quiz-weak3',weak);
}
const plural=(n,a='вопрос',b='вопроса',c='вопросов')=>n+' '+(n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c);
const shuffle=xs=>{xs=[...xs];for(let i=xs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]]}return xs};
const qid=q=>q[3]?.number!=null?'pdf-'+q[3].number:q[0];
const missed=s=>s.q.filter(q=>weak[s.id]?.[qid(q)]&&q[3]?.valid?.length!==0);
const back='<a href="#" class="back">'+icon('back')+'Все предметы</a>';
function home(errors=false){
 const total=subjects.reduce((n,s)=>n+s.q.length,0);
 app.innerHTML=(errors?'<div class="section"><h2>Мои ошибки</h2><p class="muted">Повтори вопросы, в которых ошибся. После верного ответа они исчезнут из списка.</p></div>':'<section class="hero"><h1>Подготовка к сессии</h1><div class="info"><span>'+icon('book')+plural(subjects.length,'предмет','предмета','предметов')+'</span><span>'+icon('list')+plural(total)+'</span></div><img src="assets/study.png" alt=""><span class="spark" aria-hidden="true">✦</span><span class="spark sm" aria-hidden="true">✦</span></section><div class="line section"><h2>Мои предметы</h2><label class="search">'+icon('search')+'<input type="search" id="filter" placeholder="Поиск" aria-label="Поиск предмета"></label></div>')+'<div id="grid" class="grid"></div>';
 function fill(query=''){
 const list=subjects.filter(s=>errors?missed(s).length:s.name.toLowerCase().includes(query.trim().toLowerCase()));
 $('grid').innerHTML=list.map(s=>{const b=best[s.id];return '<a class="tile" href="#'+(errors?'repeat/':'')+s.id+'">'+badge(s)+'<span><strong lang="kk">'+esc(s.name)+'</strong><small>'+plural(errors?missed(s).length:s.q.length)+(!errors&&b?.t?' · Лучший результат '+b.s+'/'+b.t:'')+'</small></span><span class="arrow">'+icon('right')+'</span></a>'}).join('')||'<div class="empty">'+(errors?'Пока нет ошибок для повторения.<br><a class="link" href="#">Выбрать предмет</a>':'Предмет не найден. Попробуй другое название.')+'</div>'}
 fill();if(!errors)$('filter').oninput=e=>fill(e.target.value)
}
function info(s){
 return s.id==='security'?'<div class="note">Учебная версия. Неоднозначные задания уточнены, официального ключа нет.<div class="tools"><a class="link" href="security_original.pdf" target="_blank" rel="noopener">Исходный PDF</a><a class="link" href="security_answer_key.txt" target="_blank" rel="noopener">Ответы по номерам</a></div></div>':''
}
function setup(s){
 app.classList.remove('training-view');
 clearInterval(timer);run=null;let mode='train',n=Math.min(20,s.q.length);const w=missed(s);
 app.innerHTML='<div class="narrow">'+back+'<div class="panel"><div class="tag">'+badge(s)+'<div><h1 lang="kk">'+esc(s.name)+'</h1><p class="muted">'+plural(s.q.length)+'</p></div></div><h2>Режим</h2><div class="choices"><button class="mode on" data-m="train">'+icon('book')+'<span><b>Тренировка</b><small>Подсветка ответов</small></span></button><button class="mode" data-m="exam">'+icon('clock')+'<span><b>Экзамен</b><small>1 минута на вопрос</small></span></button></div><h2>Количество вопросов</h2><div class="choices">'+[10,20,50,s.q.length].filter((a,i,x)=>a<=s.q.length&&x.indexOf(a)===i).map(x=>'<button class="count" data-n="'+x+'">'+(x===s.q.length?'Все ('+x+')':x)+'</button>').join('')+'</div><button class="btn" id="go">Начать тест '+icon('start')+'</button>'+(w.length?'<button class="btn secondary" id="weak">Повторить ошибки ('+w.length+')</button>':'')+'</div>'+info(s)+'</div>';
 const paint=()=>app.querySelectorAll('.mode,.count').forEach(b=>{const on=b.dataset.m===mode||+b.dataset.n===n;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 app.querySelectorAll('.mode,.count').forEach(b=>b.onclick=()=>{if(b.dataset.m)mode=b.dataset.m;else n=+b.dataset.n;paint()});paint();
 $('go').onclick=()=>start(s,shuffle(s.q).slice(0,n),mode);if(w.length)$('weak').onclick=()=>start(s,shuffle(w));scrollTo(0,0)
}
function start(s,rows,mode='review'){
 if(!rows.length){location.hash='errors';return}
 clearInterval(timer);run={s,mode,rows,i:0,score:0,miss:[],skip:[],deadline:Date.now()+rows.length*60000,done:false};surprise.arm(run);question();
 if(mode==='exam'){timer=setInterval(tick,500);tick()}
}
function tick(){if(!run||run.done)return;const t=Math.max(0,Math.ceil((run.deadline-Date.now())/1000));if($('tm'))$('tm').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');if(!t){for(const q of run.rows.slice(run.i))record(q,null);finish()}}
function valid(q){return q[3]?.valid??[q[1][0]]}
function record(q,pick){
 const r=run,v=valid(q);if(!v.length){r.skip.push(q);return}
 const w=weak[r.s.id]??={};if(v.includes(pick)){r.score++;delete w[qid(q)]}else{r.miss.push([q,pick]);w[qid(q)]=1}
}
function question(){
 const r=run,q=r.rows[r.i],exam=r.mode==='exam',v=valid(q);r.lock=false;r.options=shuffle(q[1]);
 app.innerHTML='<div class="narrow">'+back+'<div class="line"><b>Вопрос '+(r.i+1)+' из '+r.rows.length+'</b>'+(exam?'<b class="timer" id="tm"></b>':'<span class="muted">Тренировка</span>')+'</div><div class="progress"><i style="width:'+100*(r.i+1)/r.rows.length+'%"></i></div><article class="question" lang="kk"><p class="muted" style="margin-bottom:10px">'+esc(r.s.name)+(q[3]?' · №'+esc(q[3].number):'')+'</p><h2>'+esc(q[0])+'</h2></article><div id="opts" lang="kk">'+r.options.map((o,i)=>'<button class="answer"><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(o)+'</span></button>').join('')+'</div><div id="after" aria-live="polite"></div></div>';
 const buttons=[...app.querySelectorAll('.answer')];
 buttons.forEach((b,i)=>b.onclick=()=>{
 if(r.lock||r.done)return;if(exam&&Date.now()>=r.deadline)return tick();r.lock=true;const pick=r.options[i];record(q,pick);save('quiz-weak3',weak);
 if(exam)return next();
 buttons.forEach((el,j)=>{el.disabled=true;if(v.includes(r.options[j]))el.classList.add('ok');else if(i===j&&v.length)el.classList.add('bad')});
 const letter=String.fromCharCode(65+r.options.indexOf(v[0]));
 const status=v.includes(pick)?'✓ Верно':'✕ Верный ответ — '+letter;
 $('after').innerHTML='<div class="next-dock"><button class="btn" id="next"><span class="verdict">'+status+'</span>'+(r.i===r.rows.length-1?'Итог':'Дальше')+icon('start')+'</button></div>';
 const forward=$('next');
 if(getComputedStyle(forward.parentElement).position==='fixed'){
   const edge=forward.parentElement.getBoundingClientRect().top;
   const chosen=buttons[i].getBoundingClientRect();
   if(chosen.bottom>edge-8)window.scrollBy(0,Math.min(chosen.bottom-edge+8,Math.max(0,chosen.top-8)));
 }
 forward.onclick=next;
 forward.focus({preventScroll:true});
 if(getComputedStyle(forward.parentElement).position!=='fixed')forward.scrollIntoView({block:'nearest'});
 surprise.check(r)
 });
 app.classList.toggle('training-view',!exam);
 if(exam){scrollTo(0,0);tick()}
 else {
   const animate=r.i===0 && app.getBoundingClientRect().top>0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   app.scrollIntoView({block:'start',behavior:animate?'smooth':'auto'});
 }
}
function next(){if(++run.i===run.rows.length)finish();else question()}
function finish(){
 app.classList.remove('training-view');
 clearInterval(timer);const r=run;r.done=true;save('quiz-weak3',weak);
 const t=r.rows.length-r.skip.length,b=best[r.s.id];if(t&&(!b?.t||r.score/t>b.s/b.t)){best[r.s.id]={s:r.score,t};save('quiz-best3',best)}
 app.innerHTML='<div class="narrow">'+back+'<div class="panel"><p class="muted">'+esc(r.s.name)+'</p><div class="score">'+r.score+' / '+t+'</div><h2 style="margin:0">'+(t?Math.round(r.score/t*100)+'% правильных ответов':'Нет оцениваемых вопросов')+'</h2>'+(r.miss.length?'<button class="btn" id="redo">Повторить ошибки ('+r.miss.length+')</button>':'')+'<button class="btn secondary" id="again">Настроить новый тест</button></div>'+r.miss.map(([q,p])=>'<article class="review"><b>'+esc(q[0])+'</b><p>Твой ответ — '+esc(p??'Время вышло')+'</p><p class="correct">Верно — '+esc(valid(q).join(' / '))+'</p><small>'+esc(q[2]||'')+'</small></article>').join('')+r.skip.map(q=>'<article class="review">Без оценки · №'+esc(q[3].number)+'<p>'+esc(q[0])+'</p>'+esc(q[2])+'</article>').join('')+info(r.s)+'</div>';
 if($('redo'))$('redo').onclick=()=>start(r.s,shuffle(r.miss.map(x=>x[0])));$('again').onclick=()=>setup(r.s);scrollTo(0,0)
}
function route(){
 app.classList.remove('training-view');
 clearInterval(timer);run=null;const h=location.hash.slice(1),errors=h==='errors'||h.startsWith('repeat/'),s=subjects.find(x=>x.id===h.split('/').pop());$('home').classList.toggle('active',!errors);$('errors').classList.toggle('active',errors);
 if(s){if(errors)start(s,shuffle(missed(s)));else setup(s)}else home(errors);if(!run)scrollTo(0,0)
}
const order=['security','sys','soc'];
function activate(data){
 data=data.filter(s=>order.includes(s.id));
 if(!data?.length||data.some(s=>!s.q?.length||!s.id||!s.name||s.q.some(q=>!Array.isArray(q[1]))))throw Error('Проверь файлы предметов');
 subjects=data.sort((a,b)=>(order.indexOf(a.id)+1||99)-(order.indexOf(b.id)+1||99));route()
}
async function boot(){
 if(location.protocol!=='file:')try{
 const get=async f=>{const r=await fetch('data/'+f,{cache:'no-store'});if(!r.ok)throw Error();return r.json()};
 const list=await get('manifest.json');if(list.every(f=>/^[\w-]+\.json$/.test(f)))return activate(await Promise.all(list.filter(f=>order.includes(f.slice(0,-5))).map(get)))
 }catch{}
 try{activate(window.QUIZ_OFFLINE_DATA)}catch{app.innerHTML='<p>Распакуй архив полностью или выбери JSON-файлы предметов из папки data.</p><input type="file" multiple accept=".json" id="load">';$('load').onchange=async e=>{try{activate(await Promise.all([...e.target.files].filter(f=>f.name!=='manifest.json').map(async f=>JSON.parse(await f.text()))))}catch{alert('Проверь выбранные файлы')}}}
}
window.onhashchange=()=>{if(subjects.length)route()};window.addEventListener('keydown',e=>{if($('boo').open||!run||run.done||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(/^[1-9]$/.test(e.key))app.querySelectorAll('.answer')[+e.key-1]?.click()});boot()
