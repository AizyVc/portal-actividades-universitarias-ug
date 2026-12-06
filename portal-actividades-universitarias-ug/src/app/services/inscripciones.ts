import { Injectable, signal } from '@angular/core';
import type { Inscripcion } from '../models/inscripcion';

@Injectable({
  providedIn: 'root'
})
export class InscripcionesService {

  private readonly apiUrl = 'http://localhost:3000/inscripciones';

  readonly inscripciones = signal<Inscripcion[]>([]);

  async cargar(): Promise<void> {
    const registros = await this.solicitar<Inscripcion[]>(
      this.apiUrl
    );

    if (!Array.isArray(registros)) {
      throw new Error('Los datos de inscripciones no son válidos.');
    }

    this.inscripciones.set(registros);
  }

  async crear(nueva: Omit<Inscripcion, 'id'>): Promise<void> {
    const duplicada = this.inscripciones().some(
      item =>
        item.correo.toLowerCase() === nueva.correo.toLowerCase() &&
        item.actividadId === nueva.actividadId
    );

    if (duplicada) {
      throw new Error(
        'El estudiante ya está inscrito en esta actividad.'
      );
    }

    const creada = await this.solicitar<Inscripcion>(
      this.apiUrl,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(nueva)
      }
    );

    this.inscripciones.update(registros => [
      ...registros,
      creada
    ]);
  }

  async actualizar(inscripcion: Inscripcion): Promise<void> {
    const registros = this.inscripciones();

    if (!registros.some(item => item.id === inscripcion.id)) {
      throw new Error('La inscripción no existe.');
    }

    const duplicada = registros.some(
      item =>
        item.id !== inscripcion.id &&
        item.correo.toLowerCase() === inscripcion.correo.toLowerCase() &&
        item.actividadId === inscripcion.actividadId
    );

    if (duplicada) {
      throw new Error(
        'El estudiante ya está inscrito en esta actividad.'
      );
    }

    const actualizada = await this.solicitar<Inscripcion>(
      `${this.apiUrl}/${encodeURIComponent(inscripcion.id)}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(inscripcion)
      }
    );

    this.inscripciones.update(registros =>
      registros.map(item =>
        item.id === actualizada.id ? actualizada : item
      )
    );
  }

  async eliminar(id: string): Promise<void> {
    if (!this.inscripciones().some(item => item.id === id)) {
      throw new Error('La inscripción no existe.');
    }

    await this.solicitar<unknown>(
      `${this.apiUrl}/${encodeURIComponent(id)}`,
      {
        method: 'DELETE'
      }
    );

    this.inscripciones.update(registros =>
      registros.filter(item => item.id !== id)
    );
  }

  private async solicitar<T>(
    url: string,
    opciones?: RequestInit
  ): Promise<T> {

    let respuesta: Response;

    try {
      respuesta = await fetch(url, opciones);
    } catch {
      throw new Error(
        'No se pudo conectar con JSON Server. Verifica que esté ejecutándose en el puerto 3000.'
      );
    }

    if (!respuesta.ok) {
      throw new Error(
        `No se pudo completar la operación. Código HTTP: ${respuesta.status}.`
      );
    }

    if (respuesta.status === 204 || opciones?.method === 'DELETE') {
  return undefined as T;
 }
return respuesta.json() as Promise<T>;
  }
}
