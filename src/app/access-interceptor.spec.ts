import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { accessInterceptor } from './access-interceptor';

describe('accessInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let router: Router;

  const kohortenUrl = 'https://backend.test/api/kohorte';
  const loginUrl = 'https://backend.test/login';

  // Schickt eine Anfrage ab und lässt das Test-Backend mit einem Status antworten
  function sendeAnfrage(url: string, status: number): void {
    http.get(url).subscribe({ error: () => {} });
    backend.expectOne(url).flush('Antwort', { status, statusText: 'Antwort' });
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([accessInterceptor])),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    });

    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    backend.verify();
  });

  it('leitet bei 401 auf die Kohortenstatistik zu Kein Zugriff weiter', () => {
    sendeAnfrage(kohortenUrl, 401);
    expect(router.navigate).toHaveBeenCalledWith(['/kein-zugriff']);
  });

  it('leitet bei 403 auf die Kohortenstatistik zu Kein Zugriff weiter', () => {
    sendeAnfrage(kohortenUrl + '/1/statistiken', 403);
    expect(router.navigate).toHaveBeenCalledWith(['/kein-zugriff']);
  });

  it('leitet bei anderen Fehlern nicht weiter', () => {
    sendeAnfrage(kohortenUrl, 500);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('ignoriert 401 bei Anfragen außerhalb der Kohortenstatistik', () => {
    sendeAnfrage(loginUrl, 401);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('leitet bei erfolgreicher Antwort nicht weiter', () => {
    http.get(kohortenUrl).subscribe();
    backend.expectOne(kohortenUrl).flush([]);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('gibt den Fehler an den Aufrufer weiter', () => {
    let empfangenerStatus = 0;
    http.get(kohortenUrl).subscribe({
      error: (fehler: HttpErrorResponse) => { empfangenerStatus = fehler.status; }
    });
    backend.expectOne(kohortenUrl).flush('Antwort', { status: 403, statusText: 'Antwort' });
    expect(empfangenerStatus).toBe(403);
  });
});