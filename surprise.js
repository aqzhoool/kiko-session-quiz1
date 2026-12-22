'use strict';
const surprise=(()=>{
 const stage=document.createElement('dialog');
 stage.id='boo';
 stage.setAttribute('aria-label','Сюрприз! Нажми, чтобы вернуться к тесту.');
 stage.innerHTML='<img src="assets/face.webp" alt="" draggable="false"><strong lang="kk">Сессия жақындап қалды!</strong><button type="button" autofocus>Вернуться к тесту ×</button>';
 document.body.append(stage);
 const audio=new Audio('assets/howl.wav');audio.preload='auto';audio.volume=.26;
 const face=stage.querySelector('img');
 let timeout;
 function hide(){clearTimeout(timeout);audio.pause();if(stage.open)stage.close()}
 stage.onclick=hide;stage.oncancel=hide;
 window.addEventListener('hashchange',hide);window.addEventListener('pagehide',hide);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
 const key='quizup.surprise.seen';
 function unseen(){
   try{return localStorage.getItem(key)===null}catch{return false}
 }
 function showOnce(){
   if(document.hidden||!unseen()||stage.open||!face.complete||!face.naturalWidth)return;
   try{
     localStorage.setItem(key,'1');
     if(localStorage.getItem(key)!=='1')return;
   }catch{return}
   stage.showModal();timeout=setTimeout(hide,2000);
   try{audio.currentTime=0;audio.play().catch(()=>{})}catch{}
 }
 return {arm(r){if(!unseen()||r.mode!=='train'||r.rows.length<3||typeof stage.showModal!=='function'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 r.booAt=3+Math.floor(Math.random()*(Math.min(9,r.rows.length)-2));
},
 check(r){if(r.mode!=='train'||r.i+1!==r.booAt||document.hidden)return;
 r.booAt=null;
 if(window.navigator?.locks?.request){
   return window.navigator.locks.request(key,{ifAvailable:true},lock=>{
     if(lock)showOnce()
   }).catch(()=>{})
 }
 showOnce()
 }}
})();
