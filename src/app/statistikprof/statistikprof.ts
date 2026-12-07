import { Component, signal } from '@angular/core';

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

  // Wechselt zum gewählten Reiter
  waehleReiter(reiter: Reiter): void {
    this.aktiverReiter.set(reiter);
  }
}