import {Component,TemplateRef,ViewChild,computed,inject,signal,} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog, MatDialogModule, type MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import type { Categoria } from '../../../models/Categoria';
import { CategoriasService } from '../../../services/categorias-json';
import { ConfirmacionService } from '../../../services/confirmacion';
import {AlertaMensaje,type TipoAlerta,} from '../../shared/alerta-mensaje/alerta-mensaje';

@Component({
  selector: 'app-crud-categorias',
  imports: [MatIconModule, MatDialogModule, ReactiveFormsModule, AlertaMensaje],
  templateUrl: './crud-categorias.html',
  styleUrl: './crud-categorias.css',
})
export class CrudCategorias {
  private readonly categoriasService = inject(CategoriasService);
  private readonly confirmationService = inject(ConfirmacionService);
  private readonly dialog = inject(MatDialog);
  private readonly formBuilder = inject(FormBuilder);

  @ViewChild('categoriaModalRef')
  private categoriaModalTemplate!: TemplateRef<unknown>;

  private modalRef?: MatDialogRef<unknown>;

  readonly categorias = signal<Categoria[] | null>(null);
  readonly searchTerm = signal('');
  readonly feedbackUI = signal<{ tipo: TipoAlerta; texto: string } | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);

  editingId: number | null = null;
  extraIcon = '';

  readonly icons = [
    { value: 'theater_comedy', label: 'Teatro' },
    { value: 'sports_soccer', label: 'Deporte' },
    { value: 'palette', label: 'Arte' },
    { value: 'self_improvement', label: 'Bienestar' },
    { value: 'music_note', label: 'Música' },
    { value: 'category', label: 'General' },
  ];

  readonly filteredCategorias = computed(() => {
    const term = this.searchTerm();

    return (this.categorias() ?? []).filter((categoria) =>
      categoria.nombre.toLowerCase().includes(term),
    );
  });

  readonly formCategoria = this.formBuilder.nonNullable.group({
    nombre: ['', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(50),
      Validators.pattern(/^[\p{L}\p{N}]+(?: +[\p{L}\p{N}]+)*$/u),
    ]],
    descripcion: ['', [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(200),
    ]],
    icono: ['', Validators.required],
    activa: [true],
  });

  ngOnInit(): void {
    this.categoriasService.getCategorias().subscribe({
      next: (categorias) => this.categorias.set(categorias),
      error: () => this.feedbackUI.set({tipo: 'error',texto: 'No se pudieron cargar las categorías.',}),
    });
  }

  searchCategorias(input: HTMLInputElement): void {
    this.searchTerm.set(input.value.trim().toLowerCase());
  }

  openNewCategoria(): void {
    this.editingId = null;
    this.extraIcon = '';
    this.formCategoria.reset();
    this.openCategoriaModal();
  }

  openEditCategoria(categoria: Categoria): void {
    if (categoria.id == null) return;

    this.editingId = categoria.id;
    this.extraIcon = this.icons.some((icon) => icon.value === categoria.icono)
      ? ''
      : categoria.icono;

    this.formCategoria.reset(categoria);
    this.openCategoriaModal();
  }

  private openCategoriaModal(): void {
    this.formError.set('');
    this.modalRef = this.dialog.open(this.categoriaModalTemplate, {
      width: '580px',
      maxWidth: 'calc(100vw - 32px)',
    });
  }

  saveCategoria(): void {
    const modalRef = this.modalRef;
    if (!modalRef || this.saving()) return;

    const { nombre, descripcion } = this.formCategoria.controls;

    nombre.setValue(nombre.value.trim());
    descripcion.setValue(descripcion.value.trim());
    this.formError.set('');
    this.feedbackUI.set(null);

    if (this.formCategoria.invalid) {
      this.formCategoria.markAllAsTouched();
      this.formError.set('Revisa los campos marcados antes de guardar.');
      return;
    }

    const data = this.formCategoria.getRawValue();
    const id = this.editingId;

    const request = id === null
      ? this.categoriasService.addCategoria(data)
      : this.categoriasService.updateCategoria({ ...data, id });

    this.saving.set(true);
    modalRef.disableClose = true;

    request.subscribe({
      next: (savedCategoria) => {
        this.categorias.update((categorias) => {
          const list = categorias ?? [];

          return id === null
            ? [...list, savedCategoria]
            : list.map((categoria) =>
                categoria.id === id ? savedCategoria : categoria,
              );
        });

        this.feedbackUI.set({tipo: 'exito',texto: id === null
          ? 'Categoría registrada correctamente.': 'Categoría actualizada correctamente.',
        });
        this.saving.set(false);
        modalRef.close();
      },
      error: () => {
        this.saving.set(false);
        modalRef.disableClose = false;
        this.formError.set(
          'No se pudo guardar la categoría. Verifica que json-server esté activo e intenta nuevamente.',
        );
      },
    });
  }

  deleteCategoria(categoria: Categoria): void {
    const id = categoria.id;
    if (id == null) return;

    this.confirmationService.confirmar('Eliminar categoría',`¿Deseas eliminar la categoría «${categoria.nombre}»?`,
    ).subscribe((confirmed) => {
      if (!confirmed) return;

      this.feedbackUI.set(null);

      this.categoriasService.deleteCategoria(id).subscribe({
        next: () => {
          this.categorias.update((categorias) =>
            (categorias ?? []).filter((item) => item.id !== id),
          );

          this.feedbackUI.set({tipo: 'exito',texto: 'Categoría eliminada correctamente.',});
        },
        error: () => this.feedbackUI.set({tipo: 'error',
          texto: 'No se pudo eliminar la categoría. Verifica la conexión con JSON Server.',
        }),
      });
    });
  }
}