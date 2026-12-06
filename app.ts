import { cartas } from './mockData.js';
import { calcularArcanoNacimiento } from './arcanoCalculator.js';
import type { CartaBaraja, Palo } from './types.js';

export interface EstadoInterfaz {
  palo: Palo;
  cartaActualId: string;
  orientacion: 'derecho' | 'invertido';
  consultadas: Set<string>;
}

export const estado: EstadoInterfaz = {
  palo: 'Espadas',
  cartaActualId: 'espadas-1',
  orientacion: 'derecho',
  consultadas: new Set<string>()
};

export const romanos: Record<number,string> = {
  1:'I',2:'II',3:'III',4:'IV',5:'V',6:'VI',
  7:'VII',8:'VIII',9:'IX',10:'X',11:'XI',12:'XII'
};

export function cartaActual(): CartaBaraja {
  return cartas.find(carta => carta.id === estado.cartaActualId) ?? cartas[0];
}

export function cartasDelReino(palo: Palo): CartaBaraja[] {
  return cartas.filter(carta => carta.palo === palo);
}

export function navegarEnReino(delta: number): CartaBaraja {
  const cartasReino = cartasDelReino(estado.palo);
  const indice = cartasReino.findIndex(carta => carta.id === estado.cartaActualId);
  return cartasReino[(indice + delta + cartasReino.length) % cartasReino.length];
}

export function calcularNacimiento(fecha: string) {
  return calcularArcanoNacimiento(fecha);
}
