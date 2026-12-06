import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertaMensaje } from './alerta-mensaje';

describe('AlertaMensaje', () => {
  let component: AlertaMensaje;
  let fixture: ComponentFixture<AlertaMensaje>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertaMensaje],
    }).compileComponents();

    fixture = TestBed.createComponent(AlertaMensaje);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
