import { Component, signal } from '@angular/core';
import { Kohorte } from '../shared/kohorte';   // NEU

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

  // Wechselt zum gewählten Reiter
  waehleReiter(reiter: Reiter): void {
    this.aktiverReiter.set(reiter);
  }
}