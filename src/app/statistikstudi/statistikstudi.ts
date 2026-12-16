import { Component, inject, OnInit, signal, DestroyRef } from '@angular/core';
import { SemesterplanService } from '../services/semesterplan.service';
import type { SemesterplanResponse } from '../services/semesterplan.service';
import { UserService } from '../services/user.service';
import { AuthService } from '../shared/auth.service';

import type { Modul } from '../semesterplan/semesterplan';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { takeUntil } from 'rxjs';


// Enthält nur die für die Statistik benötigten Moduldaten
interface StatistikModul {
  modulId: number;
  modulnummer: string;
  modulBezeichnung: string;
  ects: number;
  statusText?: string;
  stupo: number | null;
}
// Ordnet Module den jeweiligen Semestern zu
export interface StatistikSemester {
  nummer: number;
  module: StatistikModul[];
  richtwert: number;
}

// Enthält Werte des gesamten Studienfortschritts für task 272
export interface Studienfortschritt {
  gesamtEcts: number; 
  erreichteEcts: number;
  fehlendeEcts: number;
  prozent: number;
}

// Enthält den Studienfortschritt eines einzelnen Semesters
export interface Semesterfortschritt {
  nummer: number;
  eingeplanteEcts: number;
  erreichteEcts: number;
  bestandeneModule: number;
  fehlendeEcts: number;
  zielEcts: number;
  offeneModule: number;
  prozent: number | null;
}


@Component({
  imports: [CommonModule],
  selector: 'app-statistikstudi',
  styleUrl: './statistikstudi.css',
  templateUrl: './statistikstudi.html',
})
export class Statistikstudi implements OnInit {
  private semesterplanService = inject(SemesterplanService);
  private userService = inject(UserService);
  private destroyRef = inject(DestroyRef);
  private authService = inject(AuthService);

  //Gespeicherte Semesterpläne und Belegungen aus dem Backend
  readonly gespeicherteSemesterplaene =
  signal<SemesterplanResponse[]>([]);

  // Individuelle StuPO der Studentin
   readonly stupoJahr = signal<number | null>(null);

  // Hinweis zur Verfügbarkeit der StuPO
   readonly stupoHinweis = signal('Die individuelle StuPO wird geladen.');

  // Ladezustände der Profil und Belegungsanfragen
   readonly profilWirdGeladen = signal(false);
   readonly belegungenWerdenGeladen = signal(false);

  // Fehlerzustand beim Laden der Statistik
   readonly ladeFehler = signal(false);

  // Prüft ob noch Daten aus dem Backend geladen werden
  get istAmLaden(): boolean {
  return this.profilWirdGeladen() ||
         this.belegungenWerdenGeladen();
} 
   // Prüft, ob alle Statistikdaten erfolgreich geladen wurden
    get erfolgreichGeladen(): boolean {
    return this.authService.getRole() === 'student' &&
         !this.istAmLaden &&
         !this.ladeFehler();
} 

  // Steuert die Anzeige der bestandenen oder offenen Module
   activeFilter: 'bestanden' | 'offen' = 'bestanden';



      //  Lädt die indv. StuPO aus dem Profil der angemeldeten Studentin
ngOnInit(): void {

  // Reagiert auf eine Anmeldung oder Abmeldung
  this.authService.loggedInChange
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe(() => {
      this.statistikZuruecksetzen();
      this.ladeDatenDerStudentin();
    });

  this.ladeDatenDerStudentin();
}

// Lädt ausschließlich Daten einer angemeldeten Studentin
//laufende Profilanfrage und die laufende Belegungsanfrage 
// sollen bei einem Wechsel 
// des Anmeldestatus abgebrochen werden
private ladeDatenDerStudentin(): void {

  if (this.authService.getRole() !== 'student') {
    return;
  }
  this.ladeFehler.set(false);
  this.profilWirdGeladen.set(true);
  this.belegungenWerdenGeladen.set(true);

  this.stupoHinweis.set('Die individuelle StuPO wird geladen.');

  this.ladeGespeicherteBelegungen();
  this.userService.getProfil()
    .pipe( takeUntil(this.authService.loggedInChange),takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: profil => {

          this.profilWirdGeladen.set(false);
       
        const treffer = String(profil.stupoGueltigAb ?? '')
          .match(/\b(2014|2024)\b/);

        const jahr = treffer ? Number(treffer[1]) : null;
        this.stupoJahr.set(jahr);
       

        if (this.hatStupoModulliste) {
          this.stupoHinweis.set(
            'Grundlage: StuPO ' + jahr +
            ' – AWE-Varianten noch nicht berücksichtigt.'
          );
        } else {
          this.stupoHinweis.set(
            'Für deine StuPO ist noch keine Modulliste verfügbar.');
        }
      },

      error: (error) => {

        this.profilWirdGeladen.set(false);
        this.ladeFehler.set(true);
        console.error('Fehler beim Laden der StuPO:', error);
      
        this.stupoHinweis.set(
          'Die individuelle StuPO konnte nicht geladen werden.'
        );
      }
    });
}

//Lädt die gespeicherten Belegungen aus dem Backend
private ladeGespeicherteBelegungen(): void {
  this.semesterplanService.getSemesterplan()
    .pipe(takeUntil(this.authService.loggedInChange),takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: semesterplaene => {
        this.gespeicherteSemesterplaene.set(semesterplaene);
        this.belegungenWerdenGeladen.set(false);
      },
      error: (error) => {
        this.gespeicherteSemesterplaene.set([]);
        this.belegungenWerdenGeladen.set(false);
        this.ladeFehler.set(true);
        console.error('Fehler beim Laden der Belegungen.', error);
      }
    });
}
// Entfernt die Statistikdaten beim Wechsel des Anmeldestatus
private statistikZuruecksetzen(): void {
  this.gespeicherteSemesterplaene.set([]);
  this.stupoJahr.set(null);
  this.profilWirdGeladen.set(false);
  this.belegungenWerdenGeladen.set(false);
  this.ladeFehler.set(false);
  this.stupoHinweis.set('Bitte melde dich an.');
  this.activeFilter = 'bestanden';
}

//Prüft ob Module für die indv. StuPO hinterlegt sind
//Wird jetzt vereinfacht damit filter sich nicht wiederholt task 272
get hatStupoModulliste(): boolean {
  return this.stupoModule.length > 0;
}
  get semesterListe(): StatistikSemester[] {

    return this.gespeicherteSemesterplaene().map(
      semesterplan => ({
  
        nummer: semesterplan.semester,
        richtwert: 30,
  
        module: [...semesterplan.belegungen]
          .sort((a, b) =>
            (b.versuchsnummer ?? 0) -
            (a.versuchsnummer ?? 0)
          )
          .map(belegung => ({
  
            modulId: belegung.modulId,
            modulnummer: belegung.modulnummer,
            modulBezeichnung: belegung.modulName,
            ects: belegung.ects,
            stupo: this.stupoJahr(),
  
            statusText: this.mapModulstatus(belegung.status)
  
          }))
      })
    );
  }
  
  // Überträgt den Backend-Status in das Frontend-Format
private mapModulstatus(status: string): string {
  const normalisiert = status?.trim().toLowerCase()
    .replace(/[_-]+/g, ' ');

  switch (normalisiert) {
    case 'bestanden':
      return 'bestanden';

    case 'nicht bestanden':
    case 'durchgefallen':
      return 'nicht bestanden';

    case 'belegt':
      return 'belegt';

    case 'geplant':
      return 'geplant';

    default:
      return normalisiert || 'Status unbekannt';
  }
}

  // Erstellt einen eindeutigen Modulschlüssel anhand der StuPO und Modulnummer
private modulSchluessel(modul: StatistikModul): string { return `${modul.stupo}:${modul.modulnummer.trim().toLowerCase()}`;}

//KORREKTUR
// Ordnet jedes Modul eindeutig einem Semester zu
private get eindeutigeModulZuordnungen(): Map<
  string,
  { semesterNummer: number; modul: StatistikModul }
> {

  const moduleMap = new Map<
    string,
    { semesterNummer: number; modul: StatistikModul }
  >();

  const semesterListe = [...this.semesterListe]
    .sort((a, b) => a.nummer - b.nummer);

  for (const semester of semesterListe) {

    for (const modul of semester.module) {

      const schluessel = this.modulSchluessel(modul);
      const vorhanden = moduleMap.get(schluessel);

      if (
        !vorhanden ||
        (
          vorhanden.modul.statusText !== 'bestanden' &&
          modul.statusText === 'bestanden'
        )
      ) {
        moduleMap.set(schluessel, {
          semesterNummer: semester.nummer,
          modul: modul
        });
      }
    }
  }

  return moduleMap;
}

// Gibt alle eingeplanten Module ohne Mehrfachzählung zurück
get alleGeplantenModule(): StatistikModul[] {
  return Array.from(
    this.eindeutigeModulZuordnungen.values()
  ).map(eintrag => eintrag.modul);
}

 // Gibt alle bestandenen Module zurück
 get bestandeneModule(): StatistikModul[] {
  return this.alleGeplantenModule.filter( modul => modul.statusText === 'bestanden');
}

 //Gibt alle offen Module aus Sem. von der Stupo zurück
  get offeneModule(): StatistikModul[] {
  const moduleMap = new Map<string, StatistikModul>();

  // Bereits eingeplante Module übernehmen
  for (const modul of this.alleGeplantenModule) {
    moduleMap.set(
      this.modulSchluessel(modul),
      modul
    );
  }
  // Noch nicht eingeplante StuPO-Module ergänzen
  // Hier ebenso
  for (const modul of this.stupoModule) {

    const schluessel = this.modulSchluessel(modul);
    if (!moduleMap.has(schluessel)) {
      moduleMap.set(schluessel, {
        ...modul,
        statusText: 'nicht eingeplant'});
    }
  }

  // Bereits bestandene Module ausschließen
  return Array.from(moduleMap.values()).filter(
    modul => modul.statusText !== 'bestanden');
}

// Gibt alle hinterlegten Module der StuPo ohne Mehrfachzählung zurück, deswegen Map
get stupoModule(): Modul[] {
  const moduleMap = new Map<string, Modul>();

  for (const modul of this.semesterplanService.alleModuleBasis) {

    if (modul.stupo !== this.stupoJahr()) {
      continue;
    }
    moduleMap.set(this.modulSchluessel(modul), modul);
  }
  return Array.from(moduleMap.values());
}

// Berechnet die erreichten/fehlenden ECTS und Studienfortschritt mit StuPO
 
get studienfortschritt(): Studienfortschritt | null {
  const stupoModule = this.stupoModule;

  // Keine Berechnung ohne verfügbare StuPO Modulliste
  if (stupoModule.length === 0) {
    return null;
  }

  // ECTS der StuPO berechnen
  const gesamtEcts = stupoModule.reduce(
    (summe, modul) => summe + modul.ects,0);

  if (gesamtEcts <= 0) {return null;}

  // Eindeutige Schlüssel der bestandenen Module 
  const bestandeneModulschluessel = new Set(
    this.bestandeneModule.map(modul => this.modulSchluessel(modul))
  );

  // ECTS der bestandenen StuPO Module berechnen
  const erreichteEcts = stupoModule
    .filter(modul =>
      bestandeneModulschluessel.has(this.modulSchluessel(modul)))
    .reduce((summe, modul) => summe + modul.ects,0);

  // ECTS was noch fehlt berechnen
  const fehlendeEcts = Math.max( 0,
    gesamtEcts - erreichteEcts
  );

  // Studienfortschritt in Prozent berechnen
  const prozent = (erreichteEcts / gesamtEcts) * 100;

  return {
    gesamtEcts,erreichteEcts,fehlendeEcts,prozent};
}

 // Gibt die Module dem ausgewählten Filter zurück
get angezeigteModule(): StatistikModul[] {
  return this.activeFilter === 'bestanden'
    ? this.bestandeneModule
    : this.offeneModule;
}
// Berechnet den Studienfortschritt je Semester
get semesterFortschritte(): Semesterfortschritt[] {

  const modulZuordnungen = Array.from(
    this.eindeutigeModulZuordnungen.values());

  return this.semesterListe.map(semester => {

    // Eindeutig zugeordnete Module des Semesters
    const module = modulZuordnungen
      .filter(eintrag =>
        eintrag.semesterNummer === semester.nummer
      )
      .map(eintrag => eintrag.modul);

    // Bestandene Module des Semesters
    const bestandeneModule = module.filter(
      modul => modul.statusText === 'bestanden'
    );
    // Vorgesehene ECTS des Semesters
    const zielEcts = semester.richtwert;

    // Eingeplante ECTS berechnen
    const eingeplanteEcts = module.reduce(
      (summe, modul) => summe + modul.ects, 0
    );

    // Erreichte ECTS berechnen
    const erreichteEcts = bestandeneModule.reduce(
      (summe, modul) => summe + modul.ects, 0
    );
     // Fehlende ECTS bis zum Semesterziel
     const fehlendeEcts = Math.max(
      0, eingeplanteEcts - erreichteEcts
    );

    // Anzahl der offenen Module berechnen
    const offeneModule =
      module.length - bestandeneModule.length;

    // Prozentualen Fortschritt berechnen
    const prozent = eingeplanteEcts > 0
      ? (erreichteEcts / eingeplanteEcts) * 100
      : null;

    return {
      nummer: semester.nummer,
      eingeplanteEcts,
      fehlendeEcts,
      zielEcts,
      erreichteEcts,
      bestandeneModule: bestandeneModule.length,
      offeneModule,
      prozent
    };
  });
}

 // Wechselt zwischen bestandenen und offene Modulen
setFilter(filter: 'bestanden' | 'offen'): void {this.activeFilter = filter;}

}