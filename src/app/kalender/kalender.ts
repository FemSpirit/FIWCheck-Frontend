import { Component } from '@angular/core';

// So sieht ein einzelner Tag im Raster aus
export interface Kalendertag {
  datum: Date;
  tagDesMonats: number;
  imAktuellenMonat: boolean;
  istHeute: boolean;
}

@Component({
  imports: [],
  selector: 'app-kalender',
  styleUrl: './kalender.css',
  templateUrl: './kalender.html',
})
export class Kalender {
  // Die Kopfzeile des Kalenders, die Woche beginnt am Montag
  wochentage = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

  // Die Namen der zwölf Monate
  monatsnamen = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];

  // Welcher Monat gerade angezeigt wird. Am Anfang ist es der heutige Monat.
  jahr = new Date().getFullYear();
  monat = new Date().getMonth();

  // Die 42 Tage des Rasters
  tage: Kalendertag[] = [];

  constructor() {
    this.erstelleRaster();
  }

  // Blättert einen Monat zurück
  vorherigerMonat(): void {
    this.monat = this.monat - 1;
    if (this.monat < 0) {
      // Vor dem Januar kommt der Dezember des Vorjahres
      this.monat = 11;
      this.jahr = this.jahr - 1;
    }
    this.erstelleRaster();
  }

  // Blättert einen Monat vor
  naechsterMonat(): void {
    this.monat = this.monat + 1;
    if (this.monat > 11) {
      // Nach dem Dezember kommt der Januar des nächsten Jahres
      this.monat = 0;
      this.jahr = this.jahr + 1;
    }
    this.erstelleRaster();
  }

  // Springt zurück zum heutigen Monat
  zuHeute(): void {
    this.jahr = new Date().getFullYear();
    this.monat = new Date().getMonth();
    this.erstelleRaster();
  }

  // Baut die Liste mit 42 Tagen für den angezeigten Monat
  erstelleRaster(): void {
    const liste: Kalendertag[] = [];

    // Auf welchen Wochentag fällt der 1. des Monats? (Sonntag = 0, Montag = 1, ...)
    const ersterTag = new Date(this.jahr, this.monat, 1);
    let wochentag = ersterTag.getDay();
    if (wochentag === 0) {
      wochentag = 7; // Der Sonntag soll der letzte Tag der Woche sein
    }
    const tageVorDemErsten = wochentag - 1;

    // Wie viele Tage hat dieser Monat und der Monat davor?
    const tageImMonat = new Date(this.jahr, this.monat + 1, 0).getDate();
    const tageImVormonat = new Date(this.jahr, this.monat, 0).getDate();

    // Teil 1: Die letzten Tage des Vormonats (ausgegraut)
    for (let i = tageVorDemErsten - 1; i >= 0; i--) {
      const tag = tageImVormonat - i;
      liste.push(this.erstelleTag(new Date(this.jahr, this.monat - 1, tag), false));
    }

    // Teil 2: Alle Tage des aktuellen Monats
    for (let tag = 1; tag <= tageImMonat; tag++) {
      liste.push(this.erstelleTag(new Date(this.jahr, this.monat, tag), true));
    }

    // Teil 3: Die ersten Tage des Folgemonats, bis das Raster 42 Felder hat (ausgegraut)
    let folgetag = 1;
    while (liste.length < 42) {
      liste.push(this.erstelleTag(new Date(this.jahr, this.monat + 1, folgetag), false));
      folgetag = folgetag + 1;
    }

    this.tage = liste;
  }

  // Macht aus einem Datum einen Tag fürs Raster
  erstelleTag(datum: Date, imAktuellenMonat: boolean): Kalendertag {
    return {
      datum: datum,
      tagDesMonats: datum.getDate(),
      imAktuellenMonat: imAktuellenMonat,
      istHeute: this.istHeute(datum)
    };
  }

  // Ist dieses Datum der heutige Tag?
  istHeute(datum: Date): boolean {
    const heute = new Date();
    return datum.getDate() === heute.getDate()
      && datum.getMonth() === heute.getMonth()
      && datum.getFullYear() === heute.getFullYear();
  }
}