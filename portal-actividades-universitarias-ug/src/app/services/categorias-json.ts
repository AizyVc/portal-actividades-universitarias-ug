import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import type { Categoria } from '../models/categoria';

@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private categoriasUrl = 'http://localhost:3000/categorias';

  constructor(private http: HttpClient) {}

  getCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.categoriasUrl);
  }

  getCategoriasActivas(): Observable<Categoria[]> {
    return this.http
        .get<Categoria[]>(this.categoriasUrl)
        .pipe(map((categorias) => categorias.filter((c) => c.activa === true)));
  }

  getCategoriaById(id: string): Observable<Categoria> {
    return this.http.get<Categoria>(`${this.categoriasUrl}/${id}`);
  }

  searchCategorias(nombre:string): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.categoriasUrl)
        .pipe(map((categorias)=>categorias.filter((categoria)=>categoria.nombre.toLowerCase().includes(nombre.toLowerCase()))
        ));
    }

  addCategoria(categoria: Categoria): Observable<Categoria> {
    return this.http.post<Categoria>(this.categoriasUrl, categoria);
  }

  updateCategoria(categoria: Categoria): Observable<Categoria> {
    const urlCategoriaAEditar = `${this.categoriasUrl}/${categoria.id}`;
    return this.http.put<Categoria>(urlCategoriaAEditar, categoria);
  }

  deleteCategoria(id: number): Observable<void> {
    const urlCategoriaAEliminar = `${this.categoriasUrl}/${id}`;
    return this.http.delete<void>(urlCategoriaAEliminar);
  }
}