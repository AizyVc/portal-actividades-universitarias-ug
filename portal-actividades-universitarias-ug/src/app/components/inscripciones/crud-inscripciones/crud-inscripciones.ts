import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, computed, inject, signal} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import type { EstadoInscripcion, Inscripcion } from '../../../models/inscripcion';
import { InscripcionesService } from '../../../services/inscripciones';
import { ConfirmacionService } from '../../../services/confirmacion';
import { firstValueFrom } from 'rxjs';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';
import type { Actividad } from '../../../models/actividad';
import { ActividadesService } from '../../../services/actividades-json';

@Component({
  selector: 'app-crud-inscripciones',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, AlertaMensaje],
  templateUrl: './crud-inscripciones.html',
  styleUrl: './crud-inscripciones.css'
})
export class CrudInscripciones implements OnInit {

  @ViewChild('formDialog')
  private formDialog!: ElementRef<HTMLDialogElement>;

  private readonly fb = inject(FormBuilder);

  readonly servicio = inject(InscripcionesService);
  private readonly confirmacion = inject(ConfirmacionService);
  private readonly actividadesService = inject(ActividadesService);
  readonly actividades = signal<Actividad[]>([]);

  // Estados
  readonly busqueda = signal('');
  readonly cargando = signal(false);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly errorFormulario = signal('');

  readonly idEdicion = signal<string | null>(null);
  readonly modoVista = signal(false);

  readonly formulario = this.fb.nonNullable.group({
    estudiante: [
      '',
      [
        Validators.required,
        Validators.minLength(3)
      ]
    ],

    correo: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.pattern(/^[^\s@]+@ug\.edu\.ec$/i)
      ]
    ],

    actividadId: [
    '',
    Validators.required
    ],

    fechaInscripcion: [
      this.fechaActual(),
      Validators.required
    ],

    estado: [
      'Pendiente' as EstadoInscripcion,
      Validators.required
    ],

    aceptaCondiciones: [
      false,
      Validators.requiredTrue
    ]
  });

  readonly inscripcionesFiltradas = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();

    return this.servicio.inscripciones().filter(item =>
      item.estudiante.toLowerCase().includes(texto) ||
      item.correo.toLowerCase().includes(texto) ||
      item.actividadNombre.toLowerCase().includes(texto) ||
      item.estado.toLowerCase().includes(texto)
    );
  });

  async ngOnInit(): Promise<void> {
  this.cargando.set(true);

  try {
    await this.servicio.cargar();

    const actividades = await firstValueFrom(
      this.actividadesService.getActividadesActivas()
    );

    this.actividades.set(actividades);

  } catch (e) {
    this.error.set(this.obtenerError(e));
  } finally {
    this.cargando.set(false);
  }
  }

  // Buscador
  buscar(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    this.busqueda.set(input.value);
  }

  abrirNuevo(): void {
    this.reiniciarFormulario();
    this.modoVista.set(false);
    this.errorFormulario.set('');

    this.formDialog.nativeElement.showModal();
  }

  // ver formulario
  ver(item: Inscripcion): void {
    this.cargarEnFormulario(item);
    this.modoVista.set(true);
    this.errorFormulario.set('');

    this.formDialog.nativeElement.showModal();
  }

  // Abrir formulario para editar
  editar(item: Inscripcion): void {
    this.cargarEnFormulario(item);
    this.modoVista.set(false);
    this.errorFormulario.set('');

    this.formDialog.nativeElement.showModal();
  }

  // Actualizar inscripción
  
  async guardar(): Promise<void> {
  this.errorFormulario.set('');

  if (this.modoVista()) {
    return;
  }

  if (this.formulario.invalid) {
    this.formulario.markAllAsTouched();
    this.errorFormulario.set(
      'Revisa los campos obligatorios del formulario.'
    );
    return;
  }

  const datos = this.formulario.getRawValue();

  const actividad = this.actividades().find(
    a => a.id === datos.actividadId
  );

  if (!actividad || !actividad.id) {
    this.errorFormulario.set(
      'Selecciona una actividad válida.'
    );
    return;
  }

  const inscripcion: Omit<Inscripcion, 'id'> = {
    estudiante: datos.estudiante.trim(),
    correo: datos.correo.trim().toLowerCase(),
    actividadId: actividad.id,
    actividadNombre: actividad.nombre,
    fechaInscripcion: datos.fechaInscripcion,
    estado: datos.estado,
    aceptaCondiciones: datos.aceptaCondiciones
  };

  try {
    const id = this.idEdicion();

    if (id !== null) {
      await this.servicio.actualizar({
        id,
        ...inscripcion
      });

      this.mensaje.set(
        'Inscripción actualizada correctamente.'
      );
    } else {
      await this.servicio.crear(inscripcion);

      this.mensaje.set(
        'Inscripción registrada correctamente.'
      );
    }

    this.error.set('');
    this.cerrarFormulario();

  } catch (e) {
    this.errorFormulario.set(
      this.obtenerError(e)
    );
  }
}


  // Eliminar una inscripción
  async eliminar(item: Inscripcion): Promise<void> {
  try {
    const confirmado = await firstValueFrom(
      this.confirmacion.confirmar(
        'Eliminar inscripción',
        `¿Estás segura de eliminar la inscripción de ${item.estudiante}? Esta acción no se puede deshacer.`
      )
    );

    if (confirmado !== true) {
      return;
    }
    await this.servicio.eliminar(item.id);
    this.error.set('');
    this.mensaje.set(
      'Inscripción eliminada correctamente.'
    );
  } catch (e) {
    this.error.set(
      this.obtenerError(e)
    );
  }
}
  cerrarFormulario(): void {
    this.formDialog.nativeElement.close();
  }
  alCerrarFormulario(): void {
    this.reiniciarFormulario();
    this.modoVista.set(false);
    this.errorFormulario.set('');
  }
  // Cargar datos de una inscripción
  private cargarEnFormulario(item: Inscripcion): void {
    this.idEdicion.set(item.id);

    this.formulario.setValue({
      estudiante: item.estudiante,
      correo: item.correo,
      actividadId: item.actividadId,
      fechaInscripcion: item.fechaInscripcion,
      estado: item.estado,
      aceptaCondiciones: item.aceptaCondiciones
    });

    this.formulario.markAsPristine();
  }
  private reiniciarFormulario(): void {
    this.idEdicion.set(null);

    this.formulario.reset({
      estudiante: '',
      correo: '',
      actividadId: '',
      fechaInscripcion: this.fechaActual(),
      estado: 'Pendiente',
      aceptaCondiciones: false
    });
  }

  // Obtener fecha actual
  private fechaActual(): string {
    const hoy = new Date();

    const anio = hoy.getFullYear();
    const mes = String(
      hoy.getMonth() + 1
    ).padStart(2, '0');

    const dia = String(
      hoy.getDate()
    ).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }

  private obtenerError(error: unknown): string {
    return error instanceof Error
      ? error.message
      : 'Ocurrió un error inesperado.';
  }
}
