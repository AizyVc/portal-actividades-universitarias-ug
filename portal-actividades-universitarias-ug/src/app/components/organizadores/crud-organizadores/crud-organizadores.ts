import { Component, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';

import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog, MatDialogModule, type MatDialogRef } from '@angular/material/dialog';

import type { Organizadores } from '../../../models/Organizadores';
import { OrganizadoresService } from '../../../services/organizadores';
import { ConfirmacionService } from '../../../services/confirmacion';

@Component({
    selector: 'app-crud-organizadores',
    imports: [ DatePipe, MatDialogModule, ReactiveFormsModule],
    templateUrl: './crud-organizadores.html',
    styleUrl: './crud-organizadores.css',
})
export class CrudOrganizadores {
    private readonly organizadoresService = inject(OrganizadoresService);
    private readonly confirmationService = inject(ConfirmacionService);
    private readonly dialog = inject(MatDialog);
    private readonly formBuilder = inject(FormBuilder);

    @ViewChild('organizadorModalRef')
    private organizadorModalTemplate!: TemplateRef<unknown>;

    private modalRef?: MatDialogRef<unknown>;

    readonly organizadores = signal<Organizadores[]>([]);
    readonly searchTerm = signal('');
    readonly error = signal('');
    readonly formError = signal('');
    readonly saving = signal(false);

    editingId: number | null = null;

    readonly cargos = [
        { value: 'Coordinador', label: 'Coordinador' },
        { value: 'Instructor', label: 'Instructor' },
        { value: 'Asistente', label: 'Asistente' },
    ];

    //--------------------------------
    // Filtrado de organizadores por nombre
    //--------------------------------
    readonly filteredOrganizadores = computed(() => {
        const term = this.searchTerm();

        return this.organizadores().filter(
            o => o.nombreCompleto.toLowerCase().includes(term) ||
            o.correoElectronico.toLowerCase().includes(term) ||
            o.telefono.toLowerCase().includes(term) ||
            o.cargo.toLowerCase().includes(term)
        );
    });

    //--------------------------------
    // Formulario
    //--------------------------------
    readonly formOrganizador = this.formBuilder.nonNullable.group({
        nombreCompleto: ['', [
            Validators.required,
            Validators.minLength(3),
            Validators.maxLength(90),
            Validators.pattern(/^[\p{L}\p{N}]+(?: +[\p{L}\p{N}]+)*$/u)
        ]],

        correoElectronico: ['', [
            Validators.required,
            Validators.email,
            Validators.maxLength(90)
        ]],

        telefono: ['', [
            Validators.required,
            Validators.pattern(/^[0-9]{10}$/)
        ]],

        cargo: ['', Validators.required],

        fechaIngreso: ['', Validators.required],

        activo: [true]
    });
    
    //--------------------------------
    // Carga de organizadores al iniciar
    //--------------------------------
    ngOnInit(): void {
        this.cargarOrganizadores();
    }

    //--------------------------------
    // Obtener organizadores
    //--------------------------------
    cargarOrganizadores(): void {
        this.organizadoresService.getOrganizadores().subscribe({
            next: organizadores => {
                this.organizadores.set(organizadores);
                this.error.set('');
            },
            error: () => {
                this.error.set('Error al cargar los organizadores. Intente nuevamente más tarde.');
            }
        });
    }

    //--------------------------------
    // Buscar organizadores mediante un criterio
    //--------------------------------
    searchOrganizadores(input: HTMLInputElement): void {
        this.searchTerm.set(input.value.trim().toLowerCase());
    }

    //--------------------------------
    // Abrir formulario para registrar un organizador
    //--------------------------------
    openNewOrganizador(): void {
        this.editingId = null;
        this.formOrganizador.reset();
        this.openOrganizadorModal();
    }

    //--------------------------------
    // Abrir formulario para editar un organizador
    //--------------------------------
    openEditOrganizador(organizador: Organizadores): void {
        if (organizador.id === null) return;

        this.editingId = organizador.id;
        
        this.formOrganizador.reset(organizador);
        this.openOrganizadorModal();
    }

    //--------------------------------
    // Abrir ventana modal
    //--------------------------------
    private openOrganizadorModal(): void {
        this.formError.set('');
        this.modalRef = this.dialog.open(this.organizadorModalTemplate, {
            width: '580px',
            maxWidth: 'calc(100vw - 32px)'
        });
    }

    //--------------------------------
    // Registrar o actualizar un organizador
    //--------------------------------
    saveOrganizador(): void {
        const modalRef = this.modalRef;
        if (!modalRef || this.saving()) return;

        const { nombreCompleto,
            correoElectronico,
            telefono,
            cargo
        } = this.formOrganizador.controls;

        nombreCompleto.setValue(nombreCompleto.value.trim());
        correoElectronico.setValue(correoElectronico.value.trim());
        telefono.setValue(telefono.value.trim());
        cargo.setValue(cargo.value.trim());
        this.formError.set('');

        // Validar el formulario antes de enviar
        if (this.formOrganizador.invalid) {
            this.formOrganizador.markAllAsTouched();
            return;
        }

        const data = this.formOrganizador.getRawValue();
        const id = this.editingId;

        const request = id === null
            ? this.organizadoresService.addOrganizador(data)
            : this.organizadoresService.updateOrganizador({ ...data, id });
        
        this.saving.set(true);
        modalRef.disableClose = true;

        request.subscribe({
            next: (savedOrganizador) => {
                this.organizadores.update(organizadores => {
                    const list = organizadores ?? [];
                    
                    return id === null
                        ? [...list, savedOrganizador]
                        : list.map(o => o.id === id ? savedOrganizador : o);
                });

                this.error.set('');
                this.saving.set(false);
                modalRef.close();
            },
            error: () => {
                this.saving.set(false);
                modalRef.disableClose = false;
                this.formError.set("No se pudo guardar al organizador. Esperar a que el servidor esté activo e intentar nuevamente.");
            }
        });
    }

    //--------------------------------
    // Eliminar un organizador
    //--------------------------------
    deleteOrganizador(organizador: Organizadores): void {
        const id = organizador.id;
        if (id === null) return;

        this.confirmationService.confirmar(
            "Eliminar organizador",
            `¿Está seguro de eliminar al organizador «${organizador.nombreCompleto}»?`
        ).subscribe(confirmed => {
                if (!confirmed) return;

                this.organizadoresService.deleteOrganizador(id).subscribe({
                    next: () => {
                        this.organizadores.update(organizadores =>
                            (organizadores ?? []).filter(o => o.id !== id)
                        );
                        this.error.set('');
                    },
                    error: () => {
                        this.error.set("No se pudo eliminar al organizador. Esperar a que el servidor esté activo e intentar nuevamente.");
                    }
                });
        });
    }
}
