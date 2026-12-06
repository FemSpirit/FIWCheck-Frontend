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
      modul_nummer: 'b11',
      stupo: 2024,
      bezeichnung: 'Programmieren 1',
      ects: 6,
      angebotssemester: 'wise',
      empfohlenes_semester: 1,
      empfohlenessemester_tz: 1,
    },
    {
      modul_nummer: 'b12',
      stupo: 2024,
      bezeichnung: 'Rechnerarchitektur/Betriebssysteme',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 1,
      empfohlenessemester_tz: 1,
    },
    {
      modul_nummer: 'b13',
      stupo: 2024,
      bezeichnung: 'Grundlegende Konzepte der Informatik',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 1,
      empfohlenessemester_tz: 1,
    },
    {
      modul_nummer: 'b14',
      stupo: 2024,
      bezeichnung: 'BWL 1: Grundlagen der BWL',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 1,
      empfohlenessemester_tz: 1,
    },
    {
      modul_nummer: 'b15',
      stupo: 2024,
      bezeichnung: 'Mathematik 1',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 1,
      empfohlenessemester_tz: 1,
    },
    {
      modul_nummer: 'b16',
      stupo: 2024,
      bezeichnung: 'Fremdsprache 1',
      ects: 4,
      angebotssemester: 'wise',
      empfohlenes_semester: 1,
      empfohlenessemester_tz: 3,
    },

    {
      modul_nummer: 'b21',
      stupo: 2024,
      bezeichnung: 'Programmieren 2',
      ects: 5,
      angebotssemester: 'sose',
      empfohlenes_semester: 2,
      empfohlenessemester_tz: 2,
    },
    {
      modul_nummer: 'b22',
      stupo: 2024,
      bezeichnung: 'Mathematik 2',
      ects: 6,
      angebotssemester: 'sose',
      empfohlenes_semester: 2,
      empfohlenessemester_tz: 4,
    },
    {
      modul_nummer: 'b23',
      stupo: 2024,
      bezeichnung: 'Software-Engineering 1',
      ects: 5,
      angebotssemester: 'sose',
      empfohlenes_semester: 2,
      empfohlenessemester_tz: 2,
    },
    {
      modul_nummer: 'b24',
      stupo: 2024,
      bezeichnung: 'Webtechnologien',
      ects: 5,
      angebotssemester: 'sose',
      empfohlenes_semester: 2,
      empfohlenessemester_tz: 2,
    },
    {
      modul_nummer: 'b25',
      stupo: 2024,
      bezeichnung: 'BWL 2: Rechnungswesen',
      ects: 5,
      angebotssemester: 'sose',
      empfohlenes_semester: 2,
      empfohlenessemester_tz: 2,
    },
    {
      modul_nummer: 'b26',
      stupo: 2024,
      bezeichnung: 'Fremdsprache 2',
      ects: 4,
      angebotssemester: 'sose',
      empfohlenes_semester: 2,
      empfohlenessemester_tz: 4,
    },

    {
      modul_nummer: 'b31',
      stupo: 2024,
      bezeichnung: 'Data Science',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 3,
      empfohlenessemester_tz: 5,
    },
    {
      modul_nummer: 'b32',
      stupo: 2024,
      bezeichnung: 'Software-Engineering 2',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 3,
      empfohlenessemester_tz: 3,
    },
    {
      modul_nummer: 'b33',
      stupo: 2024,
      bezeichnung: 'Datenbanksysteme',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 3,
      empfohlenessemester_tz: 3,
    },

    {
      modul_nummer: 'b34',
      stupo: 2024,
      bezeichnung: 'Softwareentwicklungsprojekt',
      ects: 10,
      angebotssemester: 'wise',
      empfohlenes_semester: 3,
      empfohlenessemester_tz: 5,
    },

    /* {
      modul_nummer: 'b34.1',
      stupo: 2024,
      bezeichnung: 'Softwareentwicklungsprojekt',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 3,
      empfohlenessemester_tz: 5,
    },

    {
      modul_nummer: 'b34.2',
      stupo: 2024,
      bezeichnung: 'Arbeitswelt IT',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 3,
      empfohlenessemester_tz: 5,
    }, */

    {
      modul_nummer: 'b35',
      stupo: 2024,
      bezeichnung: 'Projektmanagement',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 3,
      empfohlenessemester_tz: 5,
    },
    /* {
      modul_nummer: 'b35.1',
      stupo: 2024,
      bezeichnung: 'Agiles Projektmanagement',
      ects: 2.5,
      angebotssemester: 'wise',
      empfohlenes_semester: 3,
      empfohlenessemester_tz: 5,
    },
    {
      modul_nummer: 'b35.2',
      stupo: 2024,
      bezeichnung: 'Konfliktmanagement und Mediation',
      ects: 2.5,
      angebotssemester: 'wise',
      empfohlenes_semester: 3,
      empfohlenessemester_tz: 5,
    }, */

    {
      modul_nummer: 'b41',
      stupo: 2024,
      bezeichnung: 'Wahlpflichtmodul (Wirtschafts-) Informatik 1',
      ects: 5,
      angebotssemester: 'sose',
      empfohlenes_semester: 4,
      empfohlenessemester_tz: 4,
    },
    {
      modul_nummer: 'b42',
      stupo: 2024,
      bezeichnung: 'Wissenschafliches Schreiben',
      ects: 5,
      angebotssemester: 'sose',
      empfohlenes_semester: 4,
      empfohlenessemester_tz: 8,
    },
    {
      modul_nummer: 'b43',
      stupo: 2024,
      bezeichnung: 'Fachpraktikum',
      ects: 20,
      angebotssemester: 'sose',
      empfohlenes_semester: 4,
      empfohlenessemester_tz: 6,
    },

    {
      modul_nummer: 'b51',
      stupo: 2024,
      bezeichnung: 'Human Computer Interaction',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 5,
      empfohlenessemester_tz: 7,
    },
    {
      modul_nummer: 'b52',
      stupo: 2024,
      bezeichnung: 'Verteilte Systeme',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 5,
      empfohlenessemester_tz: 9,
    },
    {
      modul_nummer: 'b53',
      stupo: 2024,
      bezeichnung: 'Datenschutz und Datensicherheit',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 5,
      empfohlenessemester_tz: 7,
    },
    {
      modul_nummer: 'b54',
      stupo: 2024,
      bezeichnung: 'Wahlpflichtmodul (Wirtschafts-) Informatik 2',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 5,
      empfohlenessemester_tz: 7,
    },
    {
      modul_nummer: 'b55',
      stupo: 2024,
      bezeichnung: 'Informatik und Gesellschaft',
      ects: 5,
      angebotssemester: 'wise',
      empfohlenes_semester: 5,
      empfohlenessemester_tz: 7,
    },
    {
      modul_nummer: 'b56',
      stupo: 2024,
      bezeichnung: 'Projekte in der Wirtschaft',
      ects: 6,
      angebotssemester: 'wise',
      empfohlenes_semester: 5,
      empfohlenessemester_tz: 9,
    },

    {
      modul_nummer: 'b61',
      stupo: 2024,
      bezeichnung: 'Modellierung von Informationssystemen',
      ects: 5,
      angebotssemester: 'sose',
      empfohlenes_semester: 6,
      empfohlenessemester_tz: 8,
    },
    {
      modul_nummer: 'b62',
      stupo: 2024,
      bezeichnung: 'BWL 3: Berufspraxis IT-Wirtschaft',
      ects: 5,
      angebotssemester: 'sose',
      empfohlenes_semester: 6,
      empfohlenessemester_tz: 8,
    },
    {
      modul_nummer: 'b63',
      stupo: 2024,
      bezeichnung: 'AWE-Modul 1',
      ects: 2,
      angebotssemester: 'sose',
      empfohlenes_semester: 6,
      empfohlenessemester_tz: 4,
    },
    {
      modul_nummer: 'b64',
      stupo: 2024,
      bezeichnung: 'AWE-Modul 2',
      ects: 2,
      angebotssemester: 'sose',
      empfohlenes_semester: 6,
      empfohlenessemester_tz: 8,
    },
    {
      modul_nummer: 'b65',
      stupo: 2024,
      bezeichnung: 'Bachelorseminar und Abschlusskolloquium',
      ects: 1.5, //ursprünglich 3 LP aber Bachelorseminiar und Abschlusskolloquium werden zusammengelegt, daher nur 1,5 LP
      angebotssemester: 'sose',
      empfohlenes_semester: 6,
      empfohlenessemester_tz: 10,
    },
    {
      modul_nummer: 'b65.1',
      stupo: 2024,
      bezeichnung: 'Bachelorseminar',
      ects: 1.5,
      angebotssemester: 'sose',
      empfohlenes_semester: 6,
      empfohlenessemester_tz: 10,
    },
    {
      modul_nummer: 'b66',
      stupo: 2024,
      bezeichnung: 'Bachelorarbeit',
      ects: 12,
      angebotssemester: 'sose',
      empfohlenes_semester: 6,
      empfohlenessemester_tz: 10,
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