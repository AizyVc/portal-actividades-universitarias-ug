import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, switchMap, throwError, type Observable } from 'rxjs';
import type { Organizadores } from '../models/Organizadores';

@Injectable({ providedIn: 'root'})
export class OrganizadoresService {
    private readonly organizadoresUrl = 'http://localhost:3000/organizadores';

    constructor(private http: HttpClient) {}

    //--------------------------------
    // Obtener todos los organizadores
    //--------------------------------
    getOrganizadores(): Observable<Organizadores[]> {
        return this.http.get<Organizadores[]>(this.organizadoresUrl).pipe(
            catchError(error => this.manejarError(error))
        );
    }

    //--------------------------------
    // Obtener organizador por el id
    //--------------------------------
    getOrganizadoresById(id: number): Observable<Organizadores> {
        return this.http.get<Organizadores>(`${this.organizadoresUrl}/${id}`).pipe(
            catchError(error => this.manejarError(error))
        );
    }

    //--------------------------------
    // Obtener organizadores activos
    //--------------------------------
    getOrganizadoresActivos(): Observable<Organizadores[]> {
        return this.getOrganizadores().pipe(
            map(organizadores => organizadores.filter(o => o.activo))
        );
    }

    searchOrganizadores(nombre: string): Observable<Organizadores[]> {
        const search = nombre.trim().toLowerCase();

        return this.getOrganizadores().pipe(
            map(organizadores => organizadores.filter(
                o => o.nombreCompleto.toLowerCase().includes(search)))
        );
    }

    //--------------------------------
    // Agregar organizador
    //--------------------------------
    addOrganizador(organizador: Omit<Organizadores, 'id'>): Observable<Organizadores> {
        const validarCorreo = organizador.correoElectronico.trim().toLowerCase();

        return this.getOrganizadores().pipe(
            switchMap(organizadores => {
                const duplicado = organizadores.some(
                    o => o.correoElectronico.trim().toLowerCase() === validarCorreo
                );

                if (duplicado) {
                    return throwError(() => 
                        new Error('Usar otro correo electrónico. Este ya está registrado.'));
                }

                return this.http.post<Organizadores>(this.organizadoresUrl, {
                    ...organizador,
                    nombreCompleto: organizador.nombreCompleto.trim(),
                    correoElectronico: validarCorreo,
                    telefono: organizador.telefono.trim(),
                    cargo: organizador.cargo.trim(),
                });
            }),

            catchError(error => this.manejarError(error))
        );
    }

    //--------------------------------
    // Actualizar organizador
    //--------------------------------
    updateOrganizador(organizador: Organizadores): Observable<Organizadores> {
        const validarCorreo = organizador.correoElectronico.trim().toLowerCase();

        return this.getOrganizadores().pipe(
            switchMap(organizadores => {
                const duplicado = organizadores.some(
                    o => o.id !== organizador.id && 
                    o.correoElectronico.trim().toLowerCase() === validarCorreo
                );

                if (duplicado) {
                    return throwError(() => 
                        new Error('Usar otro correo electrónico. Este ya está registrado.'));
                }

                return this.http.put<Organizadores>(`${this.organizadoresUrl}/${organizador.id}`, {
                    ...organizador,
                    nombreCompleto: organizador.nombreCompleto.trim(),
                    correoElectronico: validarCorreo,
                    telefono: organizador.telefono.trim(),
                    cargo: organizador.cargo.trim(),
                });
            }),

            catchError(error => this.manejarError(error))
        );

    }

    //--------------------------------
    // Eliminar organizador
    //--------------------------------
    deleteOrganizador(id: number): Observable<void> {
        return this.http.delete<void>(`${this.organizadoresUrl}/${id}`).pipe(
            catchError(error => this.manejarError(error))
        );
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

