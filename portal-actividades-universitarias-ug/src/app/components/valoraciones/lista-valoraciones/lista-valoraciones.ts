
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValoracionService } from '../../../services/valoracion.service';
import { CardGeneral } from '../../shared/card-general/card-general';
import { AlertaMensaje } from '../../shared/alerta-mensaje/alerta-mensaje';

@Component({
  selector: 'app-lista-valoraciones',
  standalone: true,
  imports: [CommonModule, CardGeneral, AlertaMensaje],
  templateUrl: './lista-valoraciones.html',
  styleUrl: './lista-valoraciones.css',
})
export class ListaValoraciones implements OnInit {

  private readonly valoracionService = inject(ValoracionService);

  readonly valoraciones = this.valoracionService.valoraciones;
  readonly cargando = this.valoracionService.cargando;
  readonly errorServicio = this.valoracionService.errorMensaje;

  ngOnInit(): void {
    this.valoracionService.cargarValoraciones().subscribe({
      error: () => {
        // El servicio administra el mensaje de error.
      },
    });
  }
}
