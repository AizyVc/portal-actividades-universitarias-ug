import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, finalize, map, Observable, of, tap, throwError } from 'rxjs';
import { NuevaValoracion, Valoracion } from '../models/valoracion.model';

@Injectable({
  providedIn: 'root',
})
export class ValoracionService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/valoraciones';

  private readonly _valoraciones = signal<Valoracion[]>([]);
  readonly valoraciones = this._valoraciones.asReadonly();

  readonly cargando = signal<boolean>(false);
  readonly errorMensaje = signal<string | null>(null);
  private inicializado = false;

  cargarValoraciones(forzarRecarga = false): Observable<Valoracion[]> {
    if (this.inicializado && !forzarRecarga) {
      return of(this._valoraciones());
    }

    this.cargando.set(true);
    this.errorMensaje.set(null);

    return this.http.get<Valoracion[]>(this.apiUrl).pipe(
      map((datos) => (Array.isArray(datos) ? datos : [])),
      tap((datos) => {
        this._valoraciones.set(datos);
        this.inicializado = true;
      }),
      catchError(() => {
        const msg =
          'No se pudieron cargar las valoraciones. Verifica que json-server esté corriendo en el puerto 3000.';
        this.errorMensaje.set(msg);
        return throwError(() => new Error(msg));
      }),
      finalize(() => this.cargando.set(false)),
    );
  }

  crear(nueva: NuevaValoracion): Observable<Valoracion> {
    this.errorMensaje.set(null);
    const actual = this._valoraciones();
    const maxId = actual.length > 0 ? Math.max(...actual.map((v) => Number(v.id) || 0)) : 0;
    const cuerpo = {
      ...nueva,
      id: String(maxId + 1),
    };

    return this.http.post<Valoracion>(this.apiUrl, cuerpo).pipe(
      tap((creada) => {
        this._valoraciones.set([creada, ...this._valoraciones()]);
      }),
      catchError(() => {
        const msg = 'No se pudo registrar la valoración en el servidor.';
        this.errorMensaje.set(msg);
        return throwError(() => new Error(msg));
      }),
    );
  }

  actualizar(id: number | string, cambios: NuevaValoracion): Observable<Valoracion> {
    this.errorMensaje.set(null);
    const idStr = String(id);
    const cuerpo = {
      ...cambios,
      id: idStr,
    };

    return this.http.put<Valoracion>(`${this.apiUrl}/${idStr}`, cuerpo).pipe(
      tap((editada) => {
        this._valoraciones.update((lista) =>
          lista.map((v) => (String(v.id) === idStr ? editada : v)),
        );
      }),
      catchError(() => {
        const msg = 'No se pudo actualizar la valoración en el servidor.';
        this.errorMensaje.set(msg);
        return throwError(() => new Error(msg));
      }),
    );
  }

  eliminar(id: number | string): Observable<void> {
    this.errorMensaje.set(null);
    const idStr = String(id);

    return this.http.delete<void>(`${this.apiUrl}/${idStr}`).pipe(
      tap(() => {
        this._valoraciones.update((lista) => lista.filter((v) => String(v.id) !== idStr));
      }),
      catchError(() => {
        const msg = 'No se pudo eliminar la valoración en el servidor.';
        this.errorMensaje.set(msg);
        return throwError(() => new Error(msg));
      }),
    );
  }
}