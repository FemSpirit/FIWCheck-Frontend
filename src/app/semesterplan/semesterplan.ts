import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SemesterplanService } from '../services/semesterplan.service';
import { Router } from '@angular/router';

export interface Modul {
  modulId: number;
  modulnummer: string; //z.B. b11, b12
  ects: number; //leistungspunkte
  stupo: number; //2024 oder 2014
  modulBezeichnung: string; //Name des Moduls, z.B. "Programmieren 1"
  empfohlenesSemester: number; //Vollzeit //optional, z.B. 1, 2, 3, 4, 5, 6
  empfohlenesSemester_tz: number; //Teilzeit //optional, z.B. 1, 2, 3, 4, 5, 6, 7, 8, 9, 10
  angebotsSemester: 'wise' | 'sose'; //Wintersemester, Sommersemester
  statusText?: string; //optional, z.B. "belegt / geplant" oder "laut StuPO"
  note?: number; //optional, z.B. 1.0, 2.3, 4.0
}

// Datenstruktur für die Metadaten eines einzelnen Semesters (Kopfdaten/Rahmendaten)
export interface SemesterInfo {
  nummer: number;
  status: string;
  richtwert_ects: number;
}

// Konfiguriert die Klasse als Standalone-Komponente mit HTML-Template und CSS-Stylesheet
@Component({
  selector: 'app-semesterplan',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './semesterplan.html',
  styleUrls: ['./semesterplan.css'],
})

//steuert ob die persönliche Planung oder der StuPO-Vorschlag angezeigt wird
export class Semesterplan implements OnInit {
  private semesterplanService = inject(SemesterplanService);
  activeTab: 'vorschlag' | 'personal' =
    'personal'; /* schaltet um zwischen Fenster "Deine persönliche Planung" und "Algorithmischer Vorschlag für die Semesterplanung " */
  selectedSemester: number | null = null;

  /**
   * Gibt die vollständige Modulliste aus dem
   * gemeinsamen SemesterplanService zurück.
   */
  get alleModuleBasis(): Modul[] {
    return this.semesterplanService.alleModuleBasis;
  }

  get verfuegbareModule(): Modul[] {
    const eingeplanteModulnummern = new Set(
      Object.values(this.personalGeplanteModuleMap)
        .flat()
        .map((modul) => modul.modulnummer),
    );

    return this.alleModuleBasis.filter((modul) => !eingeplanteModulnummern.has(modul.modulnummer));
  }

  // Gibt die persönlichen Semester aus dem gemeinsamen Service zurück
  get personalSemesterListe(): SemesterInfo[] {
    return this.semesterplanService.personalSemesterListe;
  }

  // Gibt die persönlich eingeplanten Module pro Semester zurück.

  get personalGeplanteModuleMap(): { [semester: number]: Modul[] } {
    return this.semesterplanService.personalGeplanteModuleMap;
  }

  // StuPO-Vorschlag (6 feste Semester im Vollzeitstudium)
  vorschlagSemesterListe: SemesterInfo[] = [
    { nummer: 1, status: 'Wintersemester', richtwert_ects: 30 },
    { nummer: 2, status: 'Sommersemester', richtwert_ects: 30 },
    { nummer: 3, status: 'Wintersemester', richtwert_ects: 30 },
    { nummer: 4, status: 'Sommersemester', richtwert_ects: 30 },
    { nummer: 5, status: 'Wintersemester', richtwert_ects: 31 },
    { nummer: 6, status: 'Sommersemester', richtwert_ects: 29 },
  ];
  // Dictionary/Map: Ordnet jeder Semester-Nummer ein Array der dort eingeplanten Module zu
  vorschlagGeplanteModuleMap: { [semester: number]: Modul[] } = {};

  constructor(private router: Router) {}

  // 1. In ngOnInit():
  ngOnInit(): void {
    // Zuletzt vorhandenes persönliches Semester auswählen
    this.selectedSemester =
      this.personalSemesterListe.length > 0
        ? this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer
        : null;

    // NUR für Tab "vorschlag": ordnet b1x -> 1. Sem, b2x -> 2. Sem, ... zu
    for (let sem = 1; sem <= 6; sem++) {
      this.vorschlagGeplanteModuleMap[sem] = this.alleModuleBasis
        .filter((m) => m.modulnummer.startsWith(`b${sem}`))
        .map((m) => ({ ...m, statusText: 'laut StuPO' }));
    }
  }

  readonly moduleMitDetails: Set<number> = new Set([1]);

  ModulDetailoeffnen(modulId: number, event: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.router.navigate(['/moduldetails', modulId], {
      queryParams: { from: 'semesterplan' },
    });
  }

  get aktuelleSemesterListe(): SemesterInfo[] {
    return this.activeTab === 'vorschlag'
      ? this.vorschlagSemesterListe
      : this.personalSemesterListe;
  }

  get aktuelleModuleMap(): { [semester: number]: Modul[] } {
    return this.activeTab === 'vorschlag'
      ? this.vorschlagGeplanteModuleMap
      : this.personalGeplanteModuleMap;
  }

  get gefilterteVerfuegbareModule(): Modul[] {
    if (this.activeTab === 'vorschlag' || this.selectedSemester === null) {
      return [];
    }

    const zielSemester = this.selectedSemester;
    // Ungerade = 'wise', Gerade = 'sose'
    const zielTurnus: 'wise' | 'sose' = zielSemester % 2 === 1 ? 'wise' : 'sose';

    return this.verfuegbareModule.filter(
      (modul) =>
        modul.empfohlenesSemester === zielSemester || modul.angebotsSemester === zielTurnus,
    );
  }

  setTab(tab: 'vorschlag' | 'personal'): void {
    this.activeTab = tab;
    if (tab === 'vorschlag') {
      this.selectedSemester = 1;
    } else {
      this.selectedSemester =
        this.personalSemesterListe.length > 0
          ? this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer
          : null;
    }
  }

  selectSemester(nummer: number): void {
    this.selectedSemester = nummer;
  }

  /**
   * author @krakersiq
   * Legt beim Klick auf "neues Semester hinzufügen +" direkt das nächste Semester an
   * und zählt unbegrenzt hoch (1 = WiSe, 2 = SoSe, 3 = WiSe, ..., 7 = WiSe, ...)
   *   WEITERE IDEE: wenn man über 10 Semester hinzufügt sollte man drauf aufmerksam gemacht werden, bzw nach etwas gefragt werden //nur was?
   */
  neuesSemesterHinzufuegen(): void {
    //:void es wird kein Wert zurückgegeben, sondern es wir nur der Zustand der Klasse verändert //verändert nur Daten im Hintergrund
    const naechsteNummer = this.personalSemesterListe.length + 1; //Semesterliste im Tab 'personal' zählt wie viele Semester es bereits gibt und durch +1 ensteht die nächste Nummer z.b. sind 2 Sem vorhanden wird nächstenummer zu 3
    let turnusLabel = 'Sommersemester'; //Man geht erst einmal davon aus, dass es ein 'Sommersemester' ist
    if (naechsteNummer % 2 === 1) {
      //Nur wenn beim Teilen durch 2 ein Rest von 1 bleibt (ungerade Zahl), wird der Text auf 'Wintersemester' geändert.
      turnusLabel = 'Wintersemester'; //notiz an mich; wise ist ungerade, ss ist gerade
    }
    console.log(
      `Semester ${naechsteNummer} (${turnusLabel}) angelegt.`,
      this.gefilterteVerfuegbareModule,
    ); //debug k

    const neuesSemester: SemesterInfo = {
      nummer: naechsteNummer,
      status: turnusLabel,
      richtwert_ects: 30,
    };

    this.personalSemesterListe.push(neuesSemester);
    this.personalGeplanteModuleMap[naechsteNummer] = [];
    this.selectedSemester = naechsteNummer;
  }

  /**
   * Entfernt das zuletzt hinzugefügte Semester und legt dessen geplante Module
   * wieder zurück in verfuegbareModule (in ursprünglicher Reihenfolge).
   */
  letztesSemesterEntfernen(event: Event): void {
    event.stopPropagation();
    if (this.personalSemesterListe.length === 0) {
      return;
    }

    const entferntesSemester = this.personalSemesterListe.pop()!;

    delete this.personalGeplanteModuleMap[entferntesSemester.nummer];

    if (this.personalSemesterListe.length > 0) {
      this.selectedSemester =
        this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer;
    } else {
      this.selectedSemester = null;
    }
  }

  getGeplanteModule(semesterNummer: number | null): Modul[] {
    if (semesterNummer === null) {
      return [];
    }
    return this.aktuelleModuleMap[semesterNummer] || [];
  }

  getGeplante_ects(semesterNummer: number): number {
    const module = this.getGeplanteModule(semesterNummer);

    // Im Tab "Algorithmischer Vorschlag" alle geplanten ECTS anzeigen
    if (this.activeTab === 'vorschlag') {
      return module.reduce((summe, mod) => summe + mod.ects, 0);
    }

    // Im Tab "Persönliche Planung" nur ECTS von bestandenen Modulen zählen
    return module
      .filter((mod) => mod.statusText === 'bestanden')
      .reduce((summe, mod) => summe + mod.ects, 0);
  }

  getFortschrittProzent(semesterNummer: number): number {
    const sem = this.aktuelleSemesterListe.find((s) => s.nummer === semesterNummer);
    const richtwert = sem ? sem.richtwert_ects : 30;
    const aktuell = this.getGeplante_ects(semesterNummer);
    return Math.min(100, (aktuell / richtwert) * 100);
  }

  modulHinzufuegen(modul: Modul): void {
    if (this.activeTab !== 'personal' || this.selectedSemester === null) {
      return;
    }

    if (!this.personalGeplanteModuleMap[this.selectedSemester]) {
      this.personalGeplanteModuleMap[this.selectedSemester] = [];
    }

    this.personalGeplanteModuleMap[this.selectedSemester].push({
      ...modul,
      statusText: 'belegt / geplant',
    });
  }

  offenesNotenModul: string | null = null;
  notenOptionen: number[] = [1.0, 1.3, 1.7, 2.0, 2.3, 2.7, 3.0, 3.3, 3.7, 4.0]; //5.0 kann nicht gesetzt werden

  // Öffnet das Dropdown für genau dieses Modul (oder schließt es wieder)
  toggleNotenDropdown(modulNummer: string): void {
    this.offenesNotenModul = this.offenesNotenModul === modulNummer ? null : modulNummer;
  }

  // Übernimmt die angeklickte Note ins Modul und schließt das Dropdown
  // wenn Note eingetragen wurde steht im Modul-Objekt die Note und der Status wird auf "bestanden" oder "nicht bestanden" gesetzt
  noteSetzen(modul: Modul, note: number | undefined): void {
    if (note === undefined) {
      modul.note = undefined;
      modul.statusText = 'belegt / geplant';
    } else if (note > 4.0) {
      modul.note = undefined;
      modul.statusText = 'nicht bestanden';
    } else {
      modul.note = note;
      modul.statusText = 'bestanden';
    }

    this.offenesNotenModul = null;
  }

  modulEntfernen(modul: Modul): void {
    if (this.activeTab !== 'personal' || this.selectedSemester === null) {
      return;
    }

    const aktuelleListe = this.personalGeplanteModuleMap[this.selectedSemester] || [];
    this.personalGeplanteModuleMap[this.selectedSemester] = aktuelleListe.filter(
      (m) => m.modulnummer !== modul.modulnummer,
    );
  }

  // Status-Rückmeldungen für #197
  statusMeldung: string | null = null;
  statusTyp: 'success' | 'error' | 'info' | null = null;
  istAmSpeichern = false;

  get hatUngespeicherteAenderungen(): boolean {
    return this.semesterplanService.hatUngespeicherteAenderungen();
  }

  private zeigeFeedback(text: string, typ: 'success' | 'error' | 'info'): void {
    this.statusMeldung = text;
    this.statusTyp = typ;
  }

  meldungSchliessen(): void {
    this.statusMeldung = null;
    this.statusTyp = null;
  }

  // Übernimmt die Änderungen als neuen gespeicherten Zustand
  aenderungenSpeichern(): void {
    if (this.istAmSpeichern) {
      return;
    }

    this.istAmSpeichern = true;
    this.meldungSchliessen();

    try {
      this.semesterplanService.snapshotSpeichern();
      this.istAmSpeichern = false;
      this.zeigeFeedback('Änderungen am Semesterplan wurden erfolgreich gespeichert.', 'success');
    } catch {
      this.istAmSpeichern = false;
      this.zeigeFeedback(
        'Speichern fehlgeschlagen. Bitte versuche es erneut.',
        'error',
      );
    }
  }

  // Verwirft alle nicht gespeicherten Änderungen und stellt den letzten Stand wieder her
  aenderungenVerwerfen(): void {
    this.semesterplanService.aufGespeichertenZustandZuruecksetzen();
    this.offenesNotenModul = null;

    if (
      this.selectedSemester !== null &&
      !this.personalSemesterListe.some((s) => s.nummer === this.selectedSemester)
    ) {
      this.selectedSemester =
        this.personalSemesterListe.length > 0
          ? this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer
          : null;
    }

    this.zeigeFeedback(
      'Nicht gespeicherte Änderungen wurden verworfen und der zuletzt gespeicherte Stand wiederhergestellt.',
      'info',
    );
  }

}
