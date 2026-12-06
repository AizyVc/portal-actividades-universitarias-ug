import { Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import type { Categoria } from '../../../models/Categoria';
import { CategoriasService } from '../../../services/categorias-json';

@Component({
  selector: 'app-crud-categorias',
  imports: [MatIconModule],
  templateUrl: './crud-categorias.html',
  styleUrl: './crud-categorias.css',
})
export class CrudCategorias {
  private readonly servicio = inject(CategoriasService);

  readonly categorias = signal<Categoria[] | null>(null);
  readonly busqueda = signal('');
  readonly error = signal('');

  readonly categoriasFiltradas = computed(() => {
    const texto = this.busqueda();
    return (this.categorias() ?? []).filter((categoria) =>
      categoria.nombre.toLowerCase().includes(texto),
    );
  });

  ngOnInit(): void {
    this.servicio.getCategorias().subscribe({
      next: (categorias) => this.categorias.set(categorias),
      error: () => this.error.set('No se pudieron cargar las categorías.'),
    });
  }

  search(busq: HTMLInputElement): void {
    this.busqueda.set(busq.value.trim().toLowerCase());
  }
}