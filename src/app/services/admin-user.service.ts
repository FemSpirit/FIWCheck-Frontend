import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Benutzerkonto, ProfessorenDaten } from '../shared/benutzerkonto';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AdminUserService {
  // Mock-Daten, werden später durch HttpClient-Aufrufe ersetzt

  private benutzer: Benutzerkonto[] = [
    { userId: 1, vorname: 'Anja', nachname: 'Reuter', email: 'a.reuter@htw-berlin.de', role: 'lecturer', active: true },
    { userId: 2, vorname: 'Birgit', nachname: 'Lindner', email: 'b.lindner@htw-berlin.de', role: 'lecturer', active: true },
    { userId: 3, vorname: 'Thomas', nachname: 'Weber', email: 't.weber@htw-berlin.de', role: 'lecturer', active: false },
    { userId: 4, vorname: 'Mia', nachname: 'Baum', email: 'mia.baum@student.htw-berlin.de', role: 'student', active: true },
    { userId: 5, vorname: 'Lea', nachname: 'Muster', email: 'lea.muster@student.htw-berlin.de', role: 'student', active: true },
  ];

  getBenutzer(): Observable<Benutzerkonto[]> {

    return of([...this.benutzer]);

  }
  professorAnlegen(daten: ProfessorenDaten): Observable<void> {
    const sauber = this.bereinigen(daten);
    if (this.emailVergeben(sauber.email)) {
      return this.konflikt();
    }
    const userId = Math.max(0, ...this.benutzer.map((k) => k.userId)) + 1;
    // active: false wie im Backend (noch kein Passwort gesetzt)

    this.benutzer = [...this.benutzer, { ...sauber, userId, role: 'lecturer', active: false }];
    return of(undefined);

  }

   setAktiv(userId: number, active: boolean): Observable<void> {
    this.benutzer = this.benutzer.map((k) => (k.userId === userId ? { ...k, active } : k));

    return of(undefined);
  }

  professorBearbeiten(userId: number, daten: ProfessorenDaten): Observable<void> {
  const sauber = this.bereinigen(daten);
  if (this.emailVergeben(sauber.email, userId)) {
    return this.konflikt();
  }
  
  this.benutzer = this.benutzer.map((k) => (k.userId === userId ? { ...k, ...sauber } : k));
  return of(undefined);
}

 setAktiv(userId: number, active: boolean): Observable<void> {
    this.benutzer = this.benutzer.map((k) => (k.userId === userId ? { ...k, active } : k));
    return of(undefined);
  }

  private bereinigen(daten: ProfessorenDaten): ProfessorenDaten {
    return {
      vorname: daten.vorname.trim(),
      nachname: daten.nachname.trim(),
      email: daten.email.trim().toLowerCase(),
    };
  }

private emailVergeben(email: string, eigeneId?: number): boolean {
  return this.benutzer.some((k) => k.email === email && k.userId !== eigeneId);
} 

  private konflikt(): Observable<never> {
    return throwError(() => new HttpErrorResponse({ status: 409 }));
  }
}