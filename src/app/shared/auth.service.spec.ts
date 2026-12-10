import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';

// Baut ein Test-Token, wie es das Backend ausstellen würde (ohne echte Signatur)
function erstelleToken(rolle: string, ablauf: number): string {
  const kodiere = (daten: object) =>
    btoa(JSON.stringify(daten))
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

  return kodiere({ alg: 'none', typ: 'JWT' }) + '.' +
    kodiere({ userId: 1, role: rolle, exp: ablauf }) + '.x';
}

describe('AuthService Rollenprüfung', () => {
  let service: AuthService;
  const inEinerStunde = Math.floor(Date.now() / 1000) + 3600;
  const vorEinerStunde = Math.floor(Date.now() / 1000) - 3600;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('erkennt eine angemeldete Lehrende', () => {
    localStorage.setItem('token', erstelleToken('lecturer', inEinerStunde));
    expect(service.istLehrende()).toBe(true);
    expect(service.istStudierende()).toBe(false);
  });

  it('erkennt eine angemeldete studierende Person', () => {
    localStorage.setItem('token', erstelleToken('student', inEinerStunde));
    expect(service.istLehrende()).toBe(false);
    expect(service.istStudierende()).toBe(true);
  });

  it('liefert ohne Anmeldung false', () => {
    expect(service.istLehrende()).toBe(false);
    expect(service.istStudierende()).toBe(false);
  });

  it('liefert bei abgelaufenem Token false', () => {
    localStorage.setItem('token', erstelleToken('lecturer', vorEinerStunde));
    expect(service.istLehrende()).toBe(false);
    expect(service.istStudierende()).toBe(false);
  });

  it('liefert bei ungültigem Token false', () => {
    localStorage.setItem('token', 'kein-gueltiges-token');
    expect(service.istLehrende()).toBe(false);
  });
});