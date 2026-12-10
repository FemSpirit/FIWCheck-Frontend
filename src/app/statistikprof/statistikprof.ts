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
    { id: 1, name: 'Programmierung 1', fachsemester: 1 },
    { id: 2, name: 'Rechnerarchitektur/Betriebssysteme', fachsemester: 1 },
    { id: 3, name: 'Mathematik 2', fachsemester: 2 },
    { id: 4, name: 'Webtechnologien', fachsemester: 2 },
    { id: 5, name: 'BWL 2', fachsemester: 2 },
    { id: 6, name: 'Wissenschaftliches Schreiben', fachsemester: 3 },
    { id: 7, name: 'Wahlpflichtmodul 1', fachsemester: 3 },
    { id: 8, name: 'Datenbanken', fachsemester: 4 },
    { id: 9, name: 'Software Engineering', fachsemester: 4 },
    { id: 10, name: 'Fachpraktikum', fachsemester: 5 },
    { id: 11, name: 'Wahlpflichtmodul 2', fachsemester: 5 },
    { id: 12, name: 'Bachelorarbeit', fachsemester: 6 }
  ];

  // Merkt sich die Nummern der gewählten Module (am Anfang: keins, also alle)
  gewaehlteModulIds = signal<number[]>([]);

  // Merkt sich, ob die Modulliste aufgeklappt ist
  modulListeOffen = signal<boolean>(false);

   // Beispieldaten, später kommen die Statistiken aus dem Backend
  statistiken: Kohortenstatistik[] = [
    {
      kohorteId: 1,
      mittlererFortschritt: 62,
      abgeschlosseneModule: [120, 98, 31, 9, 2, 0],
      modulErgebnisse: [
        { modulId: 1, abgeschlossen: 21 },
        { modulId: 2, abgeschlossen: 18 },
        { modulId: 3, abgeschlossen: 17 },
        { modulId: 4, abgeschlossen: 20 },
        { modulId: 5, abgeschlossen: 19 },
        { modulId: 6, abgeschlossen: 18 },
        { modulId: 7, abgeschlossen: 15 },
        { modulId: 8, abgeschlossen: 14 },
        { modulId: 9, abgeschlossen: 12 },
        { modulId: 10, abgeschlossen: 8 },
        { modulId: 11, abgeschlossen: 5 },
        { modulId: 12, abgeschlossen: 2 }
      ]
    },
    {
      kohorteId: 2,
      mittlererFortschritt: 48,
      abgeschlosseneModule: [160, 104, 18, 4, 0, 0],
      modulErgebnisse: [
        { modulId: 1, abgeschlossen: 27 },
        { modulId: 2, abgeschlossen: 24 },
        { modulId: 3, abgeschlossen: 22 },
        { modulId: 4, abgeschlossen: 26 },
        { modulId: 5, abgeschlossen: 25 },
        { modulId: 6, abgeschlossen: 20 },
        { modulId: 7, abgeschlossen: 17 },
        { modulId: 8, abgeschlossen: 12 },
        { modulId: 9, abgeschlossen: 9 },
        { modulId: 10, abgeschlossen: 3 },
        { modulId: 11, abgeschlossen: 1 },
        { modulId: 12, abgeschlossen: 0 }
      ]
    },
    {
      kohorteId: 3,
      mittlererFortschritt: 24,
      abgeschlosseneModule: [118, 12, 0, 0, 0, 0],
      modulErgebnisse: [
        { modulId: 1, abgeschlossen: 24 },
        { modulId: 2, abgeschlossen: 19 },
        { modulId: 3, abgeschlossen: 6 },
        { modulId: 4, abgeschlossen: 5 },
        { modulId: 5, abgeschlossen: 7 },
        { modulId: 6, abgeschlossen: 0 },
        { modulId: 7, abgeschlossen: 0 },
        { modulId: 8, abgeschlossen: 0 },
        { modulId: 9, abgeschlossen: 0 },
        { modulId: 10, abgeschlossen: 0 },
        { modulId: 11, abgeschlossen: 0 },
        { modulId: 12, abgeschlossen: 0 }
      ]
    }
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

    // Umfang des Rings: 2 · π · Radius (der Radius ist 54)
  ringUmfang = 2 * Math.PI * 54;

  // Länge des gefüllten Ringstücks und der Lücke (Wert für stroke-dasharray)
  ringDash = computed(() => {
    const statistik = this.aktuelleStatistik();

    if (!statistik) {
      return `0 ${this.ringUmfang.toFixed(1)}`;
    }

    const lp = Math.min(statistik.mittlererFortschritt, this.maxLp);
    const gefuellt = this.ringUmfang * lp / this.maxLp;

    return `${gefuellt.toFixed(1)} ${(this.ringUmfang - gefuellt).toFixed(1)}`;
  });

    // Säulen für das Diagramm: je gewähltem Fachsemester die Zahl und die Höhe in Pixel
  saeulen = computed(() => {
    const kacheln = this.semesterKacheln();
    const hoechster = Math.max(1, ...kacheln.map(k => k.anzahl));

    return kacheln.map(k => ({
      semester: k.semester,
      wert: k.anzahl,
      hoehe: Math.max(4, Math.round(k.anzahl / hoechster * 150))
    }));
  });

    // Modulauswertung: je gewähltem Fachsemester die gewählten Module mit ihren Zahlen
  modulGruppen = computed(() => {
    const statistik = this.aktuelleStatistik();
    const anzahl = this.gewaehlteKohorte()?.anzahlStudierende;

    if (!statistik || !anzahl) {
      return [];
    }

    const gewaehlteIds = this.gewaehlteModulIds();
    const sichtbareModule = gewaehlteIds.length > 0
      ? this.alleModule.filter(m => gewaehlteIds.includes(m.id))
      : this.alleModule;

    return this.gewaehlteFachsemester()
      .map(semester => ({
        semester: semester,
        module: sichtbareModule
          .filter(m => m.fachsemester === semester)
          .map(m => {
            const ergebnis = statistik.modulErgebnisse.find(e => e.modulId === m.id);
            const abgeschlossen = ergebnis ? ergebnis.abgeschlossen : 0;

            return {
              name: m.name,
              abgeschlossen: abgeschlossen,
              nochNicht: anzahl - abgeschlossen,
              prozent: Math.round(abgeschlossen / anzahl * 100)
            };
          })
      }))
      .filter(gruppe => gruppe.module.length > 0);
  });

    // Fasst die aktuelle Auswahl als Text zusammen
  angezeigtText = computed(() => {
    const kohorte = this.kohorten.find(k => k.id === this.gewaehlteKohorteId());
    const semester = this.gewaehlteFachsemester().join(', ');

    return `${kohorte?.bezeichnung} · Fachsemester ${semester} · ${this.modulText()}`;  });

}