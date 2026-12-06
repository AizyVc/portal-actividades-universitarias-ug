import { Routes } from '@angular/router';
import { CrudCategorias } from './components/categorias/crud-categorias/crud-categorias';
import { Valoraciones } from './components/valoraciones/valoraciones';

export const routes: Routes = [
  { path: 'categorias', component: CrudCategorias },

  { path: 'valoraciones', component: Valoraciones },
];