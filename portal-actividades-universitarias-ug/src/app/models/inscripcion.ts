export type EstadoInscripcion =
  | 'Pendiente'
  | 'Confirmada'
  | 'Cancelada';

export interface Inscripcion {
  id: number;
  estudiante: string;
  correo: string;
  actividadId: number;
  actividadNombre: string;
  fechaInscripcion: string;
  estado: EstadoInscripcion;
  aceptaCondiciones: boolean;
}
