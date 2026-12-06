export interface Actividad {
    id?: string;
    nombre: string;
    descripcion: string;
    categoriaId: string;
    organizadorId: string;
    fecha: string;
    hora: string;
    lugar: string;
    cupos: number;
    activo: boolean;
}