import { Component, computed, signal } from '@angular/core';
import { Kohorte } from '../shared/kohorte';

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

    // Fasst die aktuelle Auswahl als Text zusammen
  angezeigtText = computed(() => {
    const kohorte = this.kohorten.find(k => k.id === this.gewaehlteKohorteId());
    const semester = this.gewaehlteFachsemester().join(', ');

    return `${kohorte?.bezeichnung} · Fachsemester ${semester}`;
  });

}