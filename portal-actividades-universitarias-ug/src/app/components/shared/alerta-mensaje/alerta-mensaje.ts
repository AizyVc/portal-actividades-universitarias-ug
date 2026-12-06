import { Component, input, output } from '@angular/core';

export type TipoAlerta = 'exito' | 'error' | 'info';

@Component({
  selector: 'app-alerta-mensaje',
  standalone: true,
  templateUrl: './alerta-mensaje.html',
  styleUrl: './alerta-mensaje.css',
})
export class AlertaMensaje {
  readonly tipo = input<TipoAlerta>('info');
  readonly mensaje = input.required<string>();
  readonly cerrable = input<boolean>(true);
  readonly cerrar = output<void>();
}