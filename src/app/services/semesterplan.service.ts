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

 // Vollständige Modulliste
  // Diese Liste enthält alle Module, die in der StuPO definiert sind, und dient als Basis für die persönliche Planung, solange die DB nicht befüllt ist
  readonly alleModuleBasis: Modul[] = [ //solange DB noch nicht läuft //readonly verhindert, dass die Daten während der Laufzeit versehentlich verändert werden
    {
      modulId: 1,
      modulnummer: 'b11',
      stupo: 2024,
      modulBezeichnung: 'Programmieren 1',
      ects: 6,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 1,
    },
    {
      modulId: 2,
      modulnummer: 'b12',
      stupo: 2024,
      modulBezeichnung: 'Rechnerarchitektur/Betriebssysteme',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 1,
    },
    {
      modulId: 3,
      modulnummer: 'b13',
      stupo: 2024,
      modulBezeichnung: 'Grundlegende Konzepte der Informatik',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 1,
    },
    {
      modulId: 4,
      modulnummer: 'b14',
      stupo: 2024,
      modulBezeichnung: 'BWL 1: Grundlagen der BWL',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 1,
    },
    {
      modulId: 5,
      modulnummer: 'b15',
      stupo: 2024,
      modulBezeichnung: 'Mathematik 1',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 1,
    },
    {
      modulId: 6,
      modulnummer: 'b16',
      stupo: 2024,
      modulBezeichnung: 'Fremdsprache 1',
      ects: 4,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 3,
    },

    {
      modulId: 7,
      modulnummer: 'b21',
      stupo: 2024,
      modulBezeichnung: 'Programmieren 2',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 2,
    },
    {
      modulId: 8,
      modulnummer: 'b22',
      stupo: 2024,
      modulBezeichnung: 'Mathematik 2',
      ects: 6,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 4,
    },
    {
      modulId: 9,
      modulnummer: 'b23',
      stupo: 2024,
      modulBezeichnung: 'Software-Engineering 1',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 2,
    },
    {
      modulId: 10,
      modulnummer: 'b24',
      stupo: 2024,
      modulBezeichnung: 'Webtechnologien',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 2,
    },
    {
      modulId: 11,
      modulnummer: 'b25',
      stupo: 2024,
      modulBezeichnung: 'BWL 2: Rechnungswesen',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 2,
    },
    {
      modulId: 12,
      modulnummer: 'b26',
      stupo: 2024,
      modulBezeichnung: 'Fremdsprache 2',
      ects: 4,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 4,
    },

    {
      modulId: 13,
      modulnummer: 'b31',
      stupo: 2024,
      modulBezeichnung: 'Data Science',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    },
    {
      modulId: 14,
      modulnummer: 'b32',
      stupo: 2024,
      modulBezeichnung: 'Software-Engineering 2',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 3,
    },
    {
      modulId: 15,
      modulnummer: 'b33',
      stupo: 2024,
      modulBezeichnung: 'Datenbanksysteme',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 3,
    },

    {
      modulId: 16,
      modulnummer: 'b34',
      stupo: 2024,
      modulBezeichnung: 'Softwareentwicklungsprojekt',
      ects: 10,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    },

    /* {
      modulnummer: 'b34.1',
      stupo: 2024,
      modulBezeichnung: 'Softwareentwicklungsprojekt',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    },

    {
      modulnummer: 'b34.2',
      stupo: 2024,
      modulBezeichnung: 'Arbeitswelt IT',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    }, */

    {
      modulId: 17,
      modulnummer: 'b35',
      stupo: 2024,
      modulBezeichnung: 'Projektmanagement',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    },
    /* {
      modulnummer: 'b35.1',
      stupo: 2024,
      modulBezeichnung: 'Agiles Projektmanagement',
      ects: 2.5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    },
    {
      modulnummer: 'b35.2',
      stupo: 2024,
      modulBezeichnung: 'Konfliktmanagement und Mediation',
      ects: 2.5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    }, */

    {
      modulId: 18,
      modulnummer: 'b41',
      stupo: 2024,
      modulBezeichnung: 'Wahlpflichtmodul (Wirtschafts-) Informatik 1',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 4,
      empfohlenesSemester_tz: 4,
    },
    {
      modulId: 19,
      modulnummer: 'b42',
      stupo: 2024,
      modulBezeichnung: 'Wissenschafliches Schreiben',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 4,
      empfohlenesSemester_tz: 8,
    },
    {
      modulId: 20,
      modulnummer: 'b43',
      stupo: 2024,
      modulBezeichnung: 'Fachpraktikum',
      ects: 20,
      angebotsSemester: 'sose',
      empfohlenesSemester: 4,
      empfohlenesSemester_tz: 6,
    },

    {
      modulId: 21,
      modulnummer: 'b51',
      stupo: 2024,
      modulBezeichnung: 'Human Computer Interaction',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz : 7,
    },
    {
      modulId: 22,
      modulnummer: 'b52',
      stupo: 2024,
      modulBezeichnung: 'Verteilte Systeme',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz: 9,
    },
    {
      modulId: 23,
      modulnummer: 'b53',
      stupo: 2024,
      modulBezeichnung: 'Datenschutz und Datensicherheit',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz: 7,
    },
    {
      modulId: 24,
      modulnummer: 'b54',
      stupo: 2024,
      modulBezeichnung: 'Wahlpflichtmodul (Wirtschafts-) Informatik 2',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz: 7,
    },
    {
      modulId: 25,
      modulnummer: 'b55',
      stupo: 2024,
      modulBezeichnung: 'Informatik und Gesellschaft',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz: 7,
    },
    {
      modulId: 26,
      modulnummer: 'b56',
      stupo: 2024,
      modulBezeichnung: 'Projekte in der Wirtschaft',
      ects: 6,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz: 9,
    },

    {
      modulId: 27,
      modulnummer: 'b61',
      stupo: 2024,
      modulBezeichnung: 'Modellierung von Informationssystemen',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 8,
    },
    {
      modulId: 28,
      modulnummer: 'b62',
      stupo: 2024,
      modulBezeichnung: 'BWL 3: Berufspraxis IT-Wirtschaft',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 8,
    },
    {
      modulId: 29,
      modulnummer: 'b63',
      stupo: 2024,
      modulBezeichnung: 'AWE-Modul 1',
      ects: 2,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 4,
    },
    {
      modulId: 30,
      modulnummer: 'b64',
      stupo: 2024,
      modulBezeichnung: 'AWE-Modul 2',
      ects: 2,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 8,
    },
    {
      modulId: 31,
      modulnummer: 'b65',
      stupo: 2024,
      modulBezeichnung: 'Bachelorseminar und Abschlusskolloquium',
      ects: 1.5, //ursprünglich 3 LP aber Bachelorseminiar und Abschlusskolloquium werden zusammengelegt, daher nur 1,5 LP
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 10,
    },
    {
      modulId: 32,
      modulnummer: 'b65.1',
      stupo: 2024,
      modulBezeichnung: 'Bachelorseminar',
      ects: 1.5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 10,
    },
    {
      modulId: 33,
      modulnummer: 'b66',
      stupo: 2024,
      modulBezeichnung: 'Bachelorarbeit',
      ects: 12,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 10,
    },
  ];

 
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