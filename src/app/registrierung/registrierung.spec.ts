import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Registrierung } from './registrierung';

describe('Registrierung', () => {
  let component: Registrierung;
  let fixture: ComponentFixture<Registrierung>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Registrierung],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Registrierung);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    vi.spyOn(component, 'openDialog').mockImplementation(() => {});
    await fixture.whenStable();
  });

  afterEach(() => {
    httpMock.verify();
  });

  // Füllt das Formular mit gültigen Beispieldaten für die gewählte Rolle
  function fuelleFormular(rolle: string): void {
    component.registerForm.patchValue({
      role: rolle,
      username: 'test_nutzer',
      email: rolle === 'student' ? 'max@student.htw-berlin.de' : 'prof@htw-berlin.de',
      password: 'testpasswort1',
      password2: 'testpasswort1'
    });
  }

  // Schickt die Registrierung als Lehrende ab und liefert die abgefangene Anfrage
  function sendeAnfrage(): TestRequest {
    fuelleFormular('lecturer');
    component.onSubmit();
    return httpMock.expectOne((r) => r.url.endsWith('/api/user/register'));
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ist bei leeren Feldern ungültig', () => {
    expect(component.valid()).toBe(false);
  });

  it('verlangt bei der Rolle student die Studieninformationen', () => {
    const controls = component.registerForm.controls;

    controls.role.setValue('student');

    expect(component.isStudent()).toBe(true);
    expect(controls.stupoId.hasError('required')).toBe(true);
    expect(controls.vollzeit.hasError('required')).toBe(true);
    expect(controls.startsemester.hasError('required')).toBe(true);
  });

  it('verlangt bei der Rolle lecturer keine Studieninformationen', () => {
    const controls = component.registerForm.controls;

    controls.role.setValue('lecturer');

    expect(component.isStudent()).toBe(false);
    expect(controls.stupoId.hasError('required')).toBe(false);
    expect(controls.vollzeit.hasError('required')).toBe(false);
    expect(controls.startsemester.hasError('required')).toBe(false);
  });

  it('leert die Studieninformationen beim Wechsel von student zu lecturer', () => {
    const controls = component.registerForm.controls;

    controls.role.setValue('student');
    controls.stupoId.setValue(1);
    controls.startsemester.setValue('WiSe 2024/25');
    controls.vollzeit.setValue(true);

    controls.role.setValue('lecturer');

    expect(controls.stupoId.value).toBeNull();
    expect(controls.startsemester.value).toBeNull();
    expect(controls.vollzeit.value).toBeNull();
  });

  it('akzeptiert eine Studierenden-Adresse mit Groß- und Kleinbuchstaben', () => {
    const email = component.registerForm.controls.email;

    email.setValue('Max@Student.HTW-Berlin.de');

    expect(email.hasError('pattern')).toBe(false);
    expect(email.hasError('email')).toBe(false);
  });

  it('akzeptiert eine Lehrenden-Adresse mit Großbuchstaben', () => {
    const email = component.registerForm.controls.email;

    email.setValue('Prof@HTW-Berlin.de');

    expect(email.hasError('pattern')).toBe(false);
    expect(email.hasError('email')).toBe(false);
  });

  it('lehnt eine Adresse mit fremder Domain ab', () => {
    const email = component.registerForm.controls.email;

    email.setValue('max@gmail.com');

    expect(email.hasError('pattern')).toBe(true);
  });

  it('lehnt eine Adresse ab, die nur ähnlich wie die HTW-Domain aussieht', () => {
    const email = component.registerForm.controls.email;

    email.setValue('max@htwXberlin.de');

    expect(email.hasError('pattern')).toBe(true);
  });

  it('sendet für Lehrende keine Studieninformationen', () => {
    fuelleFormular('lecturer');

    component.onSubmit();

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/user/register'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      username: 'test_nutzer',
      password: 'testpasswort1',
      email: 'prof@htw-berlin.de',
      role: 'lecturer'
    });
    req.flush({ username: 'test_nutzer' });
  });

  it('sendet für Studierende die Studieninformationen mit', () => {
    fuelleFormular('student');
    component.registerForm.patchValue({
      stupoId: 1,
      startsemester: 'WiSe 2024/25',
      vollzeit: true
    });

    component.onSubmit();

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/user/register'));
    expect(req.request.body).toEqual({
      username: 'test_nutzer',
      password: 'testpasswort1',
      email: 'max@student.htw-berlin.de',
      role: 'student',
      stupoId: 1,
      startsemester: 'WiSe 2024/25',
      vollzeit: true
    });
    req.flush({ username: 'test_nutzer' });
  });

  it('sendet nichts, wenn das Formular ungültig ist', () => {
    component.onSubmit();

    httpMock.expectNone((r) => r.url.endsWith('/api/user/register'));
  });

  it('zeigt bei Erfolg den Erfolgs-Dialog', () => {
    const req = sendeAnfrage();

    req.flush({ username: 'test_nutzer' });

    expect(component.openDialog).toHaveBeenCalledWith({
      headline: 'Erfolg',
      info: 'User test_nutzer registriert!'
    });
  });

  it('zeigt bei Status 409 den Hinweis, dass die E-Mail schon existiert', () => {
    const req = sendeAnfrage();

    req.flush({}, { status: 409, statusText: 'Conflict' });

    expect(component.openDialog).toHaveBeenCalledWith({
      headline: 'Fehler',
      info: 'Diese E-Mail existiert bereits, bitte wähle eine andere'
    });
  });

  it('zeigt bei Status 400 ohne Feldfehler den allgemeinen Fehler-Dialog', () => {
    const req = sendeAnfrage();

    req.flush({}, { status: 400, statusText: 'Bad Request' });

    expect(component.openDialog).toHaveBeenCalledWith({
      headline: 'Fehler',
      info: 'Die Eingaben wurden vom Server abgelehnt. Bitte prüfe sie.'
    });
  });

  it('markiert bei Status 400 mit E-Mail-Fehler das E-Mail-Feld', () => {
    const req = sendeAnfrage();

    req.flush({ email: 'Bitte gib eine gültige E-Mail-Adresse ein.' }, { status: 400, statusText: 'Bad Request' });

    expect(component.registerForm.controls.email.hasError('serverError')).toBe(true);
    expect(component.openDialog).not.toHaveBeenCalled();
  });

  it('zeigt bei nicht erreichbarem Server den passenden Dialog', () => {
    const req = sendeAnfrage();

    req.error(new ProgressEvent('error'));

    expect(component.openDialog).toHaveBeenCalledWith({
      headline: 'Server nicht erreichbar',
      info: 'Das Backend antwortet nicht. Bitte versuche es später noch einmal.'
    });
  });
});