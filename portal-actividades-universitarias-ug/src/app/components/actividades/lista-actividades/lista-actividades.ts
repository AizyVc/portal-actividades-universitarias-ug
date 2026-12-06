import { Component, computed, inject, signal } from '@angular/core';
import { CardGeneral } from '../../shared/card-general/card-general';
import type { Actividad } from '../../../models/actividad';
import type { Categoria } from '../../../models/Categoria';
import type { Organizadores } from '../../../models/Organizadores';
import { ActividadesService } from '../../../services/actividades-json';
import { CategoriasService } from '../../../services/categorias-json';
import { OrganizadoresService } from '../../../services/organizadores-json';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';

@Component({
  selector: 'app-lista-actividades',
  imports: [CardGeneral, AlertaMensaje],
  templateUrl: './lista-actividades.html',
  styleUrl: './lista-actividades.css',
})
export class ListaActividades {
  private readonly actividadesService = inject(ActividadesService);
  private readonly categoriasService = inject(CategoriasService);
  private readonly organizadoresService = inject(OrganizadoresService);

  readonly actividades = signal<Actividad[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly organizadores = signal<Organizadores[]>([]);
  readonly searchTerm = signal('');
  readonly categoriaSeleccionada = signal('');
  readonly error = signal('');
  readonly actividadesCargadas = signal(false);
  readonly categoriasCargadas = signal(false);
  readonly organizadoresCargados = signal(false);

  readonly cargando = computed(() =>
    !this.actividadesCargadas() || !this.categoriasCargadas() || !this.organizadoresCargados()
  );

  // Filtrar actividades por nombre y categoría
  readonly filteredActividades = computed(() => {
    const term = this.searchTerm();
    const categoria = this.categoriaSeleccionada();

    return this.actividades().filter(actividad =>
      actividad.nombre.toLowerCase().includes(term) &&
      (categoria === '' || actividad.categoriaId === categoria)
    );
  });

  ngOnInit(): void {
    this.cargarDatos();
  }

  // Cargar datos
  cargarDatos(): void {
    this.error.set('');
    this.actividades.set([]);
    this.categorias.set([]);
    this.organizadores.set([]);
    this.actividadesCargadas.set(false);
    this.categoriasCargadas.set(false);
    this.organizadoresCargados.set(false);
    this.categoriaSeleccionada.set('');

    this.actividadesService.getActividadesActivas().subscribe({
      next: actividades => {
        this.actividades.set(actividades);
        this.actividadesCargadas.set(true);
      },
      error: () => {
        this.error.update(mensaje => mensaje + 'No se pudieron cargar las actividades. ');
        this.actividadesCargadas.set(true);
      },
    });

    this.categoriasService.getCategorias().subscribe({
      next: categorias => {
        this.categorias.set(categorias);
        this.categoriasCargadas.set(true);
      },
      error: () => {
        this.error.update(mensaje => mensaje + 'No se pudieron cargar las categorías. ');
        this.categoriasCargadas.set(true);
      },
    });

    this.organizadoresService.getOrganizadores().subscribe({
      next: organizadores => {
        this.organizadores.set(organizadores);
        this.organizadoresCargados.set(true);
      },
      error: () => {
        this.error.update(mensaje => mensaje + 'No se pudieron cargar los organizadores. ');
        this.organizadoresCargados.set(true);
      },
    });
  }

  // Buscar por nombre
  searchActividades(input: HTMLInputElement): void {
    this.searchTerm.set(input.value.trim().toLowerCase());
  }

  // Filtrar por categoría
  filtrarCategoria(select: HTMLSelectElement): void {
    this.categoriaSeleccionada.set(select.value);
  }

  // Obtener nombre de categoría y organizador
  nombreCategoria(id: string): string {
    return this.categorias().find(c => String(c.id) === id)?.nombre ?? 'Sin categoría disponible';
  }

  nombreOrganizador(id: string): string {
    return this.organizadores().find(o => o.id === id)?.nombreCompleto ?? 'Sin organizador disponible';
  }
}