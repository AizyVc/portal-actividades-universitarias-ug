import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { catchError, map, switchMap, tap, throwError, type Observable } from 'rxjs';
import type { Organizadores } from '../../models/Organizadores';

@Injectable({ providedIn: 'root'})
export class OrganizadoresService {
    private readonly orgUrl = 'http://localhost:3000/organizadores';

    readonly listado = signal<Organizadores[]>([]);

    constructor(private http: HttpClient) {}

    //--------------------------------
    // Obtener listado de todos los organizadores
    //--------------------------------
    getOrganizadores(): Observable<Organizadores[]> {
        return this.http.get<Organizadores[]>(this.orgUrl).pipe(
            tap(organizadores => this.listado.set(organizadores)), catchError(error => this.manejarError(error)));
    }

    //--------------------------------
    // Obtener organizador por el id
    //--------------------------------
    getOrganizadoresById(id: number): Observable<Organizadores> {
        return this.http.get<Organizadores>(`${this.orgUrl}/${id}`).pipe(catchError(error => this.manejarError(error)));
    }

    //--------------------------------
    // Obtener organizadores activos
    //--------------------------------
    getOrganizadoresActivos(): Observable<Organizadores[]> {
        return this.getOrganizadores().pipe(
            map(organizadores => organizadores.filter(organizador => organizador.activo))
        );
    }

    searchOrganizadores(nombre: string): Observable<Organizadores[]> {
        const search = nombre.trim().toLowerCase();

        return this.getOrganizadores().pipe(
            map(organizadores => organizadores.filter(organizador => organizador.nombreCompleto.toLowerCase().includes(search)))
        );
    }

    //--------------------------------
    // Agregar organizadores
    //--------------------------------
    addOrganizador(organizador: Omit<Organizadores, 'id'>): Observable<Organizadores> {
        const validarCorreo = organizador.correoElectronico.trim().
        toLowerCase();

        return this.getOrganizadores().pipe(
            switchMap((organizadores) => {
                const duplicado = organizadores.some(o => o.correoElectronico.trim().toLowerCase() === validarCorreo);

                if (duplicado) {
                    return throwError(() => 
                        new Error('Usar otro correo electrónico. Este ya está registrado.'));
                }

                return this.http.post<Organizadores>(this.orgUrl, {
                    ...organizador,
                    nombreCompleto: organizador.nombreCompleto.trim(),
                    correoElectronico: validarCorreo,
                    telefono: organizador.telefono.trim()
                }).pipe(
                    tap((nuevoOrganizador) => {
                        this.listado.update(listado => [...listado, nuevoOrganizador]);
                    })
                );
            }),

            catchError(error => this.manejarError(error))
        );
    }

    //--------------------------------
    // Actualizar organizadores
    //--------------------------------
    updateOrganizador(organizador: Organizadores): Observable<Organizadores> {
        const validarCorreo = organizador.correoElectronico.trim().
        toLowerCase();

        return this.getOrganizadores().pipe(
            switchMap((organizadores) => {
                const duplicado = organizadores.some(o => 
                    o.id !== organizador.id && o.correoElectronico.trim().toLowerCase() === validarCorreo);

                if (duplicado) {
                    return throwError(() => 
                        new Error('Usar otro correo electrónico. Este ya está registrado.'));
                }

                return this.http.put<Organizadores>(`${this.orgUrl}/${organizador.id}`, {
                    ...organizador,
                    nombreCompleto: organizador.nombreCompleto.trim(),
                    correoElectronico: validarCorreo,
                    telefono: organizador.telefono.trim()
                }).pipe(
                    tap((organizadorActualizado) => {
                        this.listado.update(listado => listado.map(o => o.id === organizadorActualizado.id ? organizadorActualizado : o));
                    })
                );
            }),

            catchError(error => this.manejarError(error))
        );

    }

    //--------------------------------
    // Eliminar organizadores
    //--------------------------------
    deleteOrganizador(id: number): Observable<void> {
        return this.http.delete<void>(`${this.orgUrl}/${id}`).pipe(tap(() => {
            this.listado.update(listado => listado.filter(o => o.id !== id));
        }), 
        
        catchError(error => this.manejarError(error)));
    }

    //--------------------------------
    // Intento de manejo de errores
    //--------------------------------
    private manejarError(error: unknown): Observable<never> {
        let message = "Error inesperado... Intenta nuevamente más tarde.";

        if (error instanceof HttpErrorResponse) {
            if (error.status === 404) {
                message = 'No se encontró el organizador solicitado.';
            } else if (error.status >= 500) {
                message = 'Ocurrió un problema en el servidor.';
            } else {
                message = 'No se pudo completar la operación.';
            }

        } else if (error instanceof Error) {
            message = error.message;
        }

        return throwError(() => new Error(message));
    }
}

