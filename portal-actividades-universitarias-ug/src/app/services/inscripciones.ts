import { Injectable, signal } from '@angular/core';
import type { Inscripcion } from '../models/inscripcion';

@Injectable({
  providedIn: 'root'
})
export class InscripcionesService {

  private readonly clave = 'ug_inscripciones';
  readonly inscripciones = signal<Inscripcion[]>([]);
  async cargar(): Promise<void> {
    try {
      const guardados = localStorage.getItem(this.clave);

      if (guardados !== null) {
        const datos = JSON.parse(guardados);

        if (!Array.isArray(datos)) {
          throw new Error('Los datos guardados no son válidos.');
        }

        this.inscripciones.set(datos);
        return;
      }

      const respuesta = await fetch('/json/inscripciones.json');

      if (!respuesta.ok) {
        throw new Error('No se pudo cargar el archivo JSON.');
      }

      const datos = await respuesta.json();

      if (!Array.isArray(datos)) {
        throw new Error('El archivo JSON no contiene una lista válida.');
      }

      this.inscripciones.set(datos);
      this.guardar();

    } catch (error) {
      throw new Error(
        error instanceof Error
          ? error.message
          : 'No se pudieron cargar las inscripciones.'
      );
    }
  }

  // nueva inscripción
  crear(nueva: Omit<Inscripcion, 'id'>): void {
    const registros = this.inscripciones();

    const existe = registros.some(
      item =>
        item.correo.toLowerCase() === nueva.correo.toLowerCase() &&
        item.actividadId === nueva.actividadId
    );

    if (existe) {
      throw new Error('El estudiante ya está inscrito en esta actividad.');
    }

    const nuevoId = Math.max(0, ...registros.map(i => i.id)) + 1;

    this.inscripciones.set([
      ...registros,
      { ...nueva, id: nuevoId }
    ]);

    this.guardar();
  }

  // Actualizar inscripción existente
  actualizar(inscripcion: Inscripcion): void {
    const registros = this.inscripciones();

    if (!registros.some(i => i.id === inscripcion.id)) {
      throw new Error('La inscripción no existe.');
    }

    const duplicada = registros.some(
      item =>
        item.id !== inscripcion.id &&
        item.correo.toLowerCase() === inscripcion.correo.toLowerCase() &&
        item.actividadId === inscripcion.actividadId
    );

    if (duplicada) {
      throw new Error('El estudiante ya está inscrito en esta actividad.');
    }

    this.inscripciones.set(
      registros.map(item =>
        item.id === inscripcion.id ? inscripcion : item
      )
    );

    this.guardar();
  }

  // Eliminar una inscripción
  eliminar(id: number): void {
    const registros = this.inscripciones();

    if (!registros.some(item => item.id === id)) {
      throw new Error('La inscripción no existe.');
    }

    this.inscripciones.set(
      registros.filter(item => item.id !== id)
    );

    this.guardar();
  }

  private guardar(): void {
    localStorage.setItem(
      this.clave,
      JSON.stringify(this.inscripciones())
    );
  }
}
