document.documentElement.classList.add('js-nav');
const menu=document.querySelector('.menu'),nav=document.querySelector('.nav');
menu?.addEventListener('click',()=>{const open=nav?.classList.toggle('open');menu.setAttribute('aria-expanded',String(!!open));menu.textContent=open?'閉じる':'メニュー'});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');if(menu)menu.textContent='メニュー';menu?.focus()}});
// Reading progress: visual only, no input interception.
const readingProgress=document.createElement('div');
readingProgress.className='mg-reading-progress';
readingProgress.setAttribute('aria-hidden','true');
document.body.append(readingProgress);
let progressFrame=0;
function updateReadingProgress(){
  progressFrame=0;
  const root=document.scrollingElement||document.documentElement;
  const range=root.scrollHeight-root.clientHeight;
  const ratio=range>0?Math.min(1,Math.max(0,root.scrollTop/range)):0;
  readingProgress.style.transform='scaleX('+ratio+')';
}
function queueReadingProgress(){if(!progressFrame)progressFrame=requestAnimationFrame(updateReadingProgress)}
window.addEventListener('scroll',queueReadingProgress,{passive:true});
window.addEventListener('resize',queueReadingProgress,{passive:true});
window.addEventListener('pageshow',queueReadingProgress);
window.addEventListener('load',queueReadingProgress,{once:true});
if('ResizeObserver' in window){const ro=new ResizeObserver(queueReadingProgress);ro.observe(document.body)}
queueReadingProgress();

// Reveal only once; never hide content when reduced motion is requested.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const reveals=[...document.querySelectorAll('.reveal, main .archive > a, main .terms > .term')].filter(el=>!el.parentElement.closest('.reveal'));
if('IntersectionObserver' in window&&reveals.length&&!reducedMotion.matches){
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('on');io.unobserve(entry.target)}}),{threshold:0});
  reveals.forEach(el=>{el.classList.add('reveal');io.observe(el)});
  document.documentElement.classList.add('motion-ready');
  const disableMotion=()=>{if(reducedMotion.matches){document.documentElement.classList.remove('motion-ready');io.disconnect();reveals.forEach(el=>el.classList.add('on'))}};
  if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',disableMotion);
}
const opening=document.querySelector('.opening');
if(opening&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('mikkyou-opened')){opening.classList.add('active');const leave=()=>{opening.classList.add('hide');document.documentElement.classList.remove('opening-lock');sessionStorage.setItem('mikkyou-opened','1')};document.documentElement.classList.add('opening-lock');setTimeout(leave,2300);opening.querySelector('button')?.addEventListener('click',leave)}else{opening?.remove()}
