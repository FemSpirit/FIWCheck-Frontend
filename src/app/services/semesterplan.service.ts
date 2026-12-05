import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { Modul, SemesterInfo } from '../semesterplan/semesterplan';
import { AuthService } from '../shared/auth.service';

// Verwaltet die persönlichen Semester und eingeplanten Module
// als gemeinsame Datenquelle 
// für Semesterplan und Statistik

@Injectable({
  providedIn: 'root'
})
export class SemesterplanService {

  personalSemesterListe: SemesterInfo[] = [];

  personalGeplanteModuleMap: {
    [semester: number]: Modul[]
  } = {};

  constructor(authService: AuthService) {

    // Persönliche Daten bei einem Anmeldewechsel zurücksetzen
    authService.loggedInChange
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.resetSemesterplan();
      });
  }

  //Setzt die persönliche Semesterplanung zurück
  private resetSemesterplan(): void {
    this.personalSemesterListe = [];
    this.personalGeplanteModuleMap = {};
  }
}