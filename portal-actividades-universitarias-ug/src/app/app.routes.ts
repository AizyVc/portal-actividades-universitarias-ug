import { Routes } from '@angular/router';
import { ActividadesCrud } from './components/actividades/actividades-crud/actividades-crud';
import { ListaActividades } from './components/actividades/lista-actividades/lista-actividades';
export const routes: Routes = [
    { path: '', redirectTo: 'actividades', pathMatch: 'full' },
    { path: 'actividades', component: ActividadesCrud },
    { path: 'lista-actividades', component: ListaActividades }
];