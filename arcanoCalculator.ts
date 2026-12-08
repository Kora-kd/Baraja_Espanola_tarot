export interface ResultadoArcano {
  numero:number;
  signo:string;
  rango:string;
  elemento:'Fuego'|'Tierra'|'Aire'|'Agua';
  reino:'Aire'|'Tierra'|'Agua'|'Fuego';
  palo:'Espadas'|'Oros'|'Copas'|'Bastos';
  reducido:number;
  sumaOriginal:number;
}

interface ReglaZodiaco {
  signo:string; rango:string; mesInicio:number; diaInicio:number;
  mesFin:number; diaFin:number; elemento:ResultadoArcano['elemento'];
  palo:ResultadoArcano['palo'];
}

const reglas: ReglaZodiaco[] = [
  {signo:'Aries',rango:'21 Mar – 19 Abr',mesInicio:3,diaInicio:21,mesFin:4,diaFin:19,elemento:'Fuego',palo:'Bastos'},
  {signo:'Tauro',rango:'20 Abr – 20 May',mesInicio:4,diaInicio:20,mesFin:5,diaFin:20,elemento:'Tierra',palo:'Oros'},
  {signo:'Géminis',rango:'21 May – 20 Jun',mesInicio:5,diaInicio:21,mesFin:6,diaFin:20,elemento:'Aire',palo:'Espadas'},
  {signo:'Cáncer',rango:'21 Jun – 22 Jul',mesInicio:6,diaInicio:21,mesFin:7,diaFin:22,elemento:'Agua',palo:'Copas'},
  {signo:'Leo',rango:'23 Jul – 22 Ago',mesInicio:7,diaInicio:23,mesFin:8,diaFin:22,elemento:'Fuego',palo:'Bastos'},
  {signo:'Virgo',rango:'23 Ago – 22 Sep',mesInicio:8,diaInicio:23,mesFin:9,diaFin:22,elemento:'Tierra',palo:'Oros'},
  {signo:'Libra',rango:'23 Sep – 22 Oct',mesInicio:9,diaInicio:23,mesFin:10,diaFin:22,elemento:'Aire',palo:'Espadas'},
  {signo:'Escorpio',rango:'23 Oct – 21 Nov',mesInicio:10,diaInicio:23,mesFin:11,diaFin:21,elemento:'Agua',palo:'Copas'},
  {signo:'Sagitario',rango:'22 Nov – 21 Dic',mesInicio:11,diaInicio:22,mesFin:12,diaFin:21,elemento:'Fuego',palo:'Bastos'},
  {signo:'Capricornio',rango:'22 Dic – 19 Ene',mesInicio:12,diaInicio:22,mesFin:1,diaFin:19,elemento:'Tierra',palo:'Oros'},
  {signo:'Acuario',rango:'20 Ene – 18 Feb',mesInicio:1,diaInicio:20,mesFin:2,diaFin:18,elemento:'Aire',palo:'Espadas'},
  {signo:'Piscis',rango:'19 Feb – 20 Mar',mesInicio:2,diaInicio:19,mesFin:3,diaFin:20,elemento:'Agua',palo:'Copas'}
];

export function reducirTeosofico(valor:string):number {
  let resultado=valor.replace(/\D/g,'').split('').reduce((s,d)=>s+Number(d),0);
  while(resultado>12) resultado=String(resultado).split('').reduce((s,d)=>s+Number(d),0);
  return resultado || 12;
}

export function calcularArcanoNacimiento(fecha:string):ResultadoArcano|null {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
  const [anioTexto,mesTexto,diaTexto]=fecha.split('-');
  const dia=Number(diaTexto),mes=Number(mesTexto),anio=Number(anioTexto);
  if(!dia||!mes||!anio||dia<1||dia>31||mes<1||mes>12) return null;
  const fechaReal=new Date(0);
  fechaReal.setFullYear(anio,mes-1,dia);
  fechaReal.setHours(0,0,0,0);
  if(fechaReal.getFullYear()!==anio||fechaReal.getMonth()!==mes-1||fechaReal.getDate()!==dia||fechaReal>new Date()) return null;
  const regla=reglas.find(r =>
    r.mesInicio===r.mesFin
      ? mes===r.mesInicio&&dia>=r.diaInicio&&dia<=r.diaFin
      : (mes===r.mesInicio&&dia>=r.diaInicio)||(mes===r.mesFin&&dia<=r.diaFin)
  );
  if(!regla) return null;
  const sumaOriginal=dia+mes+anio;
  const numero=reducirTeosofico(`${dia}${mes}${anio}`);
  return {
    numero,reducido:numero,sumaOriginal,
    signo:regla.signo,rango:regla.rango,elemento:regla.elemento,
    reino:regla.elemento,palo:regla.palo
  };
}
