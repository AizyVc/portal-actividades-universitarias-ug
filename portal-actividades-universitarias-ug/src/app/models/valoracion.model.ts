export interface Valoracion {
  id: number | string;
  actividad: string;
  estudiante: string;
  calificacion: number;
  comentario: string;
  destacada: boolean;
  fecha: string;
}

export type NuevaValoracion = Omit<Valoracion, 'id'>;
