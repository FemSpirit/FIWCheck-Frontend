import { Component, OnInit, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../shared/auth.service';
import { SemesterplanService } from '../services/semesterplan.service';

@Component({
  selector: 'app-gesch-startseite',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './gesch-startseite.html',
  styleUrl: './gesch-startseite.css'
})
export class GeschStartseite implements OnInit {
  // Header-Daten
  profilName = '';
  heutigesDatum = '';

  // Profildaten & Banner-Logik
  isProfileComplete = true; // Default true, damit der Banner beim Laden nicht kurz aufblitzt
  stupoLabel = 'deiner StuPO';
  istVollzeit = true;

  // KPI-Werte
  ectsBestanden = 0;
  readonly ectsGesamt = 180;
  notenschnitt = 0;
  anzahlBelegteModule = 0;
  aktuellesSemester = 0; // <-- 1. NEU: Property für das Fachsemester

  isLoading = false;

  constructor(
    public authService: AuthService,
    private cdr: ChangeDetectorRef,
    private semesterplanService: SemesterplanService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  /**
   * Initialisiert die Startseite, setzt das aktuelle Datum und abonniert
   * den Live-Profilnamen aus dem AuthService.
   * API-Aufrufe werden nur im Browser ausgeführt (SSR-Schutz).
   */
  ngOnInit(): void {
    this.setzeHeutigesDatum();

    this.authService.profilName$.subscribe((name) => {
      if (name) {
        this.profilName = name;
        this.cdr.detectChanges();
      }
    });

    if (isPlatformBrowser(this.platformId)) {
      this.authService.ladeProfilName();
      this.ladeProfildaten();
      this.ladeKpiDaten();
    }
  }

  /**
   * Formatiert das heutige Datum im deutschen Langformat
   * (z. B. „Samstag, 19. Dezember 2026“) für die Anzeige im Header.
   */
  private setzeHeutigesDatum(): void {
    this.heutigesDatum = new Intl.DateTimeFormat('de-DE', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }).format(new Date());
  }

  /**
   * Lädt das Studentenprofil über den AuthService, bestimmt das passende
   * StuPO-Label sowie die Studienform (Vollzeit/Teilzeit), berechnet das
   * aktuelle Fachsemester und prüft, ob alle Pflicht-Studiendaten gesetzt sind.
   */
  private ladeProfildaten(): void {
    this.isLoading = true;
    this.authService.getStudentprofil().subscribe({
      next: (profil) => {
        if (profil.name) {
          this.profilName = profil.name;
          this.authService.setProfilName(profil.name);
        }

        this.stupoLabel =
          profil.stupoId === 1
            ? 'der StuPO 2024'
            : profil.stupoId === 2
              ? 'der StuPO 2014'
              : 'deiner StuPO';

        this.istVollzeit = profil.vollzeit ?? true;

        // 2. NEU: Fachsemester direkt aus dem Startsemester berechnen
        this.aktuellesSemester = this.berechneAktuellesSemester(profil.startsemester);

        this.isProfileComplete = Boolean(
          profil.stupoId && profil.startsemester && profil.aweVariante
        );

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Ruft alle Semesterpläne über den SemesterplanService ab und berechnet
   * die drei KPI-Werte für das Dashboard:
   * - Bestandene ECTS (Status `bestanden`)
   * - Gewichteter Notenschnitt (nur `bestanden`, `gesamtnotenrelevant` und Note vorhanden)
   * - Anzahl der aktuell belegten Module (Status `belegt`)
   */
  private ladeKpiDaten(): void {
    this.semesterplanService.getSemesterplan().subscribe({
      next: (semesterplaene) => {
        let bestandeneEcts = 0;
        let notenSumme = 0;
        let benoteteEcts = 0;
        let belegteAnzahl = 0;

        for (const plan of semesterplaene) {
          for (const belegung of plan.belegungen) {
            if (belegung.status === 'bestanden') {
              bestandeneEcts += belegung.ects;

              if (belegung.gesamtnotenrelevant && belegung.teilnote !== null) {
                notenSumme += belegung.teilnote * belegung.ects;
                benoteteEcts += belegung.ects;
              }
            }

            if (belegung.status === 'belegt') {
              belegteAnzahl += 1;
            }
          }
        }

        this.ectsBestanden = bestandeneEcts;
        this.notenschnitt = benoteteEcts > 0 ? notenSumme / benoteteEcts : 0;
        this.anzahlBelegteModule = belegteAnzahl;
        this.cdr.detectChanges();
      },
      error: () => {
        // Bleibt im Fehlerfall bei 0
      }
    });
  }

  /**
   * 3. NEU: Berechnet das aktuelle Fachsemester anhand des Startsemesters
   * aus dem Profil (z. B. „WiSe 2024/25“).
   *
   * @param startsemester Startsemester-String aus dem Studentenprofil.
   * @returns Aktuelles Fachsemester (>= 1) oder 0, falls kein gültiges Startsemester gesetzt ist.
   */
  private berechneAktuellesSemester(startsemester: string | null | undefined): number {
    if (!startsemester) return 0;

    const yearMatch = startsemester.match(/\d{4}/);
    if (!yearMatch) return 0;

    const startJahr = parseInt(yearMatch[0], 10);
    const istStartWiSe = /wi|ws/i.test(startsemester);

    const heute = new Date();
    const monat = heute.getMonth() + 1; // 1–12
    let aktuellesJahr = heute.getFullYear();

    // Im Jan–März läuft noch das WiSe vom Vorjahr
    const istAktuellWiSe = monat >= 10 || monat <= 3;
    if (monat <= 3) {
      aktuellesJahr -= 1;
    }

    const startIndex = startJahr * 2 + (istStartWiSe ? 1 : 0);
    const aktuellerIndex = aktuellesJahr * 2 + (istAktuellWiSe ? 1 : 0);

    const fachsemester = aktuellerIndex - startIndex + 1;
    return fachsemester > 0 ? fachsemester : 1;
  }

  /**
   * Berechnet den prozentualen Studienfortschritt auf Basis der bestandenen
   * ECTS im Verhältnis zur Gesamtanzahl (begrenzt auf 0–100 %).
   *
   * @returns Gerundeter Fortschritt in Prozent für die Progressbar.
   */
  get fortschrittProzent(): number {
    if (this.ectsGesamt <= 0) return 0;
    return Math.min(100, Math.round((this.ectsBestanden / this.ectsGesamt) * 100));
  }

/**
   * Berechnet den gewichteten Notenschnitt gemäß StO 2024 (auf 2 Nachkommastellen abgeschnitten).
   */
  get formatierterNotenschnitt(): string {
    const abgeschnitten = Math.floor(this.notenschnitt * 100) / 100;
    return abgeschnitten.toFixed(2).replace('.', ',');
  }
}