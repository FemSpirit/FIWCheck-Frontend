import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import type { Modul, SemesterInfo } from '../semesterplan/semesterplan';
import { AuthService } from '../shared/auth.service';

// --- TypeScript-Interfaces / Datenmodelle für den Semesterplan ---

export interface BelegungResponse {
  belegungId: number;
  modulId: number;
  modulnummer: string;
  modulName: string;
  ects: number;
  status: string;
  teilnote: number | null;
  versuchsnummer: number | null;
}

export interface SemesterplanResponse {
  semesterplanId: number;
  semester: number;
  studentId: number;
  belegungen: BelegungResponse[];
}

export interface SemesterplanRequest {
  semester: number;
  modulIds?: number[];
}

export interface SemesterplanUpdateRequest {
  semesterplanId?: number;
  semester: number;
  modulIds: number[];
}

// Verwaltet die persönlichen Semester und eingeplanten Module
// als gemeinsame Datenquelle für Semesterplan und Statistik
@Injectable({
  providedIn: 'root'
})
export class SemesterplanService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/api/semesterplan`;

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

  private getAuthHeaders(): HttpHeaders {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    return new HttpHeaders({
      Authorization: `Bearer ${token ?? ''}`
    });
  }

  // GET /api/semesterplan - Alle Semesterpläne und Belegungen des Studenten abrufen
  getSemesterplan(): Observable<SemesterplanResponse[]> {
    return this.http.get<SemesterplanResponse[]>(this.baseUrl, {
      headers: this.getAuthHeaders()
    });
  }

  // POST /api/semesterplan - Neuen Semesterplan / Semesterzuordnung anlegen
  createSemesterplan(daten: SemesterplanRequest): Observable<SemesterplanResponse> {
    return this.http.post<SemesterplanResponse>(this.baseUrl, daten, {
      headers: this.getAuthHeaders()
    });
  }

  // PUT /api/semesterplan - Semesterplan bzw. Modul-Zuordnung aktualisieren
  updateSemesterplan(daten: SemesterplanUpdateRequest): Observable<SemesterplanResponse> {
    return this.http.put<SemesterplanResponse>(this.baseUrl, daten, {
      headers: this.getAuthHeaders()
    });
  }

  // DELETE /api/semesterplan/:semesterplanId - Semesterplan löschen
  deleteSemesterplan(semesterplanId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${semesterplanId}`, {
      headers: this.getAuthHeaders()
    });
  }

  // Setzt die persönliche Semesterplanung zurück
  private resetSemesterplan(): void {
    this.personalSemesterListe = [];
    this.personalGeplanteModuleMap = {};
  }
}