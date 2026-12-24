(function(){
var r=document.documentElement;
if(!r.classList.contains('anim'))return;
function $(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s));}
var base=r.classList.contains('intro-on')?0.95:0;
var LS='main h1,main h2,main .lead,.hero p.in,.band p,.diag p';
var lines=[];
function clamp(v,a,b){return Math.min(b,Math.max(a,v));}

/* 1. franja de imagenes que avanza con el scroll */
var pins=[];
try{
var HOLD=0.07;
function esc(x){return x.replace(/&/g,'&amp;').replace(/</g,'&lt;');}
pins=$('[data-pin]').map(function(pin){
 var P={pin:pin,inner:pin.querySelector('.pin-in'),on:false,last:-1};
 P.cards=$('figure',pin).map(function(f){var im=f.querySelector('img');return {el:f,ar:(+im.getAttribute('width'))/(+im.getAttribute('height'))};});
 var cue=document.createElement('div');cue.className='cue';cue.setAttribute('aria-hidden','true');cue.innerHTML='<i></i><span>sigue bajando</span>';
 cue.style.display='none';P.inner.appendChild(cue);P.cue=cue;
 pin.addEventListener('focusin',function(ev){
  if(!P.on)return;var f=ev.target.closest&&ev.target.closest('figure');if(!f)return;
  var i=P.cards.map(function(c){return c.el;}).indexOf(f);if(i<0)return;
  var p=HOLD+(i/(P.cards.length-1))*(1-2*HOLD);
  var top=pin.getBoundingClientRect().top+window.pageYOffset;
  window.scrollTo({top:top+p*(pin.offsetHeight-window.innerHeight),behavior:'instant'});
 });
 return P;
});
function geom(P){
 var rc=P.inner.getBoundingClientRect(),sw=rc.width,sh=rc.height,mob=sw<900;
 P.sw=sw;P.sh=sh;P.mob=mob;P.cy=mob?sh*0.58:sh*0.5;P.gap=mob?14:22;
 var maxH=mob?sh*0.48:sh*0.7,maxW=mob?sw-48:sw*0.42;
 var sm=mob?Math.min(170,Math.max(110,sh*0.19)):Math.min(250,Math.max(150,sh*0.26));
 P.inner.style.setProperty('--sh',sm+'px');
 P.cards.forEach(function(c){
  var ih=Math.min(maxH-20,(maxW-20)/c.ar),iw=ih*c.ar;
  c.W=iw+20;c.H=ih+20;c.s0=Math.min(0.82,sm/c.H);
  c.el.style.width=c.W+'px';
 });
}
function render(P,p){
 var n=P.cards.length,t=clamp((p-HOLD)/(1-2*HOLD),0,1)*(n-1),i,x=[],W=[],S=[],E=[];
 for(i=0;i<n;i++){var c=P.cards[i],k=clamp(1-Math.abs(i-t),0,1);k=k*k*(3-2*k);E[i]=k;S[i]=c.s0+(1-c.s0)*k;W[i]=c.W*S[i];}
 x[0]=0;for(i=1;i<n;i++){x[i]=x[i-1]+(W[i-1]+W[i])/2+P.gap;}
 var f=Math.min(n-2,Math.floor(t)),X=x[f]+(x[f+1]-x[f])*(t-f),cx=P.sw/2;
 for(i=0;i<n;i++){
  var cd=P.cards[i],xc=cx+x[i]-X;
  cd.el.style.transform='translate3d('+(xc-cd.W/2).toFixed(1)+'px,'+(P.cy-cd.H/2).toFixed(1)+'px,0) scale('+S[i].toFixed(4)+')';
  cd.el.style.zIndex=Math.round(E[i]*10);
  cd.el.style.setProperty('--a',clamp((E[i]-0.6)/0.4,0,1).toFixed(3));
 }
 P.cue.style.opacity=clamp(1-p/0.1,0,1).toFixed(2);
}
function progress(P){
 var rc=P.pin.getBoundingClientRect(),tot=rc.height-window.innerHeight;
 return {p:tot>0?clamp(-rc.top/tot,0,1):0,near:rc.top<window.innerHeight*1.5&&rc.bottom>-window.innerHeight*0.5};
}
function stripOK(){return window.innerHeight>=520&&window.innerWidth>=320;}
function setStrip(P,on){
 if(on&&!P.on){P.pin.style.setProperty('--n',P.cards.length);P.pin.classList.add('is-strip');P.cue.style.display='';P.on=true;}
 else if(!on&&P.on){P.pin.classList.remove('is-strip');P.cue.style.display='none';P.cards.forEach(function(c){c.el.removeAttribute('style');});P.inner.style.removeProperty('--sh');P.on=false;}
}
function layoutPins(){
 var ok=stripOK();
 pins.forEach(function(P){setStrip(P,ok);if(P.on){geom(P);P.last=-1;}});
}
layoutPins();
}catch(e){pins.forEach(function(P){P.pin.classList.remove('is-strip');});pins=[];}

/* 2. hero: las formas reaccionan al scroll */
var art=document.querySelector('.hero .art'),heroEnd=0;
function measureHero(){if(!art)return;var h=art.closest('.hero').getBoundingClientRect();heroEnd=h.bottom+window.pageYOffset;}
measureHero();

var tick=false,lastP=-1;
function frame(){
 tick=false;
 if(art&&heroEnd>0){var p=Math.round(clamp(window.pageYOffset/heroEnd,0,1)*200)/200;if(p!==lastP){lastP=p;art.style.setProperty('--p',p);}}
 pins.forEach(function(P){
  if(!P.on)return;var q=progress(P);if(!q.near)return;
  var key=Math.round(q.p*2000);if(key===P.last)return;P.last=key;render(P,q.p);
 });
}
function req(){if(!tick){tick=true;window.requestAnimationFrame(frame);}}
window.addEventListener('scroll',req,{passive:true});
pins.forEach(function(P){if(P.on){var q=progress(P);render(P,q.p);}});
frame();

/* 3. textos por lineas */
try{
 function split(e){
  e.textContent=e._t;
  var w=e._t.split(' ').filter(function(x){return x;});
  e.innerHTML=w.map(function(x){return '<span class="w">'+esc(x)+'</span>';}).join(' ');
  var sp=e.querySelectorAll('.w'),L=[],cur=null,top=null,i;
  for(i=0;i<sp.length;i++){var tp=sp[i].offsetTop;if(top===null||Math.abs(tp-top)>3){cur=[];L.push(cur);top=tp;}cur.push(w[i]);}
  e.innerHTML=L.map(function(l,j){return '<span class="ln"><span class="li" style="--i:'+j+'">'+esc(l.join(' '))+'</span></span>';}).join(' ');
 }
 var ioL=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');ioL.unobserve(en.target);}});},{rootMargin:'0px 0px -6% 0px'});
 $(LS).forEach(function(e){
  if(e.closest('.pin')){e.classList.add('sp');return;}
  if(e.children.length||!e.textContent.trim()){e.classList.add('sp');return;}
  e._t=e.textContent;lines.push(e);
 });
 lines.forEach(function(e){
  split(e);e.classList.add('sp');
  var rc=e.getBoundingClientRect();
  e.style.setProperty('--d',(rc.top<window.innerHeight*0.9?base:0)+'s');
  void e.offsetWidth;ioL.observe(e);
 });
 var lastW=window.innerWidth,tm=null;
 function resplit(){lines.forEach(function(e){var was=e.classList.contains('in');split(e);if(was)e.classList.add('in');});}
 window.addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(function(){
  if(window.innerWidth!==lastW){lastW=window.innerWidth;resplit();}
  layoutPins();measureHero();pins.forEach(function(P){if(P.on){P.last=-1;}});req();
 },180);});
 if(document.fonts&&document.fonts.ready){document.fonts.ready.then(function(){resplit();layoutPins();measureHero();req();});}
}catch(e){
 $(LS).forEach(function(x){x.classList.add('sp','in');});
}

/* 4. bloques que suben y aparecen */
try{
 var BS='.hero .bt,.card,.met>div,.steps>div,.val li,main details,.f,.hora,.diag,.band .big,.nota,.gal figure,.gal-ancho,.pie .g';
 var ioB=new IntersectionObserver(function(es){es.forEach(function(en){
  if(en.isIntersecting){var t=en.target;t.classList.add('in');ioB.unobserve(t);
   setTimeout(function(){t.classList.remove('rise','in');t.style.removeProperty('--i');t.style.removeProperty('--d');},1800);}
 });},{rootMargin:'0px 0px -8% 0px'});
 $(BS).forEach(function(e){
  if(e.closest('.is-strip'))return;
  var sibs=$(BS,e.parentNode).filter(function(x){return x.parentNode===e.parentNode;}),idx=Math.min(5,sibs.indexOf(e));
  e.style.setProperty('--i',idx);
  if(e.matches('.hero .bt'))e.style.setProperty('--d',(base+0.35)+'s');
  e.classList.add('rise');ioB.observe(e);
 });
}catch(e){
 $('.rise').forEach(function(x){x.classList.remove('rise');});
}

/* 5. zorro detras del hero: cuadros del GIF en una sola imagen (8 x 8); el logo final toma el lugar del actual */
try{
var fox=document.querySelector('.fox');
if(fox){
 var COLS=8,ROWS=8,N=57,FPS=25,CX=0.6452,CY=0.5019,CD=0.6989,sp=new Image(),gone=false;
 r.classList.add('fox-wait');
 function drop(){gone=true;r.classList.remove('fox-wait');if(fox.parentNode)fox.parentNode.removeChild(fox);}
 sp.onerror=drop;
 setTimeout(function(){if(!fox.classList.contains('on'))drop();},8000);
 sp.onload=function(){
  if(gone)return;
  var t0=null;
  function show(k){fox.style.backgroundPosition=((k%COLS)/(COLS-1)*100)+'% '+(Math.floor(k/COLS)/(ROWS-1)*100)+'%';}
  function reveal(){r.classList.remove('fox-wait');r.classList.add('fox-land');}
  function land(){
   var iso=document.querySelector('.hero .art .iso');
   try{
    var lr=fox.getBoundingClientRect(),ir=iso.getBoundingClientRect();
    if(!ir.width)throw 0;
    var s=ir.width/(CD*lr.width),
        tx=ir.left+ir.width/2-(lr.left+CX*lr.width),
        ty=ir.top+ir.height/2-(lr.top+CY*lr.height),
        m=new DOMMatrix(window.getComputedStyle(fox).transform);
    fox.style.transformOrigin=(CX*100)+'% '+(CY*100)+'%';
    fox.style.transition='transform .8s cubic-bezier(.65,0,.25,1),opacity .4s ease';
    fox.style.transform='translate('+(m.e+tx)+'px,'+(m.f+ty)+'px) scale('+s+')';
    setTimeout(function(){reveal();fox.style.opacity='0';},620);
   }catch(e){reveal();fox.classList.add('out');}
   setTimeout(function(){fox.style.display='none';},1700);
  }
  function step(ts){
   if(t0===null)t0=ts;
   var k=Math.min(N-1,Math.floor((ts-t0)/1000*FPS));
   show(k);
   if(k<N-1){window.requestAnimationFrame(step);}
   else{setTimeout(land,350);}
  }
  show(0);fox.classList.add('on');
  setTimeout(function(){window.requestAnimationFrame(step);},Math.round((base+0.1)*1000));
 };
 sp.src='img/zorro-sprite.webp';
}
}catch(e){r.classList.remove('fox-wait');}

/* 6. pasos apilados: la tarjeta tapada se achica y se oscurece un poco */
try{
 var stk=document.querySelector('.steps'),pc=stk?$('.steps>div'):[];
 if(pc.length>1&&window.matchMedia('(prefers-reduced-motion: no-preference)').matches){
  stk.classList.add('pila');
  pc.forEach(function(c,i){c.style.setProperty('--k',i);});
  var pT=[],pTick=false;
  function pMeasure(){pT=pc.map(function(c){return parseFloat(window.getComputedStyle(c).top)||0;});}
  function pFrame(){
   pTick=false;
   var n=pc.length,p=[0],i,j;
   for(j=1;j<n;j++){
    var d=pc[j].getBoundingClientRect().top-pT[j];
    p[j]=clamp(1-d/Math.max(1,pc[j-1].offsetHeight),0,1);
   }
   for(i=0;i<n;i++){
    var cov=0;for(j=i+1;j<n;j++)cov+=p[j];
    pc[i].style.transform=cov>0.002?'scale('+(1-0.04*cov).toFixed(4)+')':'';
    pc[i].style.setProperty('--c',cov.toFixed(3));
   }
  }
  function pReq(){if(!pTick){pTick=true;window.requestAnimationFrame(pFrame);}}
  pMeasure();pFrame();
  window.addEventListener('scroll',pReq,{passive:true});
  window.addEventListener('resize',function(){pMeasure();pReq();});
 }
}catch(e){var sk=document.querySelector('.steps');if(sk)sk.classList.remove('pila');}
})();
