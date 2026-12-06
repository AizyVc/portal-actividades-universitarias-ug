export type EstadoInscripcion =
  | 'Pendiente'
  | 'Confirmada'
  | 'Cancelada';

export interface Inscripcion {
  id: string;
  estudiante: string;
  correo: string;
  actividadId: number;
  actividadNombre: string;
  fechaInscripcion: string;
  estado: EstadoInscripcion;
  aceptaCondiciones: boolean;
}
