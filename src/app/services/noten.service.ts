import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class NotenService {
  notenschnitt = signal<number | null>(null);

  setNotenschnitt(note: number | null): void {
    this.notenschnitt.set(note);
  }
}