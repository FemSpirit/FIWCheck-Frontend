import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import type { BelegungResponse } from './semesterplan.service';

export interface BelegungRequest {
  semesterplanId: number;
  modulId: number;
  status: string;
  teilnote: number | null;
  versuchsnummer: number;
}

@Injectable({
  providedIn: 'root',
})
export class BelegungService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/api/belegung`;

  private getAuthHeaders(): HttpHeaders {
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('token')
        : null;

    return new HttpHeaders({
      Authorization: `Bearer ${token ?? ''}`,
    });
  }

  // POST - Neue Belegung erstellen
  createBelegung(
    daten: BelegungRequest
  ): Observable<BelegungResponse> {
    return this.http.post<BelegungResponse>(
      this.baseUrl,
      daten,
      { headers: this.getAuthHeaders() }
    );
  }

  // PUT - Bestehende Belegung aktualisieren
  updateBelegung(
    belegungId: number,
    daten: BelegungRequest
  ): Observable<BelegungResponse> {
    return this.http.put<BelegungResponse>(
      `${this.baseUrl}/${belegungId}`,
      daten,
      { headers: this.getAuthHeaders() }
    );
  }

  // DELETE - Bestehende Belegung löschen
  deleteBelegung(belegungId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${belegungId}`,
      { headers: this.getAuthHeaders() }
    );
  }
}