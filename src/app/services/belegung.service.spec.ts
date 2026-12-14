import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { BelegungService } from './belegung.service';

describe('BelegungService', () => {
  let service: BelegungService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(BelegungService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});