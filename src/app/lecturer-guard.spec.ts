import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter
} from '@angular/router';
import { lecturerGuard } from './lecturer-guard';

// Baut ein Test-Token, wie es das Backend ausstellen würde (ohne echte Signatur)
function erstelleToken(rolle: string, ablauf: number): string {
  const kodiere = (daten: object) =>
    btoa(JSON.stringify(daten))
      .replaceAll('=', '')
      .replaceAll('+', '-')
      .replaceAll('/', '_');

  return kodiere({ alg: 'none', typ: 'JWT' }) + '.' +
    kodiere({ userId: 1, role: rolle, exp: ablauf }) + '.x';
}

describe('lecturerGuard', () => {
  const inEinerStunde = Math.floor(Date.now() / 1000) + 3600;

  // Führt den Guard aus und gibt sein Ergebnis zurück
  function fuehreGuardAus() {
    return TestBed.runInInjectionContext(() =>
      lecturerGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );
  }

  // Wandelt eine Weiterleitung in den Pfad als Text um
  function zielpfad(ergebnis: unknown): string {
    return TestBed.inject(Router).serializeUrl(ergebnis as UrlTree);
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([])]
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('lässt eine angemeldete Lehrende durch', () => {
    localStorage.setItem('token', erstelleToken('lecturer', inEinerStunde));
    expect(fuehreGuardAus()).toBe(true);
  });

  it('leitet eine studierende Person zu Kein Zugriff weiter', () => {
    localStorage.setItem('token', erstelleToken('student', inEinerStunde));
    expect(zielpfad(fuehreGuardAus())).toBe('/kein-zugriff');
  });

  it('leitet ohne Anmeldung zum Login weiter', () => {
    expect(zielpfad(fuehreGuardAus())).toBe('/login');
  });
});