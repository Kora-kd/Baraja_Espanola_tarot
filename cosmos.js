// Cielo decorativo generado localmente, sin recursos ni peticiones externas.
export function initCosmos(){
 const canvas=document.createElement('canvas');canvas.className='constellation-sky';canvas.setAttribute('aria-hidden','true');document.querySelector('.cosmos').append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 let width=0,height=0,stars=[],frame=0,elapsed=0,last=0;
 const patterns=[[[.08,.17],[.14,.11],[.21,.17],[.18,.26],[.11,.30]],[[.66,.12],[.73,.18],[.79,.13],[.85,.24],[.77,.31]],[[.36,.53],[.42,.45],[.48,.52],[.46,.63],[.53,.69]],[[.08,.76],[.17,.70],[.22,.79],[.18,.88]],[[.70,.65],[.77,.57],[.85,.63],[.90,.75],[.81,.81]]];
 function resize(){width=innerWidth;height=innerHeight;const ratio=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);stars=Array.from({length:width<600?55:110},()=>({x:Math.random()*width,y:Math.random()*height,r:.4+Math.random()*1.05,phase:Math.random()*Math.PI*2,speed:.3+Math.random()*.7}));paint(elapsed);}
 function paint(t){ctx.clearRect(0,0,width,height);stars.forEach(s=>{const alpha=.22+(Math.sin(t*.55*s.speed+s.phase)+1)*.24;ctx.beginPath();ctx.fillStyle=`rgba(230,224,255,${alpha})`;ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();});
 patterns.forEach((points,i)=>{const phase=t*.13+i*1.7;const alpha=preference.matches?.11:.04+(Math.sin(phase)+1)*.065;const dy=preference.matches?0:Math.sin(t*.09+i)*9;ctx.lineWidth=.7;ctx.strokeStyle=`rgba(210,185,239,${alpha})`;ctx.beginPath();points.forEach(([x,y],j)=>{if(j===0)ctx.moveTo(x*width,y*height+dy);else ctx.lineTo(x*width,y*height+dy);});ctx.stroke();points.forEach(([x,y],j)=>{const px=x*width,py=y*height+dy;const glow=ctx.createRadialGradient(px,py,0,px,py,9);glow.addColorStop(0,`rgba(239,206,136,${alpha*2.2})`);glow.addColorStop(1,'rgba(239,206,136,0)');ctx.fillStyle=glow;ctx.fillRect(px-9,py-9,18,18);ctx.fillStyle=`rgba(245,225,189,${alpha*3})`;ctx.beginPath();ctx.arc(px,py,j%2?1.2:1.6,0,Math.PI*2);ctx.fill();});});
 }
 function tick(now){if(!last)last=now;if(now-last>=40){elapsed+=(now-last)/1000;last=now;paint(elapsed);}frame=requestAnimationFrame(tick);}
 function sync(){cancelAnimationFrame(frame);last=0;if(!document.hidden&&!preference.matches&&!document.body.classList.contains('motion-paused'))frame=requestAnimationFrame(tick);else paint(elapsed);}
 addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);preference.addEventListener('change',sync);document.addEventListener('nashao-motion',sync);resize();sync();
}
