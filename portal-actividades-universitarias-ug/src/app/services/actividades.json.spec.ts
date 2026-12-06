import { TestBed } from '@angular/core/testing';
import { ActividadesJson } from './actividades.json';

describe('ActividadesJson', () => {
  let service: ActividadesJson;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ActividadesJson);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
