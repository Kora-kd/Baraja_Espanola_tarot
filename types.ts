export type Reino = 'Aire' | 'Tierra' | 'Agua' | 'Fuego';
export type Palo = 'Espadas' | 'Oros' | 'Copas' | 'Bastos';

export interface SignificadoBase {
  palabrasClave: string[];
  general: string;
  amor: string;
  trabajo: string;
}

export interface SignificadoInvertido {
  palabrasClave: string[];
  general: string;
  bloqueo: string;
  consejo: string;
}

export interface AsociacionAstrologica {
  planeta: string;
  signo: string;
  elemento: string;
}

export interface CartaBaraja {
  id: string;
  numero: number;
  nombre: string;
  reino: Reino;
  palo: Palo;
  imagenUrl: string;
  reflexion: string;
  fortaleza: string;
  asociacionAstrologica: AsociacionAstrologica;
  significadoDerecho: SignificadoBase;
  significadoInvertido: SignificadoInvertido;
  curiosidad: string;
  parametrosExtra: Record<string, unknown>;
}

export interface Comentario {
  id: string;
  cartaId: string;
  usuario: string;
  avatar: string;
  texto: string;
  fecha: string;
}

export interface NotaKD {
  id: string;
  cartaAnteriorId?: string;
  cartaActualId: string;
  etiqueta: 'KD :3';
  curiosidad: string;
  sintesis: string;
  fecha: string;
}
