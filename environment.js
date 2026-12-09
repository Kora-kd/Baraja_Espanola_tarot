export function initEnvironment(){
 const pause=document.querySelector('#pauseMotion'),range=document.querySelector('#skyIntensity'),output=document.querySelector('#skyIntensityValue');
 let settings={paused:false,intensity:65};
 try{const stored=JSON.parse(localStorage.getItem('nashao-ambience'));if(stored&&typeof stored.paused==='boolean'&&Number.isFinite(stored.intensity))settings={paused:stored.paused,intensity:Math.min(100,Math.max(0,stored.intensity))};}catch{}
 function apply(){document.body.classList.toggle('motion-paused',settings.paused);document.documentElement.style.setProperty('--sky-opacity',settings.intensity/100);pause.setAttribute('aria-pressed',String(settings.paused));pause.textContent=settings.paused?'Reanudar movimiento':'Pausar movimiento';range.value=settings.intensity;output.textContent=`${settings.intensity} %`;document.dispatchEvent(new CustomEvent('nashao-motion',{detail:settings.paused}));try{localStorage.setItem('nashao-ambience',JSON.stringify(settings));}catch{}}
 pause.addEventListener('click',()=>{settings.paused=!settings.paused;apply();});range.addEventListener('input',()=>{settings.intensity=Number(range.value);apply();});apply();
 const install=document.querySelector('#installApp'),status=document.querySelector('#offlineStatus');
 let prompt;
 addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;install.hidden=false;});
 install.addEventListener('click',async()=>{if(!prompt)return;await prompt.prompt();const result=await prompt.userChoice;if(result.outcome==='accepted')install.hidden=true;prompt=null;});
 addEventListener('appinstalled',()=>{install.hidden=true;status.textContent='NASHAO está instalada en este dispositivo.';});
 if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js?v=12').then(async registration=>{
   const worker=registration.installing||registration.waiting||registration.active;
   const ready=()=>{status.textContent=navigator.onLine?'Contenido disponible sin conexión en este navegador.':'Estás sin conexión. Tu mazo y tu diario siguen disponibles.';};
   if(worker?.state==='activated')ready();else worker?.addEventListener('statechange',()=>{if(worker.state==='activated')ready();if(worker.state==='redundant')status.textContent='No se completó la descarga sin conexión. Recarga con conexión para intentarlo de nuevo.';});
  }).catch(()=>{status.textContent='El acceso sin conexión no está disponible. Abre NASHAO mediante HTTPS o localhost.';});
 }else status.textContent='Este navegador no admite el acceso sin conexión.';
 addEventListener('offline',()=>{status.textContent='Estás sin conexión. Usa el contenido descargado y tu diario local.';});
}
