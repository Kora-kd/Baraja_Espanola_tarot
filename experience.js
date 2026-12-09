import { letterFor } from './letters.js?v=12';
import { cardAnalysis, readingAnalysis } from './analysis.js?v=12';
import { cartas } from './mockData.js?v=12';
const $=s=>document.querySelector(s);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey='nashao-journal-v1';
let entries=[];
try { const stored=JSON.parse(localStorage.getItem(storageKey)||'[]'); if(Array.isArray(stored)) entries=stored.filter(e=>e&&typeof e.id==='string'&&typeof e.date==='string'&&Array.isArray(e.cards)&&e.cards.length>0&&e.cards.every(c=>c&&cartas.some(x=>x.id===c.id))).slice(0,100); } catch {}
let soundEnabled=false;
let audio;
let reading=null;
let busy=false;
let saveDone=false;
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.body.classList.contains('motion-paused');
function tone(){
 if(!soundEnabled)return;
 try {
  audio ||= new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')void audio.resume();
  const now=audio.currentTime;
  [261.63,392,523.25].forEach((freq,i)=>{const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.025,now+.05+i*.05);gain.gain.exponentialRampToValueAtTime(.0001,now+1.4);osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+1.5);});
 }catch {soundEnabled=false;$('#soundToggle').setAttribute('aria-pressed','false');$('#soundToggle').textContent='Sonido no disponible';}
}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(entries));return true;}catch{$('#journalStatus').textContent='No pudimos guardar los cambios. Revisa el espacio o los permisos de almacenamiento del navegador.';return false;}}
function saveEntry(entry){const previous=entries;entries=[{...entry,id:crypto.randomUUID(),date:new Date().toISOString()},...entries];if(entries.length>100){entries=previous;return false;}if(!persist()){entries=previous;return false;}$('#journalStatus').replaceChildren();renderJournal();return true;}
function renderJournal(){
 $('#journalCount').textContent=`${entries.length} / 100 consultas`;
 const root=$('#journalEntries');root.replaceChildren();
 if(!entries.length){root.innerHTML='<div class="journal-empty"><span aria-hidden="true">☾</span><h3>Tu historia empieza aquí</h3><p>Revela una carta o descubre tu carta natal y guarda tu primera reflexión.</p><a class="secondary-button" href="#ritual">Comenzar un ritual →</a></div>';return;}
 entries.forEach(entry=>{
  const item=document.createElement('article');item.className='journal-entry';
  const when=new Date(entry.date); const date=Number.isNaN(when.valueOf())?'Fecha desconocida':when.toLocaleString('es-VE',{dateStyle:'medium',timeStyle:'short'});
  item.innerHTML=`<div class="journal-entry-heading"><div><span class="result-eyebrow">${escapeHTML(entry.type||'Lectura')}</span><time>${escapeHTML(date)}</time></div><button class="delete-entry" type="button" aria-label="Eliminar consulta del ${escapeHTML(date)}">Eliminar</button></div><div class="journal-card-list">${entry.cards.map(record=>{const c=cartas.find(c=>c.id===record.id);return `<div><img src="${c.imagenUrl}" alt="" loading="lazy"><span>${c.nombre}<small>${record.inverted?'Invertida':'Al derecho'}</small></span></div>`;}).join('')}</div>${entry.summary?`<p class="journal-summary">${escapeHTML(entry.summary)}</p>`:''}<form class="journal-note-form"><label>Tu reflexión<textarea rows="3" maxlength="1000">${escapeHTML(entry.note||'')}</textarea></label><button class="secondary-button" type="submit">Guardar nota</button><span role="status"></span></form>`;
  item.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const old=entry.note;entry.note=item.querySelector('textarea').value.trim();if(!persist())entry.note=old;else item.querySelector('[role=status]').textContent='Nota guardada.';});
  item.querySelector('.delete-entry').addEventListener('click',()=>{const old=entries;entries=entries.filter(x=>x.id!==entry.id);if(!persist()){entries=old;return;}renderJournal();const status=$('#journalStatus');status.replaceChildren(document.createTextNode('Consulta eliminada. '));const undo=document.createElement('button');undo.type='button';undo.textContent='Deshacer';undo.className='text-button';undo.addEventListener('click',()=>{const current=entries;entries=[...entries,entry].sort((a,b)=>new Date(b.date)-new Date(a.date));if(persist()){renderJournal();status.textContent='Consulta restaurada.';}else entries=current;});status.append(undo);});
  root.append(item);
 });
}
export function initExperience(onReveal){
 $('#soundToggle').addEventListener('click',()=>{soundEnabled=!soundEnabled;$('#soundToggle').setAttribute('aria-pressed',String(soundEnabled));$('#soundToggle').textContent=`Sonido: ${soundEnabled?'activado':'apagado'}`;tone();});
 $('#shuffleCards').addEventListener('click',async()=>{
  if(busy)return;busy=true;saveDone=false;
  const button=$('#shuffleCards');button.disabled=true;
  const mode=document.querySelector('[name=readingMode]:checked').value;
  const deck=[...cartas];for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
  reading={mode,cards:deck.slice(0,3).map(c=>({id:c.id,inverted:Math.random()<.25})),revealed:[],summary:''};
  $('#readingSummary').hidden=true;$('#saveReadingForm').hidden=true;$('#readingNote').value='';$('#saveReading').disabled=false;$('#saveReading').textContent='Guardar en mi diario';
  $('#ritualStatus').textContent='El mazo se mezcla. Respira y encuentra tu momento.';
  const root=$('#ritualCards');root.className=`ritual-cards ${mode==='one'?'choice-fan':'three-spread'}`;root.replaceChildren();
  const labels=mode==='one'?['Primera carta','Segunda carta','Tercera carta']:['Situación','Desafío','Consejo'];
  labels.forEach((label,index)=>{
   const slot=document.createElement('article');slot.className='ritual-slot';
   slot.innerHTML=`<span class="slot-label">${label}</span><button class="ritual-card face-down" type="button" aria-label="Revelar ${label.toLowerCase()}" disabled><span class="card-back"><span class="back-moon">☾</span><span class="back-sigil">✧</span><span>NASHAO</span></span></button><div class="slot-meaning"></div>`;
   root.append(slot);
   slot.querySelector('button').addEventListener('click',()=>reveal(index,slot));
  });
  try{ if(motion()) await Promise.all([...root.querySelectorAll('.ritual-card')].map((card,i)=>card.animate([{transform:`translateX(${(1-i)*65}px) rotate(${(i-1)*12}deg)`,opacity:.35},{transform:'translateX(0) rotate(0)',opacity:1}],{duration:850,delay:i*70,easing:'cubic-bezier(.2,.8,.2,1)'}).finished)); }catch{}
  tone();root.querySelectorAll('button').forEach(b=>b.disabled=false);$('#ritualStatus').textContent=mode==='one'?'Tres puertas, una elección. Toca la carta que te llame.':'Revela las tres cartas, a tu ritmo: situación, desafío y consejo.';
  busy=false;button.disabled=false;button.textContent='✧ Volver a barajar';root.querySelector('button').focus({preventScroll:true});
 });
 function reveal(index,slot){
  if(!reading||reading.revealed.includes(index)||(reading.mode==='one'&&reading.revealed.length))return;
  const record=reading.cards[index],c=cartas.find(c=>c.id===record.id);reading.revealed.push(index);
  const button=slot.querySelector('button');button.disabled=true;button.classList.remove('face-down');button.classList.add('is-revealed');button.setAttribute('aria-label',`${c.nombre}, ${record.inverted?'invertida':'al derecho'}`);
  button.innerHTML=`<img src="${c.imagenUrl}" alt="${c.nombre}" class="${record.inverted?'reversed':''}"><span class="card-sheen" aria-hidden="true"></span>`;
  if(motion())button.animate([{transform:'rotateY(90deg)',filter:'brightness(1.8)'},{transform:'rotateY(0)',filter:'brightness(1)'}],{duration:650,easing:'ease-out'});
  const meaning=record.inverted?letterFor(c).edge:letterFor(c).scene.split('\n\n')[0];
  slot.querySelector('.slot-meaning').innerHTML=`<h3>${c.nombre}</h3><span>${record.inverted?'Invertida':'Al derecho'} · ${c.fortaleza}</span><p>${meaning}</p><details class="card-detail"><summary>Profundizar en esta carta</summary>${cardAnalysis(record).paragraphs.map(p=>`<p>${escapeHTML(p)}</p>`).join('')}<h4>Reflexiona</h4><p>${c.reflexion}</p></details>`;
  onReveal(record);tone();
  if(reading.mode==='one')rootDim(index);
  const complete=reading.mode==='one'||reading.revealed.length===3;
  $('#ritualStatus').textContent=complete?'Tu lectura está abierta. Tómate un momento para escuchar lo que despierta en ti.':`${reading.revealed.length} de 3 cartas reveladas. Continúa cuando quieras.`;
  if(complete){
   const records=reading.mode==='one'?[record]:reading.cards;
   const sections=readingAnalysis(records);
   reading.summary=sections.map(section=>`${section.title}\n${section.text}`).join('\n\n');
   const summary=$('#readingSummary');summary.hidden=false;summary.innerHTML=`<p class="eyebrow">UNA LECTURA PARA HABITAR</p>${sections.map((section,index)=>`<section class="analysis-section"><h3>${escapeHTML(section.title)}</h3><p>${escapeHTML(section.text)}</p></section>`).join('')}`;
   $('#saveReadingForm').hidden=false;
  }
 }
 function rootDim(index){[...$('#ritualCards').children].forEach((slot,i)=>{if(i!==index){slot.classList.add('unchosen');slot.querySelector('button').disabled=true;}});}
 $('#saveReadingForm').addEventListener('submit',e=>{e.preventDefault();if(saveDone||!reading)return;const records=reading.mode==='one'?[reading.cards[reading.revealed[0]]]:reading.cards;if(saveEntry({type:reading.mode==='one'?'Ritual de una carta':'Situación · Desafío · Consejo',cards:records,summary:reading.summary,note:$('#readingNote').value.trim()})){saveDone=true;$('#saveReading').disabled=true;$('#saveReading').textContent='✓ Lectura guardada';$('#ritualStatus').textContent='Tu lectura y tu reflexión ya están en el diario.';}else $('#ritualStatus').textContent='No se pudo guardar. Revisa el almacenamiento o libera una de las 100 entradas del diario.';});
 initJournalTransfer();
 renderJournal();
}
export function saveBirthReading(carta,summary){return saveEntry({type:'Carta de nacimiento',cards:[{id:carta.id,inverted:false}],summary,note:''});}
export function openRitual(){document.querySelector('[name=readingMode][value=one]').checked=true;$('#ritual').scrollIntoView({behavior:motion()?'smooth':'instant'});$('#shuffleCards').focus({preventScroll:true});$('#shuffleCards').click();}

function initJournalTransfer(){
 $('#exportJournal').addEventListener('click',()=>{
  const data={format:'nashao-journal',version:1,entries};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download=`nashao-diario-${new Date().toLocaleDateString('en-CA')}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  $('#journalStatus').textContent='Copia del diario preparada para descargar.';
 });
 $('#importJournal').addEventListener('change',async e=>{
  const input=e.target,file=input.files[0];if(!file)return;
  try{
   if(file.size>2_000_000)throw new Error('El archivo supera el límite de 2 MB.');
   const data=JSON.parse(await file.text());
   const imported=validateJournal(data);
   const ids=new Set(entries.map(e=>e.id));const added=imported.filter(e=>!ids.has(e.id));
   if(entries.length+added.length>100)throw new Error('La combinación supera las 100 consultas. Exporta tu copia y libera espacio antes de importar.');
   const previous=entries;entries=[...entries,...added].sort((a,b)=>new Date(b.date)-new Date(a.date));
   if(!persist()){entries=previous;throw new Error('No fue posible guardar la importación.');}
   renderJournal();$('#journalStatus').textContent=`Importación terminada: ${added.length} ${added.length===1?'consulta añadida':'consultas añadidas'}. Las existentes se conservaron.`;
  }catch(error){$('#journalStatus').textContent=`No se importó el archivo. ${error.message}`;}finally{input.value='';}
 });
}
export function validateJournal(data){
 if(!data||data.format!=='nashao-journal'||data.version!==1||!Array.isArray(data.entries)||data.entries.length>100)throw new Error('El formato de la copia no es válido.');
 const ids=new Set();
 return data.entries.map(entry=>{
  if(!entry||typeof entry.id!=='string'||entry.id.length>100||!entry.id||ids.has(entry.id)||typeof entry.date!=='string'||!Number.isFinite(Date.parse(entry.date))||typeof entry.type!=='string'||entry.type.length>100||typeof entry.note!=='string'||entry.note.length>1000||typeof entry.summary!=='string'||entry.summary.length>30000||!Array.isArray(entry.cards)||![1,3].includes(entry.cards.length)||!entry.cards.every(c=>c&&cartas.some(x=>x.id===c.id)&&typeof c.inverted==='boolean')||new Set(entry.cards.map(c=>c.id)).size!==entry.cards.length)throw new Error('Una consulta contiene datos incompletos o inválidos.');
  ids.add(entry.id);return {id:entry.id,date:entry.date,type:entry.type,note:entry.note,summary:entry.summary,cards:entry.cards.map(c=>({id:c.id,inverted:c.inverted}))};
 });
}
