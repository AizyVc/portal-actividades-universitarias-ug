import { Component, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog, MatDialogModule, type MatDialogRef } from '@angular/material/dialog';
import type { Actividad } from '../../../models/actividad';
import type { Categoria } from '../../../models/Categoria';
import type { Organizadores } from '../../../models/Organizadores';
import { ActividadesService } from '../../../services/actividades-json';
import { CategoriasService } from '../../../services/categorias-json';
import { OrganizadoresService } from '../../../services/organizadores-json';
import { ConfirmacionService } from '../../../services/confirmacion';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';

@Component({
  selector: 'app-actividades-crud',
  imports: [MatDialogModule, ReactiveFormsModule, AlertaMensaje],
  templateUrl: './actividades-crud.html',
  styleUrl: './actividades-crud.css',
})
export class ActividadesCrud {
  private readonly actividadesService = inject(ActividadesService);
  private readonly categoriasService = inject(CategoriasService);
  private readonly organizadoresService = inject(OrganizadoresService);
  private readonly confirmationService = inject(ConfirmacionService);
  private readonly dialog = inject(MatDialog);
  private readonly formBuilder = inject(FormBuilder);

  @ViewChild('actividadModalRef')
  private actividadModalTemplate!: TemplateRef<unknown>;
  private modalRef?: MatDialogRef<unknown>;

  readonly actividades = signal<Actividad[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly organizadores = signal<Organizadores[]>([]);
  readonly searchTerm = signal('');
  readonly error = signal('');
  readonly mensaje = signal('');
  readonly formError = signal('');
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly actividadesCargadas = signal(false);
  readonly categoriasCargadas = signal(false);
  readonly organizadoresCargados = signal(false);

  readonly listo = computed(() =>
    this.actividadesCargadas() && this.categoriasCargadas() && this.organizadoresCargados()
  );

  editingId: string | null = null;
  categoriaOriginal = '';
  organizadorOriginal = '';

  // Búsqueda de actividades
  readonly filteredActividades = computed(() => {
    const term = this.searchTerm();
    return this.actividades().filter(actividad =>
      actividad.nombre.toLowerCase().includes(term)
    );
  });

  // Formulario y validaciones
  readonly formActividad = this.formBuilder.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(90)]],
    descripcion: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(250)]],
    categoriaId: ['', Validators.required],
    organizadorId: ['', Validators.required],
    fecha: ['', [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)]],
    hora: ['', [Validators.required, Validators.pattern(/^([01]\d|2[0-3]):[0-5]\d$/)]],
    lugar: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    cupos: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    activo: [true],
    imagen: ['', Validators.pattern(/^https?:\/\/[^\s]+$/i)],
  });

  ngOnInit(): void {
    this.cargarDatos();
  }

  // Cargar actividades, categorías y organizadores
  cargarDatos(): void {
    this.error.set('');
    this.actividadesCargadas.set(false);
    this.categoriasCargadas.set(false);
    this.organizadoresCargados.set(false);

    this.actividadesService.getActividades().subscribe({
      next: actividades => {
        this.actividades.set(actividades);
        this.actividadesCargadas.set(true);
      },
      error: () => this.error.set('No se pudieron cargar las actividades. Verifica JSON Server.'),
    });

    this.categoriasService.getCategorias().subscribe({
      next: categorias => {
        this.categorias.set(categorias);
        this.categoriasCargadas.set(true);
      },
      error: () => this.error.set('No se pudieron cargar las categorías. Verifica JSON Server.'),
    });

    this.organizadoresService.getOrganizadores().subscribe({
      next: organizadores => {
        this.organizadores.set(organizadores);
        this.organizadoresCargados.set(true);
      },
      error: () => this.error.set('No se pudieron cargar los organizadores. Verifica JSON Server.'),
    });
  }

  searchActividades(input: HTMLInputElement): void {
    this.searchTerm.set(input.value.trim().toLowerCase());
  }

  // Obtener nombres de categorías y organizadores
  nombreCategoria(id: string): string {
    return this.categorias().find(c => String(c.id) === id)?.nombre ?? 'Sin categoría disponible';
  }

  nombreOrganizador(id: string): string {
    return this.organizadores().find(o => o.id === id)?.nombreCompleto ?? 'Sin organizador disponible';
  }

  categoriaDisponible(categoria: Categoria): boolean {
    return categoria.id != null &&
      (categoria.activa || String(categoria.id) === this.categoriaOriginal);
  }

  organizadorDisponible(organizador: Organizadores): boolean {
    return organizador.id != null &&
      (organizador.activo || organizador.id === this.organizadorOriginal);
  }

  // Registrar actividad
  openNewActividad(): void {
    if (!this.listo()) return;

    this.editingId = null;
    this.categoriaOriginal = '';
    this.organizadorOriginal = '';
    this.formActividad.reset();
    this.openActividadModal();
  }

  // Editar actividad
  openEditActividad(actividad: Actividad): void {
    if (!this.listo() || actividad.id == null) return;

    this.editingId = actividad.id;
    this.categoriaOriginal = actividad.categoriaId;
    this.organizadorOriginal = actividad.organizadorId;

    this.formActividad.reset({
      ...actividad,
      imagen: actividad.imagen ?? ''
    });

    this.openActividadModal();
  }

  // Abrir ventana del formulario
  private openActividadModal(): void {
    this.formError.set('');
    this.modalRef = this.dialog.open(this.actividadModalTemplate, {
      width: '680px',
      maxWidth: 'calc(100vw - 32px)',
    });
  }

  // Guardar o actualizar actividad
  saveActividad(): void {
    const modalRef = this.modalRef;
   if (!modalRef || this.saving()) return;

    const { nombre, descripcion, lugar } = this.formActividad.controls;
    nombre.setValue(nombre.value.trim());
    descripcion.setValue(descripcion.value.trim());
    lugar.setValue(lugar.value.trim());
    this.formError.set('');

    if (this.formActividad.invalid) {
      this.formActividad.markAllAsTouched();
      this.formError.set('Revisa los campos marcados antes de guardar.');
      return;
    }

    const data: Actividad = this.formActividad.getRawValue();
    const id = this.editingId;

    if (!this.categorias().some(c =>
      String(c.id) === data.categoriaId && this.categoriaDisponible(c)
    )) {
      this.formError.set('Selecciona una categoría disponible.');
      return;
    }

    if (!this.organizadores().some(o =>
      o.id === data.organizadorId && this.organizadorDisponible(o)
    )) {
      this.formError.set('Selecciona un organizador disponible.');
      return;
    }

    const request = id === null
      ? this.actividadesService.addActividad(data)
      : this.actividadesService.updateActividad({ ...data, id });

    this.saving.set(true);
    modalRef.disableClose = true;

    request.subscribe({
      next: savedActividad => {
        this.actividades.update(actividades =>
          id === null
            ? [...actividades, savedActividad]
            : actividades.map(a => a.id === id ? savedActividad : a)
        );

        this.error.set('');
        this.mensaje.set(id === null
          ? 'Actividad registrada correctamente.'
          : 'Actividad actualizada correctamente.'
        );

        this.saving.set(false);
        modalRef.close();
      },
      error: () => {
        this.saving.set(false);
        modalRef.disableClose = false;
        this.formError.set('No se pudo guardar la actividad. Verifica JSON Server e intenta nuevamente.');
      },
    });
  }

  // Eliminar actividad
  deleteActividad(actividad: Actividad): void {
    const id = actividad.id;
    if (id == null || this.deleting()) return;

    this.confirmationService.confirmar(
      'Eliminar actividad',
      `¿Deseas eliminar la actividad «${actividad.nombre}»?`
    ).subscribe(confirmed => {
      if (!confirmed || this.deleting()) return;

      this.deleting.set(true);
      this.mensaje.set('');

      this.actividadesService.deleteActividad(id).subscribe({
        next: () => {
          this.actividades.update(actividades =>
            actividades.filter(a => a.id !== id)
          );

          this.error.set('');
          this.mensaje.set('Actividad eliminada correctamente.');
          this.deleting.set(false);
        },
        error: () => {
          this.error.set('No se pudo eliminar la actividad. Verifica JSON Server e intenta nuevamente.');
          this.deleting.set(false);
        },
      });
    });
  }
}