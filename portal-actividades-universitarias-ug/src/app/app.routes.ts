import { Routes } from '@angular/router';
import { CrudCategorias } from './components/categorias/crud-categorias/crud-categorias';
import { Valoraciones } from './components/valoraciones/valoraciones';
import { CrudOrganizadores } from './components/organizadores/crud-organizadores/crud-organizadores';
import { Inscripciones } from './components/inscripciones/inscripciones';

export const routes: Routes = [
    //{ path: 'actividades', component: CrudActividades }
    { path: 'categorias', component: CrudCategorias },
    { path: 'organizadores', component: CrudOrganizadores },
    { path: 'inscripciones', component: Inscripciones },
    { path: 'valoraciones', component: Valoraciones },
    { path: '**', redirectTo: '/' }
];
