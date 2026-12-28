import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface ModulVoraussetzung {
  modulId: number;
  modulnummer: string;
  modulBezeichnung: string;
  voraussetzungstyp: 'NV' | 'EV';
}

export interface StupoVoraussetzung {
  erforderlicheEcts: number | null;
  erforderlicheStudienplansemester: number[];
  erforderlicheBestandeneModulIds: number[];
}

export interface ModulUebersicht {
  modulId: number;
  modulnummer: string;
  modulBezeichnung: string;
  ects: number;
  empfohlenesSemester: number;
  fachgruppeBezeichnung: string | null;
  rasterGroesse: number;
  voraussetzungen: ModulVoraussetzung[];
  stupoVoraussetzungen: StupoVoraussetzung | null;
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
  voraussetzungen: ModulVoraussetzung[];
  stupoVoraussetzungen: StupoVoraussetzung | null;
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
  
}