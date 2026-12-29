import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter
} from '@angular/router';
import { guestGuard } from './guest-guard';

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

describe('guestGuard', () => {
  const inEinerStunde = Math.floor(Date.now() / 1000) + 3600;
  const vorEinerStunde = Math.floor(Date.now() / 1000) - 3600;

  // Führt den Guard aus und gibt sein Ergebnis zurück
  function fuehreGuardAus() {
    return TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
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

  it('lässt nicht angemeldete Gäste durch', () => {
    expect(fuehreGuardAus()).toBe(true);
  });

  it('lässt Gäste mit abgelaufenem Token durch', () => {
    localStorage.setItem('token', erstelleToken('student', vorEinerStunde));
    expect(fuehreGuardAus()).toBe(true);
  });

it('leitet eine angemeldete studierende Person zur geschützten Startseite weiter', () => {
    localStorage.setItem('token', erstelleToken('student', inEinerStunde));
    expect(zielpfad(fuehreGuardAus())).toBe('/gesch-startseite');
  });
  it('leitet eine angemeldete studierende Person zur geschützten Startseite weiter', () => {
  localStorage.setItem('token', erstelleToken('student', inEinerStunde));
  expect(zielpfad(fuehreGuardAus())).toBe('/gesch-startseite');
});

  it('leitet eine angemeldete Lehrende zur Prof-Statistik weiter', () => {
    localStorage.setItem('token', erstelleToken('lecturer', inEinerStunde));
    expect(zielpfad(fuehreGuardAus())).toBe('/statistikprof');
  });
});