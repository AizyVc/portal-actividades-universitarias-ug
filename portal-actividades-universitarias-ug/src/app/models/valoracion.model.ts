export interface Valoracion {
  id: number;
  actividad: string;
  estudiante: string;
  calificacion: number; // 1 a 5
  comentario: string;
  destacada: boolean;
  fecha: string;
}

export type NuevaValoracion = Omit<Valoracion, 'id'>;