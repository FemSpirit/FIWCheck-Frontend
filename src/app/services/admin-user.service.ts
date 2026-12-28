import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Benutzerkonto } from '../shared/benutzerkonto';

@Injectable({ providedIn: 'root' })
export class AdminUserService {
  // Mock-Daten, werden später durch HttpClient-Aufrufe ersetzt
  private readonly benutzer: Benutzerkonto[] = [
    { userId: 1, vorname: 'Anja', nachname: 'Reuter', email: 'a.reuter@htw-berlin.de', role: 'lecturer', active: true },
    { userId: 2, vorname: 'Birgit', nachname: 'Lindner', email: 'b.lindner@htw-berlin.de', role: 'lecturer', active: true },
    { userId: 3, vorname: 'Thomas', nachname: 'Weber', email: 't.weber@htw-berlin.de', role: 'lecturer', active: false },
    { userId: 4, vorname: 'Mia', nachname: 'Beispiel', email: 'mia.beispiel@student.htw-berlin.de', role: 'student', active: true },
    { userId: 5, vorname: 'Lea', nachname: 'Muster', email: 'lea.muster@student.htw-berlin.de', role: 'student', active: true },
  ];

  getBenutzer(): Observable<Benutzerkonto[]> {
    return of(this.benutzer);
  }
}