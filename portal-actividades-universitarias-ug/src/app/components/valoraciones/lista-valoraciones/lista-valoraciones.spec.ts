import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListaValoraciones } from './lista-valoraciones';

describe('ListaValoraciones', () => {
  let component: ListaValoraciones;
  let fixture: ComponentFixture<ListaValoraciones>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaValoraciones],
    }).compileComponents();

    fixture = TestBed.createComponent(ListaValoraciones);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
