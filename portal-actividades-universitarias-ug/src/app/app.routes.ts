import { Routes } from '@angular/router';
import { ActividadesCrud } from './components/actividades/actividades-crud/actividades-crud';

export const routes: Routes = [
    { path: '', redirectTo: 'actividades', pathMatch: 'full' },
    { path: 'actividades', component: ActividadesCrud }
];