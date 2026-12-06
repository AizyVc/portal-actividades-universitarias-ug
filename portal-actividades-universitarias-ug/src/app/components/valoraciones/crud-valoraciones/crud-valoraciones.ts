
import { Component, computed, inject, OnInit, signal, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ValoracionService } from '../../../services/valoracion.service';
import { ActividadesService } from '../../../services/actividades-json';
import { ConfirmacionService } from '../../../services/confirmacion';
import { NuevaValoracion, Valoracion } from '../../../models/valoracion.model';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';

@Component({
  selector: 'app-valoraciones',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, AlertaMensaje],
  templateUrl: './crud-valoraciones.html',
  styleUrl: './crud-valoraciones.css',
})
export class CrudValoraciones implements OnInit {
  @ViewChild('valoracionModalRef') private valoracionModalRef?: TemplateRef<unknown>;

  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);
  private readonly valoracionService = inject(ValoracionService);
  private readonly actividadesService = inject(ActividadesService);
  private readonly confirmacionService = inject(ConfirmacionService);

  protected dialogRef: MatDialogRef<unknown> | null = null;

  readonly actividadesDisponibles = signal<string[]>([]);

  readonly valoraciones = this.valoracionService.valoraciones;
  readonly cargando = this.valoracionService.cargando;
  readonly errorServicio = this.valoracionService.errorMensaje;

  readonly filtroTexto = signal<string>('');
  readonly filtroEstrellas = signal<string>('todas');
  readonly idEditando = signal<number | string | null>(null);
  readonly feedbackUI = signal<{ tipo: 'exito' | 'error' | 'info'; texto: string } | null>(null);

  readonly valoracionesFiltradas = computed(() => {
    const texto = this.filtroTexto().trim().toLowerCase();
    const estrellas = this.filtroEstrellas();

    return this.valoraciones().filter((item) => {
      const coincideTexto =
        !texto ||
        item.actividad.toLowerCase().includes(texto) ||
        item.estudiante.toLowerCase().includes(texto) ||
        item.comentario.toLowerCase().includes(texto);

      const coincideEstrellas =
        estrellas === 'todas' || item.calificacion === Number(estrellas);

      return coincideTexto && coincideEstrellas;
    });
  });

  readonly form = this.fb.nonNullable.group({
    actividad: ['', [Validators.required]],
    estudiante: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    calificacion: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    fecha: [
      this.fechaHoyLocal(),
      [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)],
    ],
    comentario: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(300)]],
    destacada: [false],
  });

  ngOnInit(): void {
    this.valoracionService.cargarValoraciones().subscribe({
      error: () => {
        this.feedbackUI.set({
          tipo: 'error',
          texto: 'No se pudieron cargar las valoraciones iniciales.',
        });
      },
    });

    this.actividadesService.getActividades().subscribe({
      next: (acts) => {
        const nombres = acts.map((a) => a.nombre).filter(Boolean);
        this.actividadesDisponibles.set(nombres);
      },
      error: () => {
        this.actividadesDisponibles.set([]);
      },
    });
  }

  private fechaHoyLocal(): string {
    const hoy = new Date();
    const offsetMs = hoy.getTimezoneOffset() * 60_000;
    return new Date(hoy.getTime() - offsetMs).toISOString().substring(0, 10);
  }

  private abrirModal(): void {
    if (!this.valoracionModalRef) return;

    this.dialogRef = this.dialog.open(this.valoracionModalRef, {
      width: '680px',
      maxWidth: 'calc(100vw - 32px)',
    });

    this.dialogRef.afterClosed().subscribe(() => {
      this.dialogRef = null;
      this.resetearEstadoFormulario();
    });
  }

  campoInvalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.dirty || control.touched);
  }

  abrirNuevoRegistro(): void {
    this.feedbackUI.set(null);
    this.idEditando.set(null);

    this.form.reset({
      actividad: '',
      estudiante: '',
      calificacion: 5,
      fecha: '',
      comentario: '',
      destacada: false,
    });

    this.abrirModal();
  }

  cancelarFormulario(): void {
    this.feedbackUI.set(null);

    const esEdicion = this.idEditando() !== null;

    if (!esEdicion && !this.form.dirty) {
      this.cerrarModalLimpio();
      return;
    }

    const titulo = esEdicion ? 'Cancelar edición' : 'Cancelar registro';

    const mensaje = esEdicion
      ? '¿Deseas descartar los cambios realizados en esta valoración?'
      : '¿Deseas cerrar el formulario y descartar los datos ingresados?';

    this.confirmacionService.confirmar(titulo, mensaje).subscribe((confirmado) => {
      if (!confirmado) return;
      this.cerrarModalLimpio();
    });
  }

  guardar(): void {
    this.feedbackUI.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();

      this.feedbackUI.set({
        tipo: 'error',
        texto: 'Revisa los campos obligatorios antes de guardar la valoración.',
      });

      return;
    }

    const esEdicion = this.idEditando() !== null;
    const titulo = esEdicion ? 'Confirmar actualización' : 'Confirmar registro';

    const mensaje = esEdicion
      ? '¿Deseas guardar los cambios realizados en esta valoración?'
      : '¿Deseas registrar esta nueva valoración de actividad?';

    this.confirmacionService.confirmar(titulo, mensaje).subscribe((confirmado) => {
      if (!confirmado) return;

      const raw = this.form.getRawValue();

      const datos: NuevaValoracion = {
        ...raw,
        calificacion: Number(raw.calificacion),
      };

      const idActual = this.idEditando();

      if (idActual !== null) {
        this.valoracionService.actualizar(idActual, datos).subscribe({
          next: () => {
            this.feedbackUI.set({
              tipo: 'exito',
              texto: 'Valoración actualizada correctamente.',
            });

            this.cerrarModalLimpio();
          },
          error: () => {
            this.feedbackUI.set({
              tipo: 'error',
              texto: this.errorServicio() ?? 'No se pudo actualizar la valoración.',
            });
          },
        });
      } else {
        this.valoracionService.crear(datos).subscribe({
          next: () => {
            this.feedbackUI.set({
              tipo: 'exito',
              texto: 'Valoración registrada correctamente.',
            });

            this.cerrarModalLimpio();
          },
          error: () => {
            this.feedbackUI.set({
              tipo: 'error',
              texto: this.errorServicio() ?? 'No se pudo registrar la valoración.',
            });
          },
        });
      }
    });
  }

  editar(item: Valoracion): void {
    this.feedbackUI.set(null);
    this.idEditando.set(item.id);

    this.form.setValue({
      actividad: item.actividad,
      estudiante: item.estudiante,
      calificacion: item.calificacion,
      fecha: item.fecha,
      comentario: item.comentario,
      destacada: item.destacada,
    });

    this.abrirModal();
  }

  eliminar(item: Valoracion): void {
    this.feedbackUI.set(null);

    this.confirmacionService
      .confirmar(
        'Eliminar valoración',
        `¿Seguro que deseas eliminar la valoración de "${item.estudiante}" en "${item.actividad}"?`,
      )
      .subscribe((confirmado) => {
        if (!confirmado) return;

        this.valoracionService.eliminar(item.id).subscribe({
          next: () => {
            if (this.idEditando() === item.id) {
              this.cerrarModalLimpio();
            }

            this.feedbackUI.set({
              tipo: 'exito',
              texto: 'Valoración eliminada correctamente.',
            });
          },
          error: () => {
            this.feedbackUI.set({
              tipo: 'error',
              texto: this.errorServicio() ?? 'No se pudo eliminar la valoración.',
            });
          },
        });
      });
  }

  private resetearEstadoFormulario(): void {
    this.idEditando.set(null);

    this.form.reset({
      actividad: '',
      estudiante: '',
      calificacion: 5,
      fecha: this.fechaHoyLocal(),
      comentario: '',
      destacada: false,
    });
  }

  private cerrarModalLimpio(): void {
    this.resetearEstadoFormulario();
    this.dialogRef?.close();
    this.dialogRef = null;
  }
}
