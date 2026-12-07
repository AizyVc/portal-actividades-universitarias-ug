
import { Routes } from '@angular/router';

import { CrudCategorias } from './components/categorias/crud-categorias/crud-categorias';
import { CrudValoraciones } from './components/valoraciones/crud-valoraciones/crud-valoraciones';
import { ListaValoraciones } from './components/valoraciones/lista-valoraciones/lista-valoraciones';

import { CrudOrganizadores } from './components/organizadores/crud-organizadores/crud-organizadores';
import { CrudInscripciones } from './components/inscripciones/crud-inscripciones/crud-inscripciones';
import { CrudActividades } from './components/actividades/crud-actividades/crud-actividades';
import { ListaActividades } from './components/actividades/lista-actividades/lista-actividades';

export const routes: Routes = [
  { path: '', redirectTo: 'lista-actividades', pathMatch: 'full' },

  { path: 'actividades', component: CrudActividades },
  { path: 'lista-actividades', component: ListaActividades },

  { path: 'categorias', component: CrudCategorias },
  { path: 'organizadores', component: CrudOrganizadores },
  { path: 'inscripciones', component: CrudInscripciones },

  { path: 'valoraciones', component: CrudValoraciones },
  { path: 'lista-valoraciones', component: ListaValoraciones },

  { path: '**', redirectTo: '/' },
];
