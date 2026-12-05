import { Component, inject, OnInit, signal, DestroyRef } from '@angular/core';
import { SemesterplanService } from '../services/semesterplan.service';
import { UserService } from '../services/user.service';
import type { Modul } from '../semesterplan/semesterplan';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';


//Ordnet Module zu jeweilige Semester
export interface StatistikSemester {
  nummer: number;
  module: Modul[];
}
// Enthält Werte des gesamten Studienfortschritts für task 272
export interface Studienfortschritt {
  gesamtEcts: number; 
  erreichteEcts: number;
  fehlendeEcts: number;
  prozent: number;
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

  // Individuelle StuPO der Studentin
   readonly stupoJahr = signal<number | null>(null);

  // Hinweis zur Verfügbarkeit der StuPO
   readonly stupoHinweis = signal('Die individuelle StuPO wird geladen.');

  // Steuert die Anzeige der bestandenen oder offenen Module
   activeFilter: 'bestanden' | 'offen' = 'bestanden';



      //  Lädt die indv. StuPO aus dem Profil der angemeldeten Studentin
ngOnInit(): void {
  this.userService.getProfil()
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: profil => {
       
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
        console.error('Fehler beim Laden der StuPO:', error);
      
        this.stupoHinweis.set(
          'Die individuelle StuPO konnte nicht geladen werden.'
        );
      }
    });
}

//Prüft ob Module für die indv. StuPO hinterlegt sind
//Wird jetzt vereinfacht damit filter sich nicht wiederholt task 272
get hatStupoModulliste(): boolean {
  return this.stupoModule.length > 0;
}
  get semesterListe(): StatistikSemester[] {

    return this.semesterplanService.personalSemesterListe.map(
      semester => ({
        nummer: semester.nummer,
        module:
          this.semesterplanService.personalGeplanteModuleMap[
            semester.nummer
          ] || []
      })
    );
  }
  
  // Erstellt einen eindeutigen Modulschlüssel anhand der StuPO und Modulnummer
private modulSchluessel(modul: Modul): string { return `${modul.stupo}:${modul.modul_nummer.trim().toLowerCase()}`;}

  //Sammelt alle eingeplanten Module aus den persönliche Semestern und verhindert mehrfaches Modulzählung
get alleGeplantenModule(): Modul[] {
  const moduleMap = new Map<string, Modul>();

  for (const semester of this.semesterListe) {
    for (const modul of semester.module) {

      const schluessel= this.modulSchluessel(modul);
      if (
        !moduleMap.has(schluessel) ||
        modul.statusText === 'bestanden'
      ) { moduleMap.set(schluessel, modul);}
    }
  }
  return Array.from(moduleMap.values());
}

 // Gibt alle bestandenen Module zurück
 get bestandeneModule(): Modul[] {
  return this.alleGeplantenModule.filter( modul => modul.statusText === 'bestanden');
}

 //Gibt alle offen Module aus Sem. von der Stupo zurück
  get offeneModule(): Modul[] {
  const moduleMap = new Map<string, Modul>();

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
get angezeigteModule(): Modul[] {
  return this.activeFilter === 'bestanden'
    ? this.bestandeneModule
    : this.offeneModule;
}

 // Wechselt zwischen bestandenen und offene Modulen
setFilter(filter: 'bestanden' | 'offen'): void {this.activeFilter = filter;}

}
