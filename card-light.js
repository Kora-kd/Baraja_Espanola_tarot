// A decorative light layer; pointer tracking is shared by present and future cards.
export function initCardLight(){
 const selector='.tarot-card, .ritual-card, .birth-card-shell';
 const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active=null;
 function clear(){if(active)active.classList.remove('light-active');active=null;}
 document.addEventListener('pointerover',event=>{
  if(event.pointerType==='touch'||!finePointer.matches)return;
  const card=event.target.closest?.(selector);
  if(!card||card===active)return;
  clear();active=card;
  if(!card.querySelector(':scope > .card-sheen')){const sheen=document.createElement('span');sheen.className='card-sheen';sheen.setAttribute('aria-hidden','true');card.append(sheen);}
  card.style.setProperty('--light-x','50%');card.style.setProperty('--light-y','35%');card.classList.add('light-active');
 });
 document.addEventListener('pointermove',event=>{
  if(!active||reduced.matches||document.body.classList.contains('motion-paused'))return;
  const rect=active.getBoundingClientRect();
  let x=Math.max(0,Math.min(100,(event.clientX-rect.left)/rect.width*100));
  let y=Math.max(0,Math.min(100,(event.clientY-rect.top)/rect.height*100));
  if(active.classList.contains('inverted')){x=100-x;y=100-y;}
  active.style.setProperty('--light-x',`${x.toFixed(1)}%`);active.style.setProperty('--light-y',`${y.toFixed(1)}%`);
 });
 document.addEventListener('pointerout',event=>{if(active&&!active.contains(event.relatedTarget))clear();});
 addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
}
