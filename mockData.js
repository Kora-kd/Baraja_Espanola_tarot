const palos = [
  { palo:'Espadas', reino:'Aire', elemento:'Aire', planeta:'Mercurio', signo:'Acuario', curiosidad:'La espada corta a través de la duda y devuelve prioridad a la verdad.' },
  { palo:'Oros', reino:'Tierra', elemento:'Tierra', planeta:'Saturno', signo:'Tauro', curiosidad:'El oro expresa recursos, trabajo paciente y valor capaz de hacerse tangible.' },
  { palo:'Copas', reino:'Agua', elemento:'Agua', planeta:'Luna', signo:'Piscis', curiosidad:'La copa conserva el símbolo del sentimiento que puede contenerse, compartirse o desbordarse.' },
  { palo:'Bastos', reino:'Fuego', elemento:'Fuego', planeta:'Sol', signo:'Leo', curiosidad:'El basto recuerda el impulso vivo de crear, moverse y sostener una decisión.' }
];

const cortes = {1:'As',10:'Sota',11:'Caballo',12:'Rey'};
const acciones = {
  Espadas:['claridad','criterio','discernimiento','honestidad','desprendimiento','estrategia','verdad','coraje','concentración','comunicación','independencia','autoridad'],
  Oros:['potencial','fundación','paciencia','valor','responsabilidad','constancia','recompensa','evaluación','herencia','prudencia','trabajo','dirección'],
  Copas:['apertura','sensibilidad','vínculo','compasión','recuerdo','sanación','intuición','alegría','generosidad','escucha','inspiración','sabiduría'],
  Bastos:['impulso','energía','iniciativa','crecimiento','confianza','progreso','pasión','rapidez','visión','acción','aventura','liderazgo']
};

export const cartas = palos.flatMap((config, paloIndex) =>
  Array.from({length:12}, (_, index) => {
    const numero=index+1;
    const nombreNumero=cortes[numero]||numero;
    const palabra=acciones[config.palo][index];
    const nombre=`${nombreNumero} de ${config.palo}`;
    return {
      id:`${config.palo.toLowerCase()}-${numero}`,
      numero,nombre,reino:config.reino,palo:config.palo,
      imagenUrl:`./assets/cartas/${config.palo.toLowerCase()}-${numero}.png`,
      asociacionAstrologica:{planeta:config.planeta,signo:config.signo,elemento:config.elemento},
      significadoDerecho:{
        palabrasClave:[palabra,config.elemento.toLowerCase(),'movimiento consciente'],
        general:`El ${nombre} activa ${palabra} y propone avanzar desde una decisión acorde con el reino del ${config.elemento}.`,
        amor:`En el vínculo, ${palabra} favorece gestos sinceros y una presencia más consciente.`,
        trabajo:`En los proyectos, ${palabra} ayuda a organizar recursos y sostener una dirección clara.`
      },
      significadoInvertido:{
        palabrasClave:[`bloqueo de ${palabra}`,'duda','ajuste'],
        general:`El ${nombre} invertido muestra que ${palabra} necesita revisar sus excesos o retirar una resistencia interna.`,
        bloqueo:`La energía se dispersa o se aferra demasiado a una forma conocida de actuar.`,
        consejo:`Detente, observa qué necesita equilibrio y vuelve a iniciar desde un paso concreto.`
      },
      curiosidad:numero===10||numero===11||numero===12
        ?`${config.cu?config.cu:config.curiosidad} En la corte española, ${cortes[numero]} representa una voz madura del reino.`
        :config.curiosidad,
      parametrosExtra:{nivel:'arcano menor',numeroEnPalo:numero,ordenPalos:paloIndex+1}
    };
  })
);

export const comentariosIniciales = [];
