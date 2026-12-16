import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import type { Modul, SemesterInfo } from '../semesterplan/semesterplan';
import { AuthService } from '../shared/auth.service';

export interface BelegungResponse {
  belegungId: number;
  modulId: number;
  modulnummer: string;
  modulName: string;
  ects: number;
  status: string;
  teilnote: number | null;
  versuchsnummer: number | null;
  gesamtnotenrelevant: boolean;
}

export interface SemesterplanResponse {
  semesterplanId: number;
  semester: number;
  studentId: number;
  belegungen: BelegungResponse[];
}

@Injectable({
  providedIn: 'root',
})
export class SemesterplanService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/api/semesterplan`;

  // Vollständige Modulliste
  // Diese Liste enthält alle Module, die in der StuPO definiert sind, und dient als Basis für die persönliche Planung, solange die DB nicht befüllt ist
  readonly alleModuleBasis: Modul[] = [
    //solange DB noch nicht läuft //readonly verhindert, dass die Daten während der Laufzeit versehentlich verändert werden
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
      empfohlenesSemester_tz: 7,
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
      ects: 3, // vorerst auf 3 ECTS geändert damit es zu dem BE passt
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 10,
    },
    /*{
      modulId: 32,
      modulnummer: 'b65.1',
      stupo: 2024,
      modulBezeichnung: 'Bachelorseminar',
      ects: 1.5, //ursprünglich 3 LP aber Bachelorseminiar und Abschlusskolloquium werden zusammengelegt, daher nur 1,5 LP
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 10,
    },
    */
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
  personalGeplanteModuleMap: { [semester: number]: Modul[] } = {};

  private savedSemesterListe: SemesterInfo[] = [];
  private savedGeplanteModuleMap: { [semester: number]: Modul[] } = {};

  constructor(authService: AuthService) {
    authService.loggedInChange.pipe(takeUntilDestroyed()).subscribe(() => {
      this.resetSemesterplan();
    });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    return new HttpHeaders({
      Authorization: `Bearer ${token ?? ''}`,
    });
  }

  // GET /api/semesterplan - Alle Semesterpläne des Studenten abrufen
  getSemesterplan(): Observable<SemesterplanResponse[]> {
    return this.http.get<SemesterplanResponse[]>(this.baseUrl, {
      headers: this.getAuthHeaders(),
    });
  }

  // GET /api/semesterplan/:semesterplanId - Einzelnen Semesterplan abrufen
  getSemesterplanById(semesterplanId: number): Observable<SemesterplanResponse> {
    return this.http.get<SemesterplanResponse>(`${this.baseUrl}/${semesterplanId}`, {
      headers: this.getAuthHeaders(),
    });
  }
  // Wandelt den Backend-Status in die bestehende Frontend-Bezeichnung um
  private mapStatus(status: string): string {
    switch (status.toLowerCase()) {
      case 'belegt':
        return 'belegt / geplant';

      case 'bestanden':
        return 'bestanden';

      case 'durchgefallen':
        return 'nicht bestanden';

      default:
        return status;
    }
  }

  // Wandelt eine gespeicherte Belegung in das Frontend-Modell um
  private mapBelegungZuModul(belegung: BelegungResponse): Modul {
    const basisModul = this.alleModuleBasis.find(
      (modul) => modul.modulnummer.toLowerCase() === belegung.modulnummer.toLowerCase(),
    );

    if (!basisModul) {
      throw new Error(`Modul ${belegung.modulnummer} wurde nicht gefunden.`);
    }

    return {
      ...basisModul,
      modulId: belegung.modulId,
      belegungId: belegung.belegungId,
      modulnummer: belegung.modulnummer.toLowerCase(),
      modulBezeichnung: belegung.modulName,
      ects: belegung.ects,
      statusText: this.mapStatus(belegung.status),
      note: belegung.teilnote ?? undefined,
      versuchsnummer: belegung.versuchsnummer,
      gesamtnotenrelevant: belegung.gesamtnotenrelevant,
    };
  }

  // Überträgt die gespeicherten Semesterpläne in den Frontend-Zustand
  semesterplaeneUebernehmen(semesterplaene: SemesterplanResponse[]): void {
    const sortierteSemesterplaene = [...semesterplaene].sort((a, b) => a.semester - b.semester);

    const semesterListe: SemesterInfo[] = [];
    const geplanteModuleMap: { [semester: number]: Modul[] } = {};

    for (const semesterplan of sortierteSemesterplaene) {
      semesterListe.push({
        semesterplanId: semesterplan.semesterplanId,
        nummer: semesterplan.semester,
        status: semesterplan.semester % 2 === 1 ? 'Wintersemester' : 'Sommersemester',
        richtwert_ects: 30,
      });

      geplanteModuleMap[semesterplan.semester] = semesterplan.belegungen.map((belegung) =>
        this.mapBelegungZuModul(belegung),
      );
    }

    this.personalSemesterListe = semesterListe;
    this.personalGeplanteModuleMap = geplanteModuleMap;

    this.snapshotSpeichern();
  }

  // POST /api/semesterplan - Neuen Semesterplan anlegen
  // automatische Vergabe des Semesters in chronologischer Reheinfolge - keine Request nötig
  createSemesterplan(): Observable<SemesterplanResponse> {
    return this.http.post<SemesterplanResponse>(this.baseUrl, null, {
      headers: this.getAuthHeaders(),
    });
  }

  // DELETE /api/semesterplan - Semesterplan löschen
  // automatische Löschung des zuletzt erstellten Semesterplan - keine ID Angabe benötigt
  deleteSemesterplan(): Observable<void> {
    return this.http.delete<void>(this.baseUrl, {
      headers: this.getAuthHeaders(),
    });
  }

  // Gibt eine Kopie der zuletzt gespeicherten Semester zurück
  getGespeicherteSemesterListe(): SemesterInfo[] {
    return JSON.parse(JSON.stringify(this.savedSemesterListe));
  }

  // Gibt eine Kopie der zuletzt gespeicherten Modulbelegungen zurück
  getGespeicherteModuleMap(): { [semester: number]: Modul[] } {
    return JSON.parse(JSON.stringify(this.savedGeplanteModuleMap));
  }

  // Entfernt einen gelöschten Semesterplan aus dem Snapshot
  entferntesSemesterAusSnapshotLoeschen(semesterNummer: number): void {
    this.savedSemesterListe = this.savedSemesterListe.filter(
      (semester) => semester.nummer !== semesterNummer,
    );

    delete this.savedGeplanteModuleMap[semesterNummer];
  }
  // Fügt einen neu gespeicherten Semesterplan zum Snapshot hinzu
  neuesSemesterZumSnapshotHinzufuegen(semester: SemesterInfo): void {
    this.savedSemesterListe.push({ ...semester });

    this.savedGeplanteModuleMap[semester.nummer] = [];
  }

  // Speichert den aktuellen Stand als zuletzt gespeicherten Zustand (Snapshot)
  snapshotSpeichern(): void {
    this.savedSemesterListe = JSON.parse(JSON.stringify(this.personalSemesterListe));
    this.savedGeplanteModuleMap = JSON.parse(JSON.stringify(this.personalGeplanteModuleMap));
  }

  // Stellt den zuletzt gespeicherten Zustand wieder her
  aufGespeichertenZustandZuruecksetzen(): void {
    this.personalSemesterListe = JSON.parse(JSON.stringify(this.savedSemesterListe));
    this.personalGeplanteModuleMap = JSON.parse(JSON.stringify(this.savedGeplanteModuleMap));
  }

  // Prüft, ob es ungespeicherte Änderungen im Vergleich zum letzten Snapshot gibt
  hatUngespeicherteAenderungen(): boolean {
    return (
      JSON.stringify(this.personalSemesterListe) !== JSON.stringify(this.savedSemesterListe) ||
      JSON.stringify(this.personalGeplanteModuleMap) !== JSON.stringify(this.savedGeplanteModuleMap)
    );
  }

  private resetSemesterplan(): void {
    this.personalSemesterListe = [];
    this.personalGeplanteModuleMap = {};
    this.savedSemesterListe = [];
    this.savedGeplanteModuleMap = {};
  }
}
