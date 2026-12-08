import { interpretaciones } from './meanings.js';
import type { CartaBaraja } from './types.js';

const palos = [
  { palo:'Espadas' as const, reino:'Aire' as const, planeta:'Mercurio', signo:'Acuario', curiosidad:'La espada corta a través de la duda y devuelve prioridad a la verdad.' },
  { palo:'Oros' as const, reino:'Tierra' as const, planeta:'Saturno', signo:'Tauro', curiosidad:'El oro expresa recursos, trabajo paciente y valor capaz de hacerse tangible.' },
  { palo:'Copas' as const, reino:'Agua' as const, planeta:'Luna', signo:'Piscis', curiosidad:'La copa conserva el sentimiento que puede contenerse, compartirse o desbordarse.' },
  { palo:'Bastos' as const, reino:'Fuego' as const, planeta:'Sol', signo:'Leo', curiosidad:'El basto recuerda el impulso vivo de crear, moverse y sostener una decisión.' }
];
const cortes: Record<number,string> = {1:'As',10:'Sota',11:'Caballo',12:'Rey'};

export const cartas: CartaBaraja[] = palos.flatMap((config,paloIndex) =>
  Array.from({length:12},(_,index): CartaBaraja => {
    const numero=index+1;
    const nombreBase=cortes[numero] ?? String(numero);
    const nombre=`${nombreBase} de ${config.palo}`;
    const [tema,general,amor,trabajo,bloqueo,consejo,pregunta]=interpretaciones[config.palo][index];
    const palabra=tema.toLowerCase();
    return {
      id:`${config.palo.toLowerCase()}-${numero}`,numero,nombre,reino:config.reino,palo:config.palo,
      imagenUrl:`./assets/cartas/${config.palo.toLowerCase()}-${numero}.svg`,
      asociacionAstrologica:{planeta:config.planeta,signo:config.signo,elemento:config.reino},
      reflexion:pregunta,fortaleza:tema,
      significadoDerecho:{
        palabrasClave:[palabra,config.reino.toLowerCase(),'movimiento consciente'],
        general,
        amor,
        trabajo
      },
      significadoInvertido:{
        palabrasClave:[`bloqueo de ${palabra}`,'duda','ajuste'],
        general:bloqueo,
        bloqueo:'La energía se dispersa o se aferra demasiado a una forma conocida de actuar.',
        consejo:'Detente, observa qué necesita equilibrio y vuelve a iniciar desde un paso concreto.'
      },
      curiosidad:numero>=10
        ?`${config.curiosidad} En la corte española, ${nombreBase} representa una voz madura del reino.`
        :config.curiosidad,
      parametrosExtra:{nivel:'arcano menor',numeroEnPalo:numero,ordenPalos:paloIndex+1}
    };
  })
);
