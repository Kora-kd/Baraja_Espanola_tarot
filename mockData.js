import { interpretaciones } from './meanings.js?v=12';
const palos = [
  { palo:'Espadas', reino:'Aire', elemento:'Aire', planeta:'Mercurio', signo:'Acuario', curiosidad:'La espada corta a través de la duda y devuelve prioridad a la verdad.' },
  { palo:'Oros', reino:'Tierra', elemento:'Tierra', planeta:'Saturno', signo:'Tauro', curiosidad:'El oro expresa recursos, trabajo paciente y valor capaz de hacerse tangible.' },
  { palo:'Copas', reino:'Agua', elemento:'Agua', planeta:'Luna', signo:'Piscis', curiosidad:'La copa conserva el símbolo del sentimiento que puede contenerse, compartirse o desbordarse.' },
  { palo:'Bastos', reino:'Fuego', elemento:'Fuego', planeta:'Sol', signo:'Leo', curiosidad:'El basto recuerda el impulso vivo de crear, moverse y sostener una decisión.' }
];

const cortes = {1:'As',10:'Sota',11:'Caballo',12:'Rey'};

export const cartas = palos.flatMap((config, paloIndex) =>
  Array.from({length:12}, (_, index) => {
    const numero=index+1;
    const nombreNumero=cortes[numero]||numero;
    const [tema,general,amor,trabajo,bloqueo,consejo,pregunta]=interpretaciones[config.palo][index];
    const palabra=tema.toLowerCase();
    const nombre=`${nombreNumero} de ${config.palo}`;
    return {
      id:`${config.palo.toLowerCase()}-${numero}`,
      numero,nombre,reino:config.reino,palo:config.palo,
      imagenUrl:`./assets/cartas/${config.palo.toLowerCase()}-${numero}.svg`,
      asociacionAstrologica:{planeta:config.planeta,signo:config.signo,elemento:config.elemento},
      reflexion:pregunta, fortaleza:tema,
      significadoDerecho:{
        palabrasClave:[palabra,config.elemento.toLowerCase(),'movimiento consciente'],
        general,
        amor,
        trabajo
      },
      significadoInvertido:{
        palabrasClave:[`bloqueo de ${palabra}`,'duda','ajuste'],
        general:bloqueo,
        bloqueo,
        consejo
      },
      curiosidad:numero===10||numero===11||numero===12
        ?`${config.cu?config.cu:config.curiosidad} En la corte española, ${cortes[numero]} representa una voz madura del reino.`
        :config.curiosidad,
      parametrosExtra:{nivel:'arcano menor',numeroEnPalo:numero,ordenPalos:paloIndex+1}
    };
  })
);

export const comentariosIniciales = [];
