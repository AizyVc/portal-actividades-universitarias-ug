import { Routes } from '@angular/router';
import { CrudCategorias } from './components/categorias/crud-categorias/crud-categorias';
import { Valoraciones } from './components/valoraciones/valoraciones';
import { CrudOrganizadores } from './components/organizadores/crud-organizadores/crud-organizadores';
import { Inscripciones } from './components/inscripciones/inscripciones';
import { ActividadesCrud } from './components/actividades/actividades-crud/actividades-crud';
import { ListaActividades } from './components/actividades/lista-actividades/lista-actividades';

export const routes: Routes = [
    { path: '', redirectTo: 'actividades', pathMatch: 'full' },
    { path: 'actividades', component: ActividadesCrud },
    { path: 'lista-actividades', component: ListaActividades },
    { path: 'categorias', component: CrudCategorias },
    { path: 'organizadores', component: CrudOrganizadores },
    { path: 'inscripciones', component: Inscripciones },
    { path: 'valoraciones', component: Valoraciones },
    { path: '**', redirectTo: '/' },
];
