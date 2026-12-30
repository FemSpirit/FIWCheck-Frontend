import { TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { ProfessorenAnlegen } from './professoren_anlegen';

describe('ProfessorenAnlegen', () => {
  let geschlossen: unknown[];

  function erstellen() {
    geschlossen = [];
    TestBed.configureTestingModule({
      providers: [
        { provide: MatDialogRef, useValue: { close: (w: unknown) => geschlossen.push(w) } },
      ],
    });
    return TestBed.createComponent(ProfessorenAnlegen).componentInstance;
  }

  it('speichert nicht mit fremder Domain', () => {
    const komponente = erstellen();
    komponente.form.setValue({ vorname: 'Eva', nachname: 'Test', email: 'eva@gmail.com' });
    komponente.speichern();
    expect(geschlossen.length).toBe(0);
  });

  it('meldet eine doppelte E-Mail', () => {
    const komponente = erstellen();
    komponente.form.setValue({ vorname: 'Anja', nachname: 'Reuter', email: 'a.reuter@htw-berlin.de' });
    komponente.speichern();
    expect(komponente.fehler()).toContain('bereits registriert');
  });
});