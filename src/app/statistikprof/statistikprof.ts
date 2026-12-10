import { Component, computed, signal } from '@angular/core';
import { Kohorte } from '../shared/kohorte';
import { StatistikModul } from '../shared/statistik-modul';
import { Kohortenstatistik } from '../shared/kohortenstatistik';

// Die zwei Reiter der Seite
type Reiter = 'kennzahlen' | 'diagramme';

@Component({
  imports: [],
  selector: 'app-statistikprof',
  styleUrl: './statistikprof.css',
  templateUrl: './statistikprof.html',
})
export class Statistikprof {

  // Merkt sich, welcher Reiter gerade offen ist (am Anfang: Kennzahlen)
  aktiverReiter = signal<Reiter>('kennzahlen');

  // Beispieldaten, später kommen die Kohorten aus dem Backend
  kohorten: Kohorte[] = [
    { id: 1, bezeichnung: 'WS 2023/24', anzahlStudierende: 22 },
    { id: 2, bezeichnung: 'SoSe 2024', anzahlStudierende: 31 },
    { id: 3, bezeichnung: 'WS 2024/25', anzahlStudierende: 27 },
    { id: 4, bezeichnung: 'SoSe 2025', anzahlStudierende: null }
  ];

  // Merkt sich die Nummer der gewählten Kohorte (am Anfang: die erste)
  gewaehlteKohorteId = signal<number>(this.kohorten[0].id);

    // Alle Fachsemester, die zur Auswahl stehen
  alleFachsemester: number[] = [1, 2, 3, 4, 5, 6];

  // Merkt sich die gewählten Fachsemester (am Anfang: 1 bis 3)
  gewaehlteFachsemester = signal<number[]>([1, 2, 3]);

    // Beispieldaten, später kommt die Modulliste aus dem Backend
  alleModule: StatistikModul[] = [
    { id: 1, name: 'Programmierung 1' },
    { id: 2, name: 'Rechnerarchitektur/Betriebssysteme' },
    { id: 3, name: 'Mathematik 2' },
    { id: 4, name: 'Webtechnologien' },
    { id: 5, name: 'BWL 2' },
    { id: 6, name: 'Wissenschaftliches Schreiben' },
    { id: 7, name: 'Wahlpflichtmodul 1' },
    { id: 8, name: 'Datenbanken' },
    { id: 9, name: 'Software Engineering' },
    { id: 10, name: 'Fachpraktikum' },
    { id: 11, name: 'Wahlpflichtmodul 2' },
    { id: 12, name: 'Bachelorarbeit' }
  ];

  // Merkt sich die Nummern der gewählten Module (am Anfang: keins, also alle)
  gewaehlteModulIds = signal<number[]>([]);

  // Merkt sich, ob die Modulliste aufgeklappt ist
  modulListeOffen = signal<boolean>(false);

    // Beispieldaten, später kommen die Statistiken aus dem Backend
  statistiken: Kohortenstatistik[] = [
    { kohorteId: 1, mittlererFortschritt: 62, abgeschlosseneModule: [120, 98, 31, 9, 2, 0] },
    { kohorteId: 2, mittlererFortschritt: 48, abgeschlosseneModule: [160, 104, 18, 4, 0, 0] },
    { kohorteId: 3, mittlererFortschritt: 24, abgeschlosseneModule: [118, 12, 0, 0, 0, 0] }
  ];

  // Wechselt zum gewählten Reiter
  waehleReiter(reiter: Reiter): void {
    this.aktiverReiter.set(reiter);
  }

  // Wechselt zur gewählten Kohorte
  waehleKohorte(id: number): void {
    this.gewaehlteKohorteId.set(id);
  }
    // Wählt ein Fachsemester an oder ab (mindestens eins bleibt gewählt)
  waehleFachsemester(semester: number): void {
    const aktuell = this.gewaehlteFachsemester();

    if (aktuell.includes(semester)) {
      if (aktuell.length > 1) {
        this.gewaehlteFachsemester.set(aktuell.filter(s => s !== semester));
      }
    } else {
      this.gewaehlteFachsemester.set([...aktuell, semester].sort((a, b) => a - b));
    }
  }

    // Klappt die Modulliste auf oder zu
  schalteModulListe(): void {
    this.modulListeOffen.set(!this.modulListeOffen());
  }

  // Wählt ein Modul an oder ab
  waehleModul(id: number): void {
    const aktuell = this.gewaehlteModulIds();

    if (aktuell.includes(id)) {
      this.gewaehlteModulIds.set(aktuell.filter(m => m !== id));
    } else {
      this.gewaehlteModulIds.set([...aktuell, id]);
    }
  }

  // Setzt Fachsemester und Module zurück (die Kohorte bleibt)
  setzeAuswahlZurueck(): void {
    this.gewaehlteFachsemester.set([1, 2, 3]);
    this.gewaehlteModulIds.set([]);
    this.modulListeOffen.set(false);
  }


    // Die gewählten Module mit Namen (für die Chips)
  gewaehlteModule = computed(() => {
    return this.alleModule.filter(m => this.gewaehlteModulIds().includes(m.id));
  });

  // Beschriftung des Dropdowns
  modulText = computed(() => {
    const anzahl = this.gewaehlteModulIds().length;

    if (anzahl === 0) {
      return 'Alle Module';
    }

    return anzahl === 1 ? '1 Modul ausgewählt' : `${anzahl} Module ausgewählt`;
  });

    // Die gewählte Kohorte als ganzer Eintrag
  gewaehlteKohorte = computed(() => {
    return this.kohorten.find(k => k.id === this.gewaehlteKohorteId());
  });

  // Statistik der gewählten Kohorte (gibt es keine, ist der Wert leer)
  aktuelleStatistik = computed(() => {
    return this.statistiken.find(s => s.kohorteId === this.gewaehlteKohorteId());
  });

  // Leistungspunkte, die im Studium insgesamt erreichbar sind
  maxLp = 180;

  // Breite des Fortschrittsbalkens in Prozent
  fortschrittProzent = computed(() => {
    const statistik = this.aktuelleStatistik();

    if (!statistik) {
      return 0;
    }

    return Math.min(100, Math.round(statistik.mittlererFortschritt / this.maxLp * 100));
  });

    // Abgeschlossene Module je gewähltem Fachsemester (für die Zahlenkacheln)
  semesterKacheln = computed(() => {
    const statistik = this.aktuelleStatistik();

    if (!statistik) {
      return [];
    }

    return this.gewaehlteFachsemester().map(semester => ({
      semester: semester,
      anzahl: statistik.abgeschlosseneModule[semester - 1]
    }));
  });

    // Fasst die aktuelle Auswahl als Text zusammen
  angezeigtText = computed(() => {
    const kohorte = this.kohorten.find(k => k.id === this.gewaehlteKohorteId());
    const semester = this.gewaehlteFachsemester().join(', ');

    return `${kohorte?.bezeichnung} · Fachsemester ${semester} · ${this.modulText()}`;  });

}