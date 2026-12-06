
import { Component, inject, signal } from '@angular/core';

import { Actividad } from '../../../models/actividad';
import { Categoria } from '../../../models/Categoria';
import { Organizadores } from '../../../models/Organizadores';

import { ActividadesService } from '../../../services/actividades-json';
import { CategoriasService } from '../../../services/categorias-json';
import { OrganizadoresService } from '../../../services/organizadores-json';

@Component({
    selector: 'app-actividades-crud',
    imports: [],
    templateUrl: './actividades-crud.html',
    styleUrl: './actividades-crud.css',
})
export class ActividadesCrud {

    actividades = signal<Actividad[]>([]);
    categorias = signal<Categoria[]>([]);
    organizadores = signal<Organizadores[]>([]);

    private miServicio = inject(ActividadesService);
    private categoriasService = inject(CategoriasService);
    private organizadoresService = inject(OrganizadoresService);

    ngOnInit(): void {

        this.miServicio.getActividades().subscribe(
            datos => this.actividades.set(datos)
        );

        this.categoriasService.getCategorias().subscribe(
            datos => this.categorias.set(datos)
        );

        this.organizadoresService.getOrganizadores().subscribe(
            datos => this.organizadores.set(datos)
        );
    }
}
