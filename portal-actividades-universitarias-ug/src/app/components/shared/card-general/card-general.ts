import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-card-general',
  imports: [MatCardModule],
  templateUrl: './card-general.html',
  styleUrl: './card-general.css',
})
export class CardGeneral {
  readonly titulo = input.required<string>();
  readonly descripcion = input<string>('');
  readonly imagen = input<string>('');
}