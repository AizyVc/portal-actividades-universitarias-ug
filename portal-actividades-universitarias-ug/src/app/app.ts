import { Component, HostListener, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('portal-actividades-universitarias-ug');

  protected openMenu = signal(false);

  // Cambiar estado del menú
  protected toggleMenu(): void {
    this.openMenu.update(value => !value);
  }

  // Cerrar menú
  protected closeMenu(): void {
    this.openMenu.set(false);
  }

  // Cerrar menú cuando la pantalla se comience a ampliar
  @HostListener('window:resize')
  protected menuResize(): void {
    if (window.innerWidth > 1165) {
      this.closeMenu();
    }
  }

}
