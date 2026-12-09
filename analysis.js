import { letterFor } from './letters.js?v=12';
import { cartas } from './mockData.js?v=12';

export function cardAnalysis(record,position='Mensaje central'){
 const c=cartas.find(c=>c.id===record.id);if(!c)throw new Error('Carta desconocida');
 const letter=letterFor(c);
 return {title:letter.title,paragraphs:record.inverted?[letter.edge,...letter.scene.split('\n\n')]:letter.scene.split('\n\n'),resource:letter.scene,tension:letter.edge,love:c.significadoDerecho.amor,work:c.significadoDerecho.trabajo,action:letter.gesture,question:letter.question};
}
export function readingAnalysis(records){
 const cards=records.map(r=>cartas.find(c=>c.id===r.id));if(![1,3].includes(cards.length)||cards.some(c=>!c))throw new Error('Lectura inválida');
 if(cards.length===1){const sections=birthAnalysis(cards[0]);return records[0].inverted?[sections[1],sections[0],sections[2],sections[3]]:sections;}
 const [a,b,c]=cards;const [ra,rb,rc]=records;
 const la=letterFor(a),lb=letterFor(b),lc=letterFor(c);
 const same=a.palo===b.palo&&b.palo===c.palo;
 const inverted=records.filter(r=>r.inverted).length;
 const crossings={
 'Copas-Espadas':'Tal vez haya una conversación pendiente entre lo que sientes y lo que puedes decir. Mira en qué momento traducirlo todo en explicaciones te aleja de la experiencia, y cuándo callarlo te deja sin compañía.',
 'Espadas-Copas':'Una respuesta puede ser impecable y dejar a alguien fuera. Estas imágenes te proponen escuchar qué ocurre cuando la claridad tiene que compartir espacio con una emoción que todavía no encuentra palabras.',
 'Oros-Copas':'A veces llamamos cuidado a resolver cosas por alguien. A veces esperamos que nos quieran de una forma que nadie ha escuchado. Mira qué diferencia hay aquí entre lo que se ofrece y lo que realmente se necesita.',
 'Copas-Oros':'Un sentimiento puede pedir algo tan cotidiano como tiempo, una tarea compartida o un lugar donde descansar. Busca qué forma concreta necesitaría ese cuidado para dejar de ser una intención hermosa.',
 'Bastos-Copas':'El deseo quiere moverse; el vínculo tiene otro ritmo. Puede que la pregunta no sea cuánto quieres algo, sino si dejas espacio para que otra persona llegue por su propio camino.',
 'Copas-Bastos':'Hay afectos que abrigan y, sin querer, también retienen. Mira si cuidar este encuentro permite que algo cambie o si necesita que todo permanezca igual para sentirse seguro.',
 'Espadas-Oros':'Lo que piensas tiene que encontrarse ahora con el tiempo, los recursos y el cansancio de un día real. Busca qué parte de tu idea seguiría teniendo sentido si tuviera que sostenerse sin entusiasmo.',
 'Oros-Espadas':'Algunos acuerdos funcionan durante tanto tiempo que nadie vuelve a decirlos en voz alta. Esta combinación permite preguntar quién los eligió y si todavía representan a quienes los sostienen.',
 'Bastos-Espadas':'La prisa puede ofrecer una salida antes de que hayas nombrado la pregunta. Quédate un instante entre la intención y el movimiento: puede haber algo importante que todavía no alcanzó a hablar.',
 'Espadas-Bastos':'Comprender puede convertirse en una forma elegante de aplazar. Mira qué parte de esta historia solo podrás conocer después de hacer un intento, por pequeño que sea.',
 'Oros-Bastos':'Una vida bien organizada también puede echar de menos una ventana abierta. Considera qué cambio cabe dentro de tu estabilidad y qué comodidad te está costando más de lo que parecía.',
 'Bastos-Oros':'Después de la chispa queda la pregunta de quién volverá a cuidar el fuego. Mira qué continuidad estás dispuesto a ofrecer a aquello que hoy te entusiasma.'
 };
 const bridge=crossings[`${a.palo}-${c.palo}`]||`La primera y la última imagen regresan al mismo palo. Entre ellas aparece «${b.nombre}»: quizá la diferencia no esté en buscar una vida completamente distinta, sino en dejar de responder del mismo modo al lugar que ya conoces.`;
 return [
 {title:'Antes de buscar una respuesta',text:same?`Las tres cartas comparten ${a.palo}. Míralas como tres momentos de una misma conversación. ¿Cuál te resulta cercana y cuál quisieras apartar? A veces esa diferencia dice más que una interpretación inmediata.`:`Hay algo entre «${la.title.toLowerCase()}» y «${lc.title.toLowerCase()}» que todavía no tiene una sola explicación. Puedes leer estas cartas como escenas de una historia y descubrir en cuál te reconoces.`},
 {title:`Donde empieza la historia · ${a.nombre}`,text:ra.inverted?`${la.edge}\n\n${la.scene}`:la.scene},
 {title:`Lo que se interpone · ${b.nombre}`,text:`${lb.edge}\n\n${rb.inverted?'La inversión deja esta pregunta hacia dentro: quizá importa menos lo que otra persona decida que el lugar desde el que tú sigues esperando.':'Esta es la imagen que la lectura pone en medio. No hace falta convertirla en un enemigo: observa qué intentas proteger cuando aparece.'}\n\n${lb.question}`},
 {title:`Una puerta posible · ${c.nombre}`,text:`${rc.inverted?lc.edge:lc.scene.split('\n\n').at(-1)}\n\n${lc.gesture}`},
 {title:'Lo que ocurre entre las imágenes',text:bridge},
 {title:'Si quieres escribir algo',text:`Puedes empezar por una sola frase, sin intentar ordenar toda la historia: «Lo que me cuesta admitir de este momento es…». Después vuelve a mirar la primera carta. ¿La lees igual?`},
 {title:'Una pregunta para llevar contigo',text:`${lc.question}${inverted?`\n\n${inverted} de las tres cartas ${inverted===1?'aparece invertida':'aparecen invertidas'}. Puedes detenerte en lo que cambia al mirarlas desde esa posición.`:''}`}
 ];
}

export function birthAnalysis(card){
 const letter=letterFor(card);
 return [
 {title:letter.title,text:letter.scene,kind:'scene'},
 {title:'Lo que también puede estar ahí',text:letter.edge,kind:'edge'},
 {title:'Un gesto para después',text:letter.gesture,kind:'gesture'},
 {title:'Quédate un momento con esto',text:letter.question,kind:'question'}
 ];
}
