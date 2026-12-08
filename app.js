import { initEnvironment } from './environment.js';
import { cardAnalysis } from './analysis.js';
import { initCosmos } from './cosmos.js';
import { initExperience, openRitual, saveBirthReading } from './experience.js';
import { cartas } from './mockData.js';
import { calcularArcanoNacimiento } from './arcanoCalculator.js';

const $ = selector => document.querySelector(selector);
const estado = {
  palo:'Espadas', cartaActualId:'espadas-1', orientacion:'derecho',
  consultadas:new Set()
};
try { estado.consultadas=new Set(JSON.parse(localStorage.getItem('nashao-progress')||'[]').filter(id=>cartas.some(c=>c.id===id))); } catch {}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
function animateReveal(element){ if(reduceMotion.matches||document.body.classList.contains('motion-paused'))return; element.getAnimations().forEach(a=>a.cancel()); element.animate([{opacity:.2,filter:'blur(5px)',translate:'0 12px'},{opacity:1,filter:'blur(0)',translate:'0 0'}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'}); }
const romanos={1:'I',2:'II',3:'III',4:'IV',5:'V',6:'VI',7:'VII',8:'VIII',9:'IX',10:'X',11:'XI',12:'XII'};
const actual=()=>cartas.find(c=>c.id===estado.cartaActualId)||cartas[0];
const delReino=palo=>cartas.filter(c=>c.palo===palo);
const curiosidadesRapidas=[
  ['Oros',1,'Representa la semilla material; en la cartomancia tradicional es la carta de mayor fortuna y concreción.'],
  ['Oros',2,'Habla del equilibrio entre dos recursos o decisiones económicas que requieren flexibilidad.'],
  ['Oros',3,'Simboliza el trabajo en equipo y el reconocimiento inicial de un talento práctico.'],
  ['Oros',4,'Advierte sobre el apego excesivo a la seguridad o el miedo a soltar lo ya acumulado.'],
  ['Oros',5,'Señala pruebas materiales pasajeras que invitan a buscar apoyo y reorganizar prioridades.'],
  ['Oros',6,'Representa la reciprocidad justa: el equilibrio sano entre dar y recibir ayuda.'],
  ['Oros',7,'Invita a la paciencia; la cosecha está madurando aunque aún no muestre todo su fruto.'],
  ['Oros',8,'Es la carta del oficio perfeccionado mediante la constancia y la dedicación diaria.'],
  ['Oros',9,'Simboliza la independencia lograda con esfuerzo propio y el disfrute sereno de los logros.'],
  ['Oros',10,'Anuncia noticias favorables sobre estudios, dinero o el inicio de un proyecto tangible.'],
  ['Oros',11,'Representa el avance metódico, confiable y sin prisa hacia una meta concreta.'],
  ['Oros',12,'Encarna la madurez financiera, la estabilidad y el liderazgo pragmático.'],
  ['Copas',1,'Simboliza el desbordamiento emocional, el inicio de un afecto sincero o una gran intuición.'],
  ['Copas',2,'Representa el encuentro armónico, la alianza afectiva y el entendimiento mutuo.'],
  ['Copas',3,'Es la carta de la celebración compartida, la amistad genuina y la alegría comunitaria.'],
  ['Copas',4,'Invita a mirar lo que ya tienes frente a ti antes de caer en la apatía o el descontento.'],
  ['Copas',5,'Recuerda que, tras una pérdida, aún quedan copas en pie esperando ser valoradas.'],
  ['Copas',6,'Conecta con la memoria afectiva, la nostalgia y los aprendizajes de la infancia o el pasado.'],
  ['Copas',7,'Advierte sobre las ilusiones dispersas y pide elegir con el corazón despierto.'],
  ['Copas',8,'Señala el valor de alejarse de lo que ya no nutre para buscar un sentido más profundo.'],
  ['Copas',9,'Conocida como la carta de los deseos cumplidos y la satisfacción emocional plena.'],
  ['Copas',10,'Trae mensajes afectivos, gestos de ternura o el despertar de la sensibilidad creativa.'],
  ['Copas',11,'Representa a quien se mueve guiado por el romance, el idealismo y la empatía.'],
  ['Copas',12,'Encarna la templanza emocional: sentir profundamente sin perder el timón interior.'],
  ['Espadas',1,'La espada corta a través de la duda y devuelve prioridad a la verdad y la claridad mental.'],
  ['Espadas',2,'Refleja una tregua o encrucijada donde hace falta quitarse la venda para decidir.'],
  ['Espadas',3,'Señala una verdad que duele al principio, pero libera el corazón de engaños.'],
  ['Espadas',4,'Pide pausa, descanso mental y silencio antes de volver a la acción.'],
  ['Espadas',5,'Advierte sobre discusiones donde ganar por orgullo significa perder la paz.'],
  ['Espadas',6,'Simboliza la transición hacia aguas más tranquilas tras superar una etapa turbulenta.'],
  ['Espadas',7,'Invita a actuar con estrategia y cautela, revisando intenciones propias y ajenas.'],
  ['Espadas',8,'Muestra bloqueos que nacen más de los pensamientos limitantes que de la realidad externa.'],
  ['Espadas',9,'Representa la preocupación nocturna y recuerda que la mente suele agrandar los temores.'],
  ['Espadas',10,'Anuncia vigilancia, noticias rápidas y una mente alerta que observa cada detalle.'],
  ['Espadas',11,'Encarna la determinación veloz y directa; pide cuidar que la prisa no se vuelva brusquedad.'],
  ['Espadas',12,'Representa la objetividad, el criterio justo y la autoridad basada en la lucidez.'],
  ['Bastos',1,'Es la chispa inicial de la voluntad, el entusiasmo puro y el impulso creador.'],
  ['Bastos',2,'Simboliza la planificación de nuevos horizontes desde una posición de confianza.'],
  ['Bastos',3,'Indica expansión y apertura: los primeros pasos ya empiezan a proyectarse lejos.'],
  ['Bastos',4,'Celebra la estabilidad alcanzada, el hogar y los cimientos firmes de un proyecto.'],
  ['Bastos',5,'Refleja competencia o roce de energías que sirven para templar el carácter.'],
  ['Bastos',6,'Representa el triunfo público, el avance reconocido y la confianza renovada.'],
  ['Bastos',7,'Invita a sostener tus convicciones con firmeza frente a las presiones externas.'],
  ['Bastos',8,'Anuncia movimiento acelerado, mensajes que llegan pronto y sucesos que se destraban.'],
  ['Bastos',9,'Habla de resiliencia: mantener la guardia en alto incluso en el tramo final del esfuerzo.'],
  ['Bastos',10,'Trae noticias entusiasmantes, ganas de explorar y una energía fresca y audaz.'],
  ['Bastos',11,'Encarna la pasión en movimiento, la aventura y el coraje sin miedo al riesgo.'],
  ['Bastos',12,'Representa el liderazgo carismático, la visión estratégica y la fuerza emprendedora.']
];
let indiceCuriosidad=-1;


function mostrarCuriosidad(indice){
  const [palo,numero,texto]=curiosidadesRapidas[indice];
  const carta=cartas.find(item=>item.palo===palo&&item.numero===numero);
  $('#learningCuriosityTitle').textContent=`+ CURIOSIDAD ${indice+1}/48 · ${carta.nombre.toUpperCase()}`;
  $('#learningCuriosity').textContent=texto;
}

function sincronizarCuriosidad(carta){
  indiceCuriosidad=curiosidadesRapidas.findIndex(([palo,numero])=>palo===carta.palo&&numero===carta.numero);
  mostrarCuriosidad(indiceCuriosidad);
}

function toast(mensaje){
  const el=$('#toast'); el.textContent=mensaje; el.classList.add('show');
  setTimeout(()=>el.classList.remove('show'),2800);
}
function renderCard(){
  const c=actual(); estado.consultadas.add(c.id);
  try { localStorage.setItem('nashao-progress',JSON.stringify([...estado.consultadas])); } catch {}
  const invertida=estado.orientacion==='invertido';
  const significado=invertida?c.significadoInvertido:c.significadoDerecho;
  $('#cardNumber').textContent=romanos[c.numero]; $('#cardLabel').textContent=c.nombre.toUpperCase();
  $('#cardPlaceholderNumber').textContent=romanos[c.numero];
  $('#cardPlaceholderName').textContent=c.nombre.toUpperCase();
  const image=$('#realCardImage');
  image.style.backgroundImage='none';
  image.classList.remove('has-image');
  const probe=new Image();
  probe.onload=()=>{if(actual().id===c.id){image.style.backgroundImage=`url("${c.imagenUrl}")`;image.classList.add('has-image')}};
  probe.onerror=()=>{};
  probe.src=c.imagenUrl;
  $('#cardKicker').textContent=`${c.palo.toUpperCase()} · ${romanos[c.numero]}`; $('#cardTitle').textContent=c.nombre;
  $('#astrologyRow').innerHTML=`<span>${c.asociacionAstrologica.planeta}</span><span>${c.asociacionAstrologica.elemento}</span>`;
  $('#keywordList').innerHTML=significado.palabrasClave.map(k=>`<span>${k}</span>`).join('');
  $('#meaningText').textContent=significado.general;
  if(invertida){
    $('#contextLabelOne').textContent='Bloqueo'; $('#contextTextOne').textContent=c.significadoInvertido.bloqueo;
    $('#contextLabelTwo').textContent='Consejo'; $('#contextTextTwo').textContent=c.significadoInvertido.consejo;
  }else{
    $('#contextLabelOne').textContent='Amor'; $('#contextTextOne').textContent=c.significadoDerecho.amor;
    $('#contextLabelTwo').textContent='Trabajo'; $('#contextTextTwo').textContent=c.significadoDerecho.trabajo;
  }
  $('#tarotCard').classList.toggle('inverted',invertida);
  $('#derechoBtn').classList.toggle('active',!invertida); $('#invertidoBtn').classList.toggle('active',invertida);
  const items=delReino(c.palo);
  const position=items.findIndex(x=>x.id===c.id)+1;
  $('#deckPosition').textContent=`${position} / ${items.length}`;
  sincronizarCuriosidad(c);
  $('#orientationStatus').textContent=`${c.nombre} · ${invertida?'Invertida':'Al derecho'}`;
  $('#derechoBtn').setAttribute('aria-pressed',String(!invertida));
  $('#invertidoBtn').setAttribute('aria-pressed',String(invertida));
  $('#cardSelect').value=c.id;
  animateReveal($('#realCardImage')); animateReveal($('.meaning-panel'));
  const detail=cardAnalysis({id:c.id,inverted:invertida});
  $('#extendedMeaning').innerHTML=`<summary>Lectura detallada y práctica personal</summary>${detail.paragraphs.map(p=>`<p>${p}</p>`).join('')}<h4>Un paso concreto</h4><p>${detail.action}</p><blockquote>${detail.question}</blockquote>`;
  renderProgress();
}

function actualizarTabs(){
  document.querySelectorAll('.realm-tab').forEach(b=>{
    const activo=b.dataset.reino===estado.palo; b.classList.toggle('active',activo); b.setAttribute('aria-selected',String(activo));b.tabIndex=activo?0:-1;if(activo)$('#realmPanel').setAttribute('aria-labelledby',b.id);
  });
}
function seleccionar(id){
  if(!id)return;
  estado.cartaActualId=id;
  estado.palo=actual().palo; actualizarTabs(); renderCard(); toast(`${actual().nombre} revelada`);
}
function navegar(delta){
  const items=delReino(estado.palo);
  const i=items.findIndex(c=>c.id===estado.cartaActualId);
  const c=items[(i+delta+items.length)%items.length];
  estado.palo=c.palo; seleccionar(c.id);
}

function renderProgress(){
  $('#deckProgress').value=estado.consultadas.size;
  $('#deckProgressText').textContent=`Tu recorrido · ${estado.consultadas.size} de 48 cartas`;
  $('#progressText').textContent=`${estado.consultadas.size} de ${cartas.length} cartas consultadas`;
}

$('#cardSelect').innerHTML=cartas.map(c=>`<option value="${c.id}">${c.nombre}</option>`).join('');
$('#cardSelect').addEventListener('change',e=>seleccionar(e.target.value));
$('#drawCard').addEventListener('click',openRitual);
document.querySelectorAll('.realm-tab').forEach(b=>{
  b.addEventListener('click',()=>{
    estado.palo=b.dataset.reino; seleccionar(delReino(estado.palo)[0].id); actualizarTabs();
  });
});
$('#derechoBtn').addEventListener('click',()=>{estado.orientacion='derecho';renderCard()});
$('#invertidoBtn').addEventListener('click',()=>{estado.orientacion='invertido';renderCard()});
$('#prevCard').addEventListener('click',()=>navegar(-1));
$('#nextCard').addEventListener('click',()=>navegar(1));
$('#nextCuriosity').addEventListener('click',()=>{
  indiceCuriosidad=(indiceCuriosidad+1)%curiosidadesRapidas.length;
  mostrarCuriosidad(indiceCuriosidad); animateReveal($('.quick-curiosity'));
});

const nachoDialog=$('#nachoDialog');
$('#openNacho').addEventListener('click',()=>nachoDialog.showModal());
$('#closeNacho').addEventListener('click',()=>nachoDialog.close());
nachoDialog.addEventListener('click',e=>{if(e.target===nachoDialog)nachoDialog.close()});
nachoDialog.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();nachoDialog.close()}
});

$('#calculatorForm').addEventListener('submit',e=>{
  e.preventDefault();
  const r=calcularArcanoNacimiento($('#birthDate').value);
  if(!r){toast('Introduce una fecha válida');return}
  const el=$('#calculatorResult');
  const carta=cartas.find(c=>c.palo===r.palo&&c.numero===r.numero);
  const digits=$('#birthDate').value.replaceAll('-','').split('').map(Number);
  let value=digits.reduce((sum,n)=>sum+n,0);
  const steps=[`${digits.join(' + ')} = ${value}`];
  while(value>12){const parts=String(value).split('').map(Number);value=parts.reduce((sum,n)=>sum+n,0);steps.push(`${parts.join(' + ')} = ${value}`);}
  const synthesis=`${carta.nombre} · ${r.signo} · ${r.elemento}.\n\n${cardAnalysis({id:carta.id,inverted:false}).paragraphs.join('\n\n')}\n\nFortaleza: ${carta.fortaleza}.\nDesafío: ${carta.significadoInvertido.bloqueo}\n\nEn tus vínculos: ${carta.significadoDerecho.amor}\nEn proyectos: ${carta.significadoDerecho.trabajo}\n\nPráctica: ${carta.significadoInvertido.consejo}\n\n${carta.reflexion}`;
  el.innerHTML=`<img class="birth-card" src="${carta.imagenUrl}" alt="${carta.nombre}"><div class="arcana-result-copy"><span class="result-eyebrow">TU CARTA DE NACIMIENTO · ${r.numero}</span><h3>${carta.nombre}</h3><p>${r.signo} · ${r.elemento}</p><p>${carta.significadoDerecho.general}</p><div class="birth-insights"><div><h4>Tu fortaleza simbólica</h4><p>${carta.fortaleza}. ${carta.significadoDerecho.trabajo}</p></div><div><h4>Un desafío para observar</h4><p>${carta.significadoInvertido.bloqueo}</p></div></div><div class="birth-depth"><h4>Cómo integrar esta carta</h4><p>${cardAnalysis({id:carta.id,inverted:false}).paragraphs[1]}</p><h4>Una práctica personal</h4><p>${carta.significadoInvertido.consejo} Anota lo que observas durante una semana y distingue los hechos de las expectativas.</p></div><blockquote>${carta.reflexion}</blockquote><details class="birth-method"><summary>Cómo llegamos a tu carta</summary><ol><li>Sumamos los dígitos de tu fecha: ${steps.join(' → ')}.</li><li>El número ${r.numero} elige la carta dentro del palo.</li><li>${r.signo} se asocia a ${r.elemento}, y este elemento al palo de ${r.palo}.</li></ol><p>Es el método simbólico de NASHAO para la baraja española; no una equivalencia con los arcanos mayores del tarot.</p></details><div class="birth-actions"><button class="secondary-button" id="exploreBirth" type="button">Explorar esta carta →</button><button class="secondary-button" id="saveBirth" type="button">Guardar carta natal</button></div><p id="birthSaveStatus" role="status"></p></div>`;
  $('#saveBirth').addEventListener('click',()=>{if(saveBirthReading(carta,synthesis)){$('#saveBirth').disabled=true;$('#saveBirth').textContent='✓ Guardada en tu diario';$('#birthSaveStatus').textContent='Puedes añadir tu reflexión en el diario.';}else $('#birthSaveStatus').textContent='No se pudo guardar. Comprueba el almacenamiento o el límite de 100 consultas.';});
  el.classList.add('visible');
  animateReveal(el);
  $('#exploreBirth').addEventListener('click',()=>{estado.orientacion='derecho';seleccionar(carta.id);$('#mazo').scrollIntoView({behavior:reduceMotion.matches?'instant':'smooth'});});
  el.scrollIntoView({behavior:reduceMotion.matches?'instant':'smooth',block:'nearest'});

});

$('#birthDate').max=new Date().toLocaleDateString('en-CA');
$('#menuToggle').addEventListener('click',()=>{
 const open=$('#menuToggle').getAttribute('aria-expanded')!=='true';
 $('#menuToggle').setAttribute('aria-expanded',String(open));
 $('#menuToggle').setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
 $('#mainNav').classList.toggle('open',open);
});
$('#mainNav').addEventListener('click',()=>{ $('#mainNav').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false');$('#menuToggle').setAttribute('aria-label','Abrir menú'); });
const sectionObserver=new IntersectionObserver(entries=>{
 const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
 if(!visible)return;
 document.querySelectorAll('#mainNav a').forEach(a=>{const active=a.hash===`#${visible.target.id}`;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
},{rootMargin:'-15% 0px -50% 0px',threshold:0});
document.querySelectorAll('main > section[id]').forEach(s=>sectionObserver.observe(s));
document.querySelectorAll('.realm-tab').forEach((button,index)=>button.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const tabs=[...document.querySelectorAll('.realm-tab')];const next=tabs[(index+(e.key==='ArrowRight'?1:3))%4];next.focus();next.click();}));
renderCard();

initExperience(record=>{
 estado.consultadas.add(record.id);
 try{localStorage.setItem('nashao-progress',JSON.stringify([...estado.consultadas]));}catch{}
 renderProgress();
});

initEnvironment();
initCosmos();

document.addEventListener('keydown',event=>{if(event.key==='Escape'&&$('#mainNav').classList.contains('open')){$('#mainNav').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false');$('#menuToggle').setAttribute('aria-label','Abrir menú');$('#menuToggle').focus();}});
