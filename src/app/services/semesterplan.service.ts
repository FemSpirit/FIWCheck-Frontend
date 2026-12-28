import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject , signal} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import type { Modul, SemesterInfo } from '../semesterplan/semesterplan';
import { AuthService } from '../shared/auth.service';
import { tap } from 'rxjs';
import { ModulService, ModulUebersicht } from '../modul.service';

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
  private modulService = inject(ModulService);

  /** Basis-Modulliste aus der Datenbank (über GET /api/module). */
  alleModuleBasis: Modul[] = [];

  /**
   * Lädt alle Module aus dem Backend (`GET /api/module`) und speichert sie
   * als Basis-Modulliste für den Semesterplan.
   *
   * @returns Observable mit der geladenen Modulliste aus der Datenbank.
   */
  loadAllModules(): Observable<ModulUebersicht[]> {
    return this.modulService.getAllModules().pipe(
      tap((module) => {
        this.alleModuleBasis = module.map((m) => ({
          modulId: m.modulId,
          modulnummer: m.modulnummer.toLowerCase(),
          modulBezeichnung: m.modulBezeichnung,
          ects: m.ects,
          stupo: 2024,
          empfohlenesSemester: m.empfohlenesSemester,
          empfohlenesSemester_tz: m.empfohlenesSemester,
          angebotsSemester: m.empfohlenesSemester % 2 === 1 ? 'wise' : 'sose',
          voraussetzungen: m.voraussetzungen,
          stupoVoraussetzungen: m.stupoVoraussetzungen,
        }));
      }),
    );
  }

  personalSemesterListe: SemesterInfo[] = [];
  personalGeplanteModuleMap: { [semester: number]: Modul[] } = {};
  bestandeneEcts = signal(0);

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

  // Hinweis: mapStatus() wurde entfernt, da Frontend und Backend jetzt
  // einheitlich die Statuswerte (offen, vorgemerkt, belegt, bestanden, nicht_bestanden)
  // verwenden und belegung.status direkt übernommen wird.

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
      statusText: belegung.status,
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
    this.aktualisiereBestandeneEcts();
  }

  private aktualisiereBestandeneEcts(): void {
  let ects = 0;

  for (const semester of this.personalSemesterListe) {
    const module = this.personalGeplanteModuleMap[semester.nummer] ?? [];

    for (const modul of module) {
      if (modul.statusText === 'bestanden') {
        ects += modul.ects;
      }
    }
  }

  this.bestandeneEcts.set(ects);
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
    this.bestandeneEcts.set(0);
  }
}
