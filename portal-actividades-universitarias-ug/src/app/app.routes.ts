import { Routes } from '@angular/router';
import { CrudOrganizadores } from './components/organizadores/crud-organizadores/crud-organizadores';

export const routes: Routes = [
    //{ path: 'actividades', component: CrudActividades }
    //{ path: 'categorias', component: CrudCategorias }
    { path: 'organizadores', component: CrudOrganizadores },
    //{ path: 'inscripciones', component: CrudInscripciones }
    //{ path: 'valoraciones', component: CrudValoraciones }
    { path: '**', redirectTo: '/' }
];
