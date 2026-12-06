import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ValoracionService } from '../../../services/valoracion.service';
import { ConfirmacionService } from '../../../services/confirmacion';
import { NuevaValoracion, Valoracion } from '../../../models/valoracion.model';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';

@Component({
  selector: 'app-valoraciones',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AlertaMensaje],
  templateUrl: './crud-valoraciones.html',
  styleUrl: './crud-valoraciones.css',
})
export class CrudValoraciones implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly valoracionService = inject(ValoracionService);
  private readonly confirmacionService = inject(ConfirmacionService);

  readonly actividadesDisponibles = [
    'Torneo Interfacultades de Fútbol',
    'Taller de Danza Folclórica',
    'Clase de Yoga y Bienestar',
    'Concierto Universitario de Música',
    'Exposición de Arte Estudiantil',
  ];

  readonly valoraciones = this.valoracionService.valoraciones;
  readonly cargando = this.valoracionService.cargando;
  readonly errorServicio = this.valoracionService.errorMensaje;

  readonly filtroTexto = signal<string>('');
  readonly filtroEstrellas = signal<string>('todas');
  readonly idEditando = signal<number | string | null>(null);
  readonly mostrarFormulario = signal<boolean>(false);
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
    fecha: [this.fechaHoyLocal(), [Validators.required]],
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
  }

  private fechaHoyLocal(): string {
    const hoy = new Date();
    const offsetMs = hoy.getTimezoneOffset() * 60_000;
    return new Date(hoy.getTime() - offsetMs).toISOString().substring(0, 10);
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
      fecha: this.fechaHoyLocal(),
      comentario: '',
      destacada: false,
    });
    this.mostrarFormulario.set(true);
  }

  cancelarFormulario(): void {
    this.feedbackUI.set(null);

    const esEdicion = this.idEditando() !== null;
    if (!esEdicion && !this.form.dirty) {
      this.limpiarFormulario();
      return;
    }

    const titulo = esEdicion ? 'Cancelar edición' : 'Cancelar registro';
    const mensaje = esEdicion
      ? '¿Deseas descartar los cambios realizados en esta valoración?'
      : '¿Deseas cerrar el formulario y descartar los datos ingresados?';

    this.confirmacionService.confirmar(titulo, mensaje).subscribe((confirmado) => {
      if (!confirmado) return;
      this.limpiarFormulario();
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

    // USO 1 del componente reutilizable ventana-dialogo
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
            this.limpiarFormulario();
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
            this.limpiarFormulario();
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
    this.mostrarFormulario.set(true);
  }

  eliminar(item: Valoracion): void {
    this.feedbackUI.set(null);

    // USO 2 del componente reutilizable ventana-dialogo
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
              this.limpiarFormulario();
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

  limpiarFormulario(): void {
    this.idEditando.set(null);
    this.mostrarFormulario.set(false);
    this.form.reset({
      actividad: '',
      estudiante: '',
      calificacion: 5,
      fecha: this.fechaHoyLocal(),
      comentario: '',
      destacada: false,
    });
  }
}