export const ZODIAC_RANGES = [
  {signo:'Acuario',rango:'20 Ene – 18 Feb',inicio:[1,20],fin:[2,18],elemento:'Aire',reino:'Aire',palo:'Espadas'},
];

export function signoZodiacal(dia, mes){
  const reglas=[
    ['Aries','21 Mar – 19 Abr',3,21,4,19,'Fuego','Fuego','Bastos'],
    ['Tauro','20 Abr – 20 May',4,20,5,20,'Tierra','Tierra','Oros'],
    ['Géminis','21 May – 20 Jun',5,21,6,20,'Aire','Aire','Espadas'],
    ['Cáncer','21 Jun – 22 Jul',6,21,7,22,'Agua','Agua','Copas'],
    ['Leo','23 Jul – 22 Ago',7,23,8,22,'Fuego','Fuego','Bastos'],
    ['Virgo','23 Ago – 22 Sep',8,23,9,22,'Tierra','Tierra','Oros'],
    ['Libra','23 Sep – 22 Oct',9,23,10,22,'Aire','Aire','Espadas'],
    ['Escorpio','23 Oct – 21 Nov',10,23,11,21,'Agua','Agua','Copas'],
    ['Sagitario','22 Nov – 21 Dic',11,22,12,21,'Fuego','Fuego','Bastos'],
    ['Capricornio','22 Dic – 19 Ene',12,22,1,19,'Tierra','Tierra','Oros'],
    ['Acuario','20 Ene – 18 Feb',1,20,2,18,'Aire','Aire','Espadas'],
    ['Piscis','19 Feb – 20 Mar',2,19,3,20,'Agua','Agua','Copas']
  ];
  for(const [signo,rango,m1,d1,m2,d2,elemento,,palo] of reglas){
    if(m1===m2 ? (mes===m1&&dia>=d1&&dia<=d2) : (mes===m1&&dia>=d1)||(mes===m2&&dia<=d2)){
      return {signo,rango,elemento,reino:elemento,palo};
    }
  }
  return null;
}

export function reducirTeosofico(valor){
  let resultado=String(valor).replace(/\D/g,'').split('').reduce((sum,d)=>sum+Number(d),0);
  while(resultado>12) resultado=String(resultado).split('').reduce((sum,d)=>sum+Number(d),0);
  return resultado||12;
}

export function calcularArcanoNacimiento(fecha){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
  const [anioTexto,mesTexto,diaTexto]=fecha.split('-');
  const dia=Number(diaTexto),mes=Number(mesTexto),anio=Number(anioTexto);
  if(!dia||!mes||!anio||dia<1||dia>31||mes<1||mes>12) return null;
  const fechaReal=new Date(0);
  fechaReal.setFullYear(anio,mes-1,dia);
  fechaReal.setHours(0,0,0,0);
  if(fechaReal.getFullYear()!==anio||fechaReal.getMonth()!==mes-1||fechaReal.getDate()!==dia||fechaReal>new Date()) return null;
  const signo=signoZodiacal(dia,mes);
  if(!signo) return null;
  const suma=dia+mes+anio;
  const numero=reducirTeosofico(`${dia}${mes}${anio}`);
  return {numero,reducido:numero,sumaOriginal:suma,...signo};
}
