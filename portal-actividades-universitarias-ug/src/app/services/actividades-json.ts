import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Actividad } from '../models/actividad';

@Injectable({ providedIn: 'root' })
export class ActividadesService {

    private actividadesUrl = 'http://localhost:3000/actividades';

    constructor(private http: HttpClient) {}

    // Obtener todas las actividades
    getActividades(): Observable<Actividad[]> {
        return this.http.get<Actividad[]>(this.actividadesUrl);
    }

    // Obtener las actividades activas
    getActividadesActivas(): Observable<Actividad[]> {
        return this.getActividades().pipe(
            map(actividades => actividades.filter(actividad => actividad.activo === true))
        );
    }

    // Obtener una actividad por su ID
    getActividadById(id: string): Observable<Actividad> {
        return this.http.get<Actividad>(`${this.actividadesUrl}/${id}`);
    }

    // Buscar actividades por nombre
    searchActividades(nombre: string): Observable<Actividad[]> {
        return this.getActividades().pipe(
            map(actividades => actividades.filter(actividad =>
                actividad.nombre.toLowerCase().includes(nombre.trim().toLowerCase())
            ))
        );
    }

    // Agregar actividad
    addActividad(actividad: Actividad): Observable<Actividad> {
        return this.http.post<Actividad>(this.actividadesUrl, actividad);
    }

    // Actualizar actividad (debe tener ID)
    updateActividad(actividad: Actividad): Observable<Actividad> {
        return this.http.put<Actividad>(`${this.actividadesUrl}/${actividad.id}`, actividad);
    }

    // Eliminar actividad
    deleteActividad(id: string): Observable<void> {
        return this.http.delete<void>(`${this.actividadesUrl}/${id}`);
    }
}
