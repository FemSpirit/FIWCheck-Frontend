import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SemesterplanService } from '../services/semesterplan.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BelegungService, BelegungRequest } from '../services/belegung.service';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { A11yModule } from '@angular/cdk/a11y';
import type { ModulVoraussetzung, StupoVoraussetzung } from '../modul.service';
import { VoraussetzungService, VoraussetzungErgebnis } from '../services/voraussetzung.service';

export interface Modul {
  modulId: number;
  belegungId?: number;
  modulnummer: string;
  ects: number;
  stupo: number;
  modulBezeichnung: string;
  empfohlenesSemester: number;
  empfohlenesSemester_tz: number;
  angebotsSemester: 'wise' | 'sose';
  statusText?: string;
  note?: number;
  versuchsnummer?: number | null;
  gesamtnotenrelevant?: boolean;
  voraussetzungen: ModulVoraussetzung[];
  stupoVoraussetzungen: StupoVoraussetzung | null;
}

export interface SemesterInfo {
  semesterplanId?: number;
  nummer: number;
  status: string;
  richtwert_ects: number;
}

export type BelegungsStatus = 'offen' | 'vorgemerkt' | 'belegt' | 'bestanden' | 'nicht_bestanden';

@Component({
  selector: 'app-semesterplan',
  standalone: true,
  imports: [CommonModule, A11yModule],
  templateUrl: './semesterplan.html',
  styleUrls: ['./semesterplan.css'],
})
export class Semesterplan implements OnInit {
  private semesterplanService = inject(SemesterplanService);
  private belegungService = inject(BelegungService);
  private voraussetzungService = inject(VoraussetzungService);
  private cdr = inject(ChangeDetectorRef);
  activeTab: 'personal' | 'vorschlag' | 'noten' = 'personal';
  selectedSemester: number | null = null;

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

  get personalSemesterListe(): SemesterInfo[] {
    return this.semesterplanService.personalSemesterListe;
  }

  get personalGeplanteModuleMap(): { [semester: number]: Modul[] } {
    return this.semesterplanService.personalGeplanteModuleMap;
  }

  vorschlagSemesterListe: SemesterInfo[] = [
    { nummer: 1, status: 'Wintersemester', richtwert_ects: 30 },
    { nummer: 2, status: 'Sommersemester', richtwert_ects: 30 },
    { nummer: 3, status: 'Wintersemester', richtwert_ects: 30 },
    { nummer: 4, status: 'Sommersemester', richtwert_ects: 30 },
    { nummer: 5, status: 'Wintersemester', richtwert_ects: 31 },
    { nummer: 6, status: 'Sommersemester', richtwert_ects: 29 },
  ];
  vorschlagGeplanteModuleMap: { [semester: number]: Modul[] } = {};

  constructor(
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const tab = params.get('tab');
      if (tab === 'personal' || tab === 'vorschlag' || tab === 'noten') {
        this.setTab(tab);
      }
    });

    this.semesterplanService.loadAllModules().subscribe({
      next: () => {
        for (let sem = 1; sem <= 6; sem++) {
          this.vorschlagGeplanteModuleMap[sem] = this.alleModuleBasis
            .filter((m) => m.modulnummer.startsWith(`b${sem}`))
            .map((m) => ({ ...m, statusText: 'laut StuPO' }));
        }
        this.semesterplaeneLaden();
      },
      error: (error) => {
        console.error('Fehler beim Laden der Module:', error);
        this.zeigeFeedback('Module konnten nicht aus der Datenbank geladen werden.', 'error');
        this.cdr.markForCheck();
      },
    });
  }

  // Lädt die gespeicherten Semesterpläne der angemeldeten Studentin
  private semesterplaeneLaden(): void {
    this.datenbankstandGueltig = false;

    this.semesterplanService.getSemesterplan().subscribe({
      next: (semesterplaene) => {
        try {
          this.semesterplanService.semesterplaeneUebernehmen(semesterplaene);

          this.datenbankstandGueltig = true;

          if (this.activeTab === 'personal') {
            this.selectedSemester =
              this.personalSemesterListe.length > 0
                ? this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer
                : null;
          }
        } catch (error) {
          console.error('Fehler bei der Datenverarbeitung:', error);

          this.zeigeFeedback('Semesterpläne konnten nicht verarbeitet werden.', 'error');
        }

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Fehler beim Laden der Semesterpläne:', error);

        this.zeigeFeedback('Semesterpläne konnten nicht geladen werden.', 'error');

        this.cdr.markForCheck();
      },
    });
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
    const zielTurnus: 'wise' | 'sose' = zielSemester % 2 === 1 ? 'wise' : 'sose';

    return this.verfuegbareModule
      .filter(
        (modul) =>
          modul.empfohlenesSemester === zielSemester || modul.angebotsSemester === zielTurnus,
      )
      .sort((a, b) => (a.empfohlenesSemester ?? 99) - (b.empfohlenesSemester ?? 99));
  }

  setTab(tab: 'personal' | 'vorschlag' | 'noten'): void {
    this.activeTab = tab;

    if (tab === 'vorschlag') {
      this.selectedSemester = 1;
    } else if (tab === 'personal') {
      this.selectedSemester =
        this.personalSemesterListe.length > 0
          ? this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer
          : null;
    }
  }

  selectSemester(nummer: number): void {
    this.selectedSemester = nummer;
  }

  // Erstellt ein neues Semester direkt im Backend
  async neuesSemesterHinzufuegen(): Promise<void> {
    if (this.bearbeitungGesperrt || this.activeTab !== 'personal') {
      return;
    }

    this.meldungSchliessen();
    this.istAmSpeichern = true;
    try {
      // Aktuellen Datenbankstand überprüfen
      await this.datenbankstandPruefen();

      // Neues Semester direkt im Backend erstellen
      const response = await firstValueFrom(this.semesterplanService.createSemesterplan());

      // Semesterinformationen aus der Backend-Antwort übernehmen
      const neuesSemester: SemesterInfo = {
        semesterplanId: response.semesterplanId,
        nummer: response.semester,
        status: response.semester % 2 === 1 ? 'Wintersemester' : 'Sommersemester',
        richtwert_ects: 30,
      };

      // Neues Semester im Frontend anzeigen
      this.personalSemesterListe.push(neuesSemester);
      this.personalGeplanteModuleMap[neuesSemester.nummer] = [];

      // Neues Semester als bereits gespeichert markieren
      this.semesterplanService.neuesSemesterZumSnapshotHinzufuegen(neuesSemester);

      // Neues Semester auswählen
      if (this.activeTab === 'personal') {
        this.selectedSemester = neuesSemester.nummer;
      }

      this.zeigeFeedback('Das Semester wurde erfolgreich erstellt.', 'success');
    } catch (error) {
      this.datenbankstandGueltig = false;

      console.error('Fehler beim Erstellen des Semesters:', error);

      const fehlermeldung = this.fehlermeldungErmitteln(error);

      this.zeigeFeedback(
        `${fehlermeldung} Bitte lade die Seite neu, bevor du weitere Änderungen vornimmst.`,
        'error',
      );
    } finally {
      this.istAmSpeichern = false;
      this.cdr.markForCheck();
    }
  }

  // Öffnet das Bestätigungsmodal für die Löschung eines Semesterplans
  letztesSemesterEntfernen(event: Event): void {
    event.stopPropagation();
    if (
      this.bearbeitungGesperrt ||
      this.activeTab !== 'personal' ||
      this.personalSemesterListe.length === 0
    ) {
      return;
    }

    this.loeschModalOffen = true;
  }

  // Schließt das Bestätigungsmodal für die Löschung eines Semesterplans
  loeschenAbbrechen(): void {
    this.loeschModalOffen = false;
  }

  // Entfernt das letzte Semester direkt nach Bestätigung
  async loeschenBestaetigen(): Promise<void> {
    if (
      !this.loeschModalOffen ||
      this.bearbeitungGesperrt ||
      this.activeTab !== 'personal' ||
      this.personalSemesterListe.length === 0
    ) {
      return;
    }

    this.loeschModalOffen = false;
    this.meldungSchliessen();

    const letztesSemester = this.personalSemesterListe[this.personalSemesterListe.length - 1];

    // 1. Semesterlöschung im aktuellen lokalen Semesterplan simulieren
    const simulierterSemesterplan = {
      ...this.personalGeplanteModuleMap,
    };

    delete simulierterSemesterplan[letztesSemester.nummer];

    // Abhängigkeiten im aktuellen Semesterplan prüfen
    const konflikte = this.voraussetzungService.pruefeAbhaengigkeiten(
      this.personalGeplanteModuleMap,
      simulierterSemesterplan,
      (modulId) => this.getModulBezeichnung(modulId),
    );

    if (konflikte.length > 0) {
      this.zeigeFeedback(
        `Semester ${letztesSemester.nummer} kann nicht gelöscht werden.\n\n` +
          konflikte.join('\n\n'),
        'error',
      );
      return;
    }

    // 2. Abhängigkeiten im gespeicherten Semesterplan prüfen
    if (letztesSemester.semesterplanId !== undefined) {
      const gespeicherterSemesterplan = this.semesterplanService.getGespeicherteModuleMap();

      const simulierterGespeicherterSemesterplan = {
        ...gespeicherterSemesterplan,
      };

      delete simulierterGespeicherterSemesterplan[letztesSemester.nummer];

      const gespeicherteKonflikte = this.voraussetzungService.pruefeAbhaengigkeiten(
        gespeicherterSemesterplan,
        simulierterGespeicherterSemesterplan,
        (modulId) => this.getModulBezeichnung(modulId),
      );

      if (gespeicherteKonflikte.length > 0) {
        this.zeigeFeedback(
          `Semester ${letztesSemester.nummer} kann aufgrund gespeicherter ` +
            `Abhängigkeiten nicht gelöscht werden.\n\n` +
            gespeicherteKonflikte.join('\n\n') +
            '\n\n Entferne zuerst die betroffenen Abhängigkeiten und speichere deine Änderungen.',
          'error',
        );
        return;
      }
    }
    // Löschvorgang erst nach erfolgreicher Prüfung starten
    this.istAmSpeichern = true;

    try {
      // Bereits gespeicherten Semesterplan direkt im Backend löschen
      if (letztesSemester.semesterplanId !== undefined) {
        await this.datenbankstandPruefen();

        await firstValueFrom(this.semesterplanService.deleteSemesterplan());

        // Gelöschten Semesterplan aus dem Snapshot entfernen
        this.semesterplanService.entferntesSemesterAusSnapshotLoeschen(letztesSemester.nummer);
      }

      // Semester und zugehörige Belegungen lokal entfernen
      this.personalSemesterListe.pop()!;

      delete this.personalGeplanteModuleMap[letztesSemester.nummer];

      this.offenesNotenModul = null;

      // Vorheriges Semester auswählen
      if (this.activeTab === 'personal') {
        this.selectedSemester =
          this.personalSemesterListe.length > 0
            ? this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer
            : null;
      }

      this.zeigeFeedback('Das Semester wurde erfolgreich entfernt.', 'success');
    } catch (error) {
      this.datenbankstandGueltig = false;

      console.error('Fehler beim Löschen des Semesters:', error);

      const fehlermeldung = this.fehlermeldungErmitteln(error);

      this.zeigeFeedback(
        `${fehlermeldung} Bitte lade die Seite neu, bevor du weitere Änderungen vornimmst.`,
        'error',
      );
    } finally {
      this.istAmSpeichern = false;
      this.cdr.markForCheck();
    }
  }

  /**
   * Liefert alle Module, die für das angegebene Semester eingeplant sind.
   *
   * @param semesterNummer Nummer des Semesters oder `null`, falls keines ausgewählt ist.
   * @returns Liste der eingeplanten Module (oder leeres Array).
   */
  getGeplanteModule(semesterNummer: number | null): Modul[] {
    if (semesterNummer === null) {
      return [];
    }
    return this.aktuelleModuleMap[semesterNummer] || [];
  }

  /**
   * Prüft die Voraussetzungen eines Moduls anhand
   * des aktuellen persönlichen Semesterplans.
   * Ungespeicherte Änderungen werden berücksichtigt.
   */
  getVoraussetzungErgebnis(modul: Modul, semesterNummer: number): VoraussetzungErgebnis {
    return this.voraussetzungService.pruefeVoraussetzungen(
      modul,
      semesterNummer,
      this.personalGeplanteModuleMap,
    );
  }

  modulHatNV(modul: Modul): boolean {
    return modul.voraussetzungen.some((v) => v.voraussetzungstyp === 'NV');
  }

  modulHatEV(modul: Modul): boolean {
    return modul.voraussetzungen.some((v) => v.voraussetzungstyp === 'EV');
  }

  getModulBezeichnung(modulId: number): string {
    const modul = this.alleModuleBasis.find((m) => m.modulId === modulId);

    return modul
      ? `${modul.modulnummer.toUpperCase()} – ${modul.modulBezeichnung}`
      : `Modul-ID ${modulId}`;
  }

  /**
   * Berechnet die ECTS-Summe für ein Semester.
   * Im Vorschlag-Tab werden alle empfohlenen Module gezählt,
   * in der persönlichen Planung nur Module mit dem Status `'bestanden'`.
   *
   * @param semesterNummer Nummer des Semesters.
   * @returns Summe der angerechneten bzw. geplanten ECTS.
   */
  getGeplante_ects(semesterNummer: number): number {
    const module = this.getGeplanteModule(semesterNummer);

    if (this.activeTab === 'vorschlag') {
      return module.reduce((summe, mod) => summe + mod.ects, 0);
    }

    return module
      .filter((mod) => mod.statusText === 'bestanden')
      .reduce((summe, mod) => summe + mod.ects, 0);
  }

  /**
   * Berechnet den prozentualen Fortschritt eines Semesters im Verhältnis zum ECTS-Richtwert.
   *
   * @param semesterNummer Nummer des Semesters.
   * @returns Prozentwert zwischen 0 und 100.
   */
  getFortschrittProzent(semesterNummer: number): number {
    const sem = this.aktuelleSemesterListe.find((s) => s.nummer === semesterNummer);
    const richtwert = sem ? sem.richtwert_ects : 30;
    const aktuell = this.getGeplante_ects(semesterNummer);
    return Math.min(100, (aktuell / richtwert) * 100);
  }

  /**
   * Fügt ein verfügbares Modul zum aktuell ausgewählten Semester hinzu.
   * Neu hinzugefügte Module erhalten initial den Status `'vorgemerkt'`.
   *  Notwendige Modul- und StuPO-Voraussetzungen müssen erfüllt sein.
   *
   * @param modul Das Modul, das eingeplant werden soll.
   */
  modulHinzufuegen(modul: Modul): void {
    if (
      this.bearbeitungGesperrt ||
      this.activeTab !== 'personal' ||
      this.selectedSemester === null
    ) {
      return;
    }

    // Hinzufügen bei fehlenden notwendigen Voraussetzungen verhindern
    const ergebnis = this.getVoraussetzungErgebnis(modul, this.selectedSemester);

    if (!ergebnis.belegbar) {
      return;
    }

    this.meldungSchliessen();

    if (!this.personalGeplanteModuleMap[this.selectedSemester]) {
      this.personalGeplanteModuleMap[this.selectedSemester] = [];
    }

    this.personalGeplanteModuleMap[this.selectedSemester].push({
      ...modul,
      statusText: 'vorgemerkt',
    });
  }

  offenesNotenModul: string | null = null;
  notenOptionen: number[] = [1.0, 1.3, 1.7, 2.0, 2.3, 2.7, 3.0, 3.3, 3.7, 4.0];

  toggleNotenDropdown(modulNummer: string): void {
    this.offenesNotenModul = this.offenesNotenModul === modulNummer ? null : modulNummer;
  }

  /**
   * Setzt, ändert oder löscht die Note eines Moduls und aktualisiert dessen Belegungsstatus.
   * - `note === undefined`: Note wird gelöscht, Status wechselt auf `'belegt'`.
   * - `note > 4.0`: Status wechselt auf `'nicht_bestanden'`, keine Note gespeichert.
   * - `note <= 4.0`: Note wird gespeichert, Status wechselt auf `'bestanden'`.
   *
   * @param modul Das betroffene Modul.
   * @param note Die gewählte Note, ein Wert > 4.0 für nicht bestanden oder `undefined` zum Löschen.
   */
  noteSetzen(modul: Modul, note: number | undefined): void {
    if (this.bearbeitungGesperrt) {
      return;
    }
    this.meldungSchliessen();

    // Neuen Belegungsstatus ermitteln.
    const neuerStatus =
      note === undefined ? 'belegt' : note > 4.0 ? 'nicht_bestanden' : 'bestanden';

    // Abhängigkeiten prüfen, wenn ein bestandener Status verloren geht.
    if (modul.statusText === 'bestanden' && neuerStatus !== 'bestanden') {
      const simulierterSemesterplan: {
        [semester: number]: Modul[];
      } = {};

      // Änderung simulieren, ohne den aktuellen Semesterplan zu verändern.
      for (const [semester, module] of Object.entries(this.personalGeplanteModuleMap)) {
        simulierterSemesterplan[Number(semester)] = module.map((m) =>
          m === modul
            ? {
                ...m,
                note: undefined,
                statusText: neuerStatus,
              }
            : { ...m },
        );
      }

      // Auswirkungen auf bestehende Belegungen prüfen.
      const konflikte = this.voraussetzungService.pruefeAbhaengigkeiten(
        this.personalGeplanteModuleMap,
        simulierterSemesterplan,
        (modulId) => this.getModulBezeichnung(modulId),
      );

      // Änderung bei verletzten Abhängigkeiten ablehnen.
      if (konflikte.length > 0) {
        this.zeigeFeedback(`Notenänderung nicht möglich.\n\n ${konflikte.join('\n\n')}`, 'error');

        this.offenesNotenModul = null;
        return;
      }
    }

    // Noten- und Statuslogik.
    if (note === undefined) {
      modul.note = undefined;
      modul.statusText = 'belegt';
    } else if (note > 4.0) {
      modul.note = undefined;
      modul.statusText = 'nicht_bestanden';
    } else {
      modul.note = note;
      modul.statusText = 'bestanden';
    }

    this.offenesNotenModul = null;
  }

  /**
   * Formatiert einen technischen Belegungsstatus für die Anzeige im UI
   * (z. B. `'nicht_bestanden'` zu `'nicht bestanden'`).
   *
   * @param status Der technische Statuswert aus dem Backend.
   * @returns Lesbarer Statustext; `'offen'`, falls kein Status gesetzt ist.
   */
  statusName(status?: string): string {
    if (!status) {
      return 'offen';
    }
    return status.replace('_', ' ');
  }

  /**
   * Schaltet den Status eines eingeplanten Moduls zwischen `'vorgemerkt'` und `'belegt'` um.
   *
   * @param modul Das Modul, dessen Status gewechselt werden soll.
   */
  statusWechseln(modul: Modul): void {
    if (this.bearbeitungGesperrt) {
      return;
    }
    this.meldungSchliessen();
    if (modul.statusText === 'vorgemerkt') {
      modul.statusText = 'belegt';
    } else if (modul.statusText === 'belegt') {
      modul.statusText = 'vorgemerkt';
    }
  }

  /**
   * Entfernt ein Modul aus dem aktuell ausgewählten Semester.
   *
   * @param modul Das zu entfernende Modul.
   */
  modulEntfernen(modul: Modul): void {
    if (
      this.bearbeitungGesperrt ||
      this.activeTab !== 'personal' ||
      this.selectedSemester === null
    ) {
      return;
    }

    this.meldungSchliessen();

    const aktuelleListe = this.personalGeplanteModuleMap[this.selectedSemester] || [];

    // Modullöschung zunächst simulieren
    const aktualisierteListe = aktuelleListe.filter((m) => m.modulnummer !== modul.modulnummer);

    // Abhängigkeiten prüfen, wenn ein bestandenes Modul entfernt wird
    if (modul.statusText === 'bestanden') {
      const simulierterSemesterplan = {
        ...this.personalGeplanteModuleMap,
        [this.selectedSemester]: aktualisierteListe,
      };

      const konflikte = this.voraussetzungService.pruefeAbhaengigkeiten(
        this.personalGeplanteModuleMap,
        simulierterSemesterplan,
        (modulId) => this.getModulBezeichnung(modulId),
      );

      // Modullöschung bei verletzten Abhängigkeiten ablehnen
      if (konflikte.length > 0) {
        this.zeigeFeedback(
          `Modul kann nicht entfernt werden.\n\n ${konflikte.join('\n\n')}`,
          'error',
        );
        return;
      }
    }
    // Abhängigkeiten im zuletzt gespeicherten Semesterplan prüfen
    if (modul.belegungId !== undefined) {
      const gespeicherterSemesterplan = this.semesterplanService.getGespeicherteModuleMap();

      const gespeicherteModule = gespeicherterSemesterplan[this.selectedSemester] ?? [];

      const gespeichertesModul = gespeicherteModule.find((m) => m.belegungId === modul.belegungId);

      // Löschung einer gespeicherten bestandenen Belegung simulieren
      if (gespeichertesModul?.statusText === 'bestanden') {
        const simulierterGespeicherterSemesterplan = {
          ...gespeicherterSemesterplan,
          [this.selectedSemester]: gespeicherteModule.filter(
            (m) => m.belegungId !== modul.belegungId,
          ),
        };

        const gespeicherteKonflikte = this.voraussetzungService.pruefeAbhaengigkeiten(
          gespeicherterSemesterplan,
          simulierterGespeicherterSemesterplan,
          (modulId) => this.getModulBezeichnung(modulId),
        );

        // Löschung bei gespeicherten Abhängigkeiten verhindern
        if (gespeicherteKonflikte.length > 0) {
          this.zeigeFeedback(
            'Modul kann aufgrund gespeicherter Abhängigkeiten nicht entfernt werden.\n\n' +
              gespeicherteKonflikte.join('\n\n') +
              '\n\nEntferne zuerst die betroffenen Belegungen und speichere deine Änderungen.',
            'error',
          );
          return;
        }
      }
    }
    
    // Modul erst nach erfolgreicher Prüfung entfernen
    this.personalGeplanteModuleMap[this.selectedSemester] = aktualisierteListe;
  }

  // Status-Rückmeldungen für #197
  statusMeldung: string | null = null;
  statusTyp: 'success' | 'error' | 'info' | null = null;
  istAmSpeichern = false;
  loeschModalOffen = false;
  datenbankstandGueltig = false;

  // Sperrt die Bearbeitung während des Speicherns
  // oder bei einem ungültigen Datenbankstand
  get bearbeitungGesperrt(): boolean {
    return this.istAmSpeichern || !this.datenbankstandGueltig;
  }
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

  // Erstellt eine verständliche Fehlermeldung
  private fehlermeldungErmitteln(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      // Konkrete Fehlermeldung aus dem Backend übernehmen
      const backendMeldung = error.error?.detail || error.error?.message;

      if (typeof backendMeldung === 'string' && backendMeldung.trim().length > 0) {
        return backendMeldung;
      }

      // Allgemeine Fehlermeldungen anhand des HTTP-Status
      switch (error.status) {
        case 0:
          return 'Das Backend ist momentan nicht erreichbar.';

        case 400:
          return 'Die Änderungen sind ungültig oder notwendige Voraussetzungen wurden nicht erfüllt.';

        case 401:
          return 'Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.';

        case 403:
          return 'Du hast keine Berechtigung für diesen Vorgang.';

        case 404:
          return 'Der Semesterplan oder die Belegung wurde nicht gefunden.';

        case 409:
          return 'Die Änderungen stehen im Konflikt mit bereits gespeicherten Daten.';

        case 500:
          return 'Beim Speichern ist ein Serverfehler aufgetreten.';

        default:
          return 'Die Änderungen konnten nicht gespeichert werden.';
      }
    }

    if (error instanceof Error) {
      return error.message;
    }

    return 'Ein unbekannter Fehler ist aufgetreten.';
  }

  /**
   * Erstellt neue Belegungen für ein Semester direkt mit der aus der DB
   * geladenen `modulId` im Backend.
   *
   * @param semester Das Semester, für das neue Belegungen gespeichert werden.
   */
  private async neueBelegungenSpeichern(semester: SemesterInfo): Promise<void> {
    const semesterplanId = semester.semesterplanId;

    if (semesterplanId === undefined) {
      throw new Error(`Für Semester ${semester.nummer} fehlt die Semesterplan-ID.`);
    }

    const module = this.personalGeplanteModuleMap[semester.nummer] ?? [];

    for (const modul of module) {
      // Bereits gespeicherte Belegungen überspringen
      if (modul.belegungId !== undefined) {
        continue;
      }

      const request = this.belegungRequestErstellen(
        modul,
        semesterplanId,
        modul.modulId,
        modul.versuchsnummer ?? 1,
      );

      // Neue Belegung im Backend erstellen (mit dem aktuellen Status, z. B. "vorgemerkt")
      const response = await firstValueFrom(this.belegungService.createBelegung(request));

      // IDs der gespeicherten Belegung übernehmen
      modul.belegungId = response.belegungId;
      modul.modulId = response.modulId;
      modul.versuchsnummer = response.versuchsnummer;
    }
  }

  /**
   * Erstellt das Request-Objekt für das Anlegen oder Aktualisieren einer Belegung im Backend.
   * Die `teilnote` wird nur beim Status `'bestanden'` mitgesendet.
   *
   * @param modul Das Modul mit aktuellem Status und ggf. Note.
   * @param semesterplanId ID des zugehörigen Semesterplans.
   * @param modulId Backend-ID des Moduls.
   * @param versuchsnummer Aktuelle Versuchsnummer.
   * @returns Fertiges `BelegungRequest`-Objekt für die API.
   */
  private belegungRequestErstellen(
    modul: Modul,
    semesterplanId: number,
    modulId: number,
    versuchsnummer: number,
  ): BelegungRequest {
    const status = modul.statusText ?? 'offen';

    return {
      semesterplanId: semesterplanId,
      modulId: modulId,
      status: status,
      teilnote: status === 'bestanden' ? (modul.note ?? null) : null,
      versuchsnummer: versuchsnummer,
    };
  }

  // Löscht entfernte Belegungen aus weiterhin bestehenden Semesterplänen
  private async entfernteBelegungenLoeschen(): Promise<void> {
    const gespeicherteModuleMap = this.semesterplanService.getGespeicherteModuleMap();

    for (const semester of this.personalSemesterListe) {
      const gespeicherteModule = gespeicherteModuleMap[semester.nummer] ?? [];

      const aktuelleModule = this.personalGeplanteModuleMap[semester.nummer] ?? [];

      for (const modul of gespeicherteModule) {
        if (
          modul.belegungId !== undefined &&
          !aktuelleModule.some((aktuell) => aktuell.belegungId === modul.belegungId)
        ) {
          await firstValueFrom(this.belegungService.deleteBelegung(modul.belegungId));
        }
      }
    }
  }

  // Aktualisiert bestehende Belegungen im Backend
  private async bestehendeBelegungenAktualisieren(semester: SemesterInfo): Promise<void> {
    const semesterplanId = semester.semesterplanId;

    if (semesterplanId === undefined) {
      throw new Error(`Für Semester ${semester.nummer} fehlt die Semesterplan-ID.`);
    }

    const gespeicherteModuleMap = this.semesterplanService.getGespeicherteModuleMap();

    const gespeicherteModule = gespeicherteModuleMap[semester.nummer] ?? [];

    const aktuelleModule = this.personalGeplanteModuleMap[semester.nummer] ?? [];

    for (const modul of aktuelleModule) {
      // Neue Belegungen überspringen
      if (modul.belegungId === undefined) {
        continue;
      }

      // Ursprünglich gespeicherte Belegung suchen
      const gespeichertesModul = gespeicherteModule.find(
        (gespeichert) => gespeichert.belegungId === modul.belegungId,
      );

      if (!gespeichertesModul) {
        continue;
      }

      // Prüfen, ob Änderungen vorgenommen wurden
      const wurdeGeaendert =
        modul.statusText !== gespeichertesModul.statusText ||
        modul.note !== gespeichertesModul.note ||
        modul.versuchsnummer !== gespeichertesModul.versuchsnummer;

      if (!wurdeGeaendert) {
        continue;
      }

      // Request für die Aktualisierung erstellen
      const request = this.belegungRequestErstellen(
        modul,
        semesterplanId,
        modul.modulId,
        modul.versuchsnummer ?? 1,
      );

      // Bestehende Belegung aktualisieren
      await firstValueFrom(this.belegungService.updateBelegung(modul.belegungId, request));
    }
  }
  // Prüft ob die gespeicherten Semesterpläne noch aktuell sind
  private async datenbankstandPruefen(): Promise<void> {
    const gespeicherteSemester = this.semesterplanService.getGespeicherteSemesterListe();

    const aktuelleSemester = await firstValueFrom(this.semesterplanService.getSemesterplan());

    const gespeicherteIds = gespeicherteSemester
      .map((semester) => semester.semesterplanId)
      .sort((a, b) => (a ?? 0) - (b ?? 0));

    const aktuelleIds = aktuelleSemester
      .map((semester) => semester.semesterplanId)
      .sort((a, b) => a - b);

    if (JSON.stringify(gespeicherteIds) !== JSON.stringify(aktuelleIds)) {
      throw new Error('Die Semesterpläne wurden zwischenzeitlich verändert.');
    }
  }

  /**
   * Speichert alle ungespeicherten Änderungen (Löschungen, Aktualisierungen und neue Belegungen)
   * im Backend und synchronisiert anschließend den Frontend-Zustand neu.
   */
  async aenderungenSpeichern(): Promise<void> {
    if (this.bearbeitungGesperrt || !this.hatUngespeicherteAenderungen) {
      return;
    }

    this.istAmSpeichern = true;
    this.meldungSchliessen();

    try {
      // Aktuellen Datenbankstand überprüfen
      await this.datenbankstandPruefen();

      // Entfernte Belegungen löschen
      await this.entfernteBelegungenLoeschen();

      // Semester aufsteigend sortieren
      const sortierteSemester = [...this.personalSemesterListe].sort((a, b) => a.nummer - b.nummer);

      for (const semester of sortierteSemester) {
        // Bestehende Belegungen aktualisieren
        await this.bestehendeBelegungenAktualisieren(semester);

        // Neue Belegungen erstellen
        await this.neueBelegungenSpeichern(semester);
      }

      // Aktuellen Stand aus dem Backend laden
      const semesterplaene = await firstValueFrom(this.semesterplanService.getSemesterplan());

      this.semesterplanService.semesterplaeneUebernehmen(semesterplaene);

      this.datenbankstandGueltig = true;

      this.zeigeFeedback('Änderungen am Semesterplan wurden erfolgreich gespeichert.', 'success');
    } catch (error) {
      this.datenbankstandGueltig = false;

      console.error('Fehler beim Speichern:', error);
      const fehlermeldung = this.fehlermeldungErmitteln(error);

      // Nach einem Fehler den tatsächlichen Datenbankstand laden
      try {
        const semesterplaene = await firstValueFrom(this.semesterplanService.getSemesterplan());

        this.semesterplanService.semesterplaeneUebernehmen(semesterplaene);

        this.datenbankstandGueltig = true;

        this.zeigeFeedback(`${fehlermeldung} Der aktuelle Datenbankstand wurde geladen.`, 'error');
      } catch (ladeFehler) {
        console.error('Fehler beim erneuten Laden:', ladeFehler);

        this.zeigeFeedback(
          `${fehlermeldung} Bitte lade die Seite neu, bevor du weitere Änderungen vornimmst.`,
          'error',
        );
      }
    } finally {
      if (
        this.selectedSemester !== null &&
        !this.personalSemesterListe.some((semester) => semester.nummer === this.selectedSemester)
      ) {
        this.selectedSemester =
          this.personalSemesterListe.length > 0
            ? this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer
            : null;
      }

      this.istAmSpeichern = false;
      this.cdr.markForCheck();
    }
  }

  /**
   * Verwirft alle lokalen, ungespeicherten Änderungen und stellt den zuletzt gespeicherten
   * Snapshot aus dem `SemesterplanService` wieder her.
   */
  aenderungenVerwerfen(): void {
    if (this.bearbeitungGesperrt) {
      return;
    }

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

  // ------------- Notendurchnittberechnung --------------------

  getGewichtungsfaktor(modul: any): number {
    if (!modul.gesamtnotenrelevant) {
      return 0;
    }

    return modul.ects;
  }

  /**
   * Berechnet X1 gemäß § 15 der StO 2024
   * X1 ist der gewichtete Durchschnitt aller gesamtnotenrelevanten Module
   * auf Grundlage ihrer Leistungspunkte (ECTS).
   */
  berechneModulNotendurchschnitt(): number | null {
    let gewichteteNotensumme = 0;
    let gewichtungssumme = 0;

    for (const sem of this.aktuelleSemesterListe) {
      const module = this.getGeplanteModule(sem.nummer);

      for (const modul of module) {
        // Nur Module mit eingetragener Note berücksichtigen
        if (modul.note === undefined || modul.note === null) {
          continue;
        }

        const gewicht = this.getGewichtungsfaktor(modul);

        if (gewicht === 0) {
          continue;
        }

        gewichteteNotensumme += modul.note * gewicht;
        gewichtungssumme += gewicht;
      }
    }
    if (gewichtungssumme === 0) {
      return null;
    }
    return Math.floor((gewichteteNotensumme / gewichtungssumme) * 100) / 100;
  }

  /**
   * Berechnet die Gesamtnote X gemäß § 15 Abs. 1 der StO 2024.
   * X1 = Modulnotendurchschnitt (75 %)
   * X2 = Bachelorarbeitsnote (15 %)
   * X3 = Kolloquiumsnote (10 %)
   */
  berechneGesamtnote(): number | null {
    const x1 = this.berechneModulNotendurchschnitt();

    if (x1 === null) {
      return null;
    }

    let x2: number | undefined;
    let x3: number | undefined;

    for (const sem of this.aktuelleSemesterListe) {
      const module = this.getGeplanteModule(sem.nummer);

      for (const modul of module) {
        if (modul.note === undefined || modul.note === null) {
          continue;
        }
        // B66 = Bachelorarbeit
        if (modul.modulnummer.toLowerCase() === 'b66') {
          x2 = modul.note;
        }
        // B65 = Bachelorseminar und Abschlusskolloquium
        if (modul.modulnummer.toLowerCase() === 'b65') {
          x3 = modul.note;
        }
      }
    }

    if (x2 === undefined || x3 === undefined) {
      return null;
    }

    const gesamtnote = 0.75 * x1 + 0.15 * x2 + 0.1 * x3;

    const abgeschnitten = Math.floor(gesamtnote * 100) / 100;

    return Math.round(abgeschnitten * 10) / 10;
  }

  /**
   * Gibt die aktuell verfügbare Note zurück.
   * Solange Bachelorarbeit oder Kolloquium fehlen, wird X1 angezeigt.
   * Sobald beide Noten vorhanden sind, wird die Gesamtnote X angezeigt.
   */
  berechneAktuelleNote(): number | null {
    const gesamtnote = this.berechneGesamtnote();

    if (gesamtnote !== null) {
      return gesamtnote;
    }

    return this.berechneModulNotendurchschnitt();
  }
}
