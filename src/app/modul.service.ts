import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface ModulUebersicht {
  modulId: number;
  modulnummer: string;
  modulBezeichnung: string;
  ects: number;
  empfohlenesSemester: number;
  fachgruppeBezeichnung: string | null;
  rasterGroesse: number;
}
export interface ModulDetails {
  modulnummer: string;
  modulBezeichnung: string;
  modulBeschreibung: string;
  ects: number;
  form: string;
  sws: string;
  pflichtart: boolean;
  angebotssemester: string;
  empfohlenesSemester: number;
  fliesstInModulgruppennote: number | null;
  zeugnisrelevant: boolean;
  gesamtnotenrelevant: boolean;
  gueltigAb: number | null;
  fachgruppeBezeichnung: string | null;
  modulgruppeBezeichnung: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class ModulService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  getAllModules(): Observable<ModulUebersicht[]> {
    return this.http.get<ModulUebersicht[]>(this.baseUrl + '/api/module');
  }

  getModulById(modulId: number): Observable<ModulDetails> {
    return this.http.get<ModulDetails>(this.baseUrl + '/api/module/' + modulId);
  }

  // Liste der Modulnummern/IDs, für die im BE eine .md-Datei existiert
  getVorhandeneModulDetails(): Observable<string[]> {
    return this.http.get<string[]>(this.baseUrl + '/api/module-details');
  }

  // Lädt den rohen Markdown-Text einer .md-Datei vom BE
  getModulMarkdown(modulNummer: string): Observable<string> {
    return this.http.get(this.baseUrl + '/api/module-details/' + modulNummer, {
      responseType: 'text'
    });
  }
}