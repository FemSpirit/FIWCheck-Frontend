import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SemesterplanService } from '../services/semesterplan.service';
import {Router} from '@angular/router';

export interface Modul {
  modulId: number;
  modulnummer: string; //z.B. b11, b12
  ects: number; //leistungspunkte
  stupo: number; //2024 oder 2014
  modulBezeichnung: string; //Name des Moduls, z.B. "Programmieren 1"
  empfohlenesSemester: number; //Vollzeit //optional, z.B. 1, 2, 3, 4, 5, 6
  empfohlenesSemester_tz: number; //Teilzeit //optional, z.B. 1, 2, 3, 4, 5, 6, 7, 8, 9, 10
  angebotsSemester: 'wise' | 'sose'; //Wintersemester, Sommersemester
  statusText?: string; //optional, z.B. "belegt / geplant" oder "laut StuPO"
  note?: number; //optional, z.B. 1.0, 2.3, 4.0
}

// Datenstruktur für die Metadaten eines einzelnen Semesters (Kopfdaten/Rahmendaten)
export interface SemesterInfo {
  nummer: number;
  status: string;
  richtwert_ects: number;
}

// Konfiguriert die Klasse als Standalone-Komponente mit HTML-Template und CSS-Stylesheet
@Component({
  selector: 'app-semesterplan',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './semesterplan.html',
  styleUrls: ['./semesterplan.css'],
})

//steuert ob die persönliche Planung oder der StuPO-Vorschlag angezeigt wird
export class Semesterplan implements OnInit {
  private semesterplanService = inject(SemesterplanService);
  activeTab: 'vorschlag' | 'personal' =
    'personal'; /* schaltet um zwischen Fenster "Deine persönliche Planung" und "Algorithmischer Vorschlag für die Semesterplanung " */
  selectedSemester: number | null = null;

  // Vollständige Modulliste
  // Diese Liste enthält alle Module, die in der StuPO definiert sind, und dient als Basis für die persönliche Planung, solange die DB nicht befüllt ist
  readonly alleModuleBasis: Modul[] = [ //solange DB noch nicht läuft //readonly verhindert, dass die Daten während der Laufzeit versehentlich verändert werden
    {
      modulId: 2,
      modulnummer: 'b11',
      stupo: 2024,
      modulBezeichnung: 'Programmieren 1',
      ects: 6,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 1,
    },
    {
      modulId: 4,
      modulnummer: 'b12',
      stupo: 2024,
      modulBezeichnung: 'Rechnerarchitektur/Betriebssysteme',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 1,
    },
    {
      modulId: 5,
      modulnummer: 'b13',
      stupo: 2024,
      modulBezeichnung: 'Grundlegende Konzepte der Informatik',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 1,
    },
    {
      modulId: 6,
      modulnummer: 'b14',
      stupo: 2024,
      modulBezeichnung: 'BWL 1: Grundlagen der BWL',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 1,
    },
    {
      modulId: 7,
      modulnummer: 'b15',
      stupo: 2024,
      modulBezeichnung: 'Mathematik 1',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 1,
    },
    {
      modulId: 8,
      modulnummer: 'b16',
      stupo: 2024,
      modulBezeichnung: 'Fremdsprache 1',
      ects: 4,
      angebotsSemester: 'wise',
      empfohlenesSemester: 1,
      empfohlenesSemester_tz: 3,
    },

    {
      modulId: 9,
      modulnummer: 'b21',
      stupo: 2024,
      modulBezeichnung: 'Programmieren 2',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 2,
    },
    {
      modulId: 10,
      modulnummer: 'b22',
      stupo: 2024,
      modulBezeichnung: 'Mathematik 2',
      ects: 6,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 4,
    },
    {
      modulId: 11,
      modulnummer: 'b23',
      stupo: 2024,
      modulBezeichnung: 'Software-Engineering 1',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 2,
    },
    {
      modulId: 12,
      modulnummer: 'b24',
      stupo: 2024,
      modulBezeichnung: 'Webtechnologien',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 2,
    },
    {
      modulId: 13,
      modulnummer: 'b25',
      stupo: 2024,
      modulBezeichnung: 'BWL 2: Rechnungswesen',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 2,
    },
    {
      modulId: 12,
      modulnummer: 'b26',
      stupo: 2024,
      modulBezeichnung: 'Fremdsprache 2',
      ects: 4,
      angebotsSemester: 'sose',
      empfohlenesSemester: 2,
      empfohlenesSemester_tz: 4,
    },

    {
      modulId: 13,
      modulnummer: 'b31',
      stupo: 2024,
      modulBezeichnung: 'Data Science',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    },
    {
      modulId: 14,
      modulnummer: 'b32',
      stupo: 2024,
      modulBezeichnung: 'Software-Engineering 2',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 3,
    },
    {
      modulId: 15,
      modulnummer: 'b33',
      stupo: 2024,
      modulBezeichnung: 'Datenbanksysteme',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 3,
    },

    {
      modulId: 16,
      modulnummer: 'b34',
      stupo: 2024,
      modulBezeichnung: 'Softwareentwicklungsprojekt',
      ects: 10,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    },

    /* {
      modulnummer: 'b34.1',
      stupo: 2024,
      modulBezeichnung: 'Softwareentwicklungsprojekt',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    },

    {
      modulnummer: 'b34.2',
      stupo: 2024,
      modulBezeichnung: 'Arbeitswelt IT',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    }, */

    {
      modulId: 17,
      modulnummer: 'b35',
      stupo: 2024,
      modulBezeichnung: 'Projektmanagement',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    },
    /* {
      modulnummer: 'b35.1',
      stupo: 2024,
      modulBezeichnung: 'Agiles Projektmanagement',
      ects: 2.5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    },
    {
      modulnummer: 'b35.2',
      stupo: 2024,
      modulBezeichnung: 'Konfliktmanagement und Mediation',
      ects: 2.5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 3,
      empfohlenesSemester_tz: 5,
    }, */

    {
      modulId: 18,
      modulnummer: 'b41',
      stupo: 2024,
      modulBezeichnung: 'Wahlpflichtmodul (Wirtschafts-) Informatik 1',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 4,
      empfohlenesSemester_tz: 4,
    },
    {
      modulId: 19,
      modulnummer: 'b42',
      stupo: 2024,
      modulBezeichnung: 'Wissenschafliches Schreiben',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 4,
      empfohlenesSemester_tz: 8,
    },
    {
      modulId: 20,
      modulnummer: 'b43',
      stupo: 2024,
      modulBezeichnung: 'Fachpraktikum',
      ects: 20,
      angebotsSemester: 'sose',
      empfohlenesSemester: 4,
      empfohlenesSemester_tz: 6,
    },

    {
      modulId: 21,
      modulnummer: 'b51',
      stupo: 2024,
      modulBezeichnung: 'Human Computer Interaction',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz : 7,
    },
    {
      modulId: 22,
      modulnummer: 'b52',
      stupo: 2024,
      modulBezeichnung: 'Verteilte Systeme',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz: 9,
    },
    {
      modulId: 23,
      modulnummer: 'b53',
      stupo: 2024,
      modulBezeichnung: 'Datenschutz und Datensicherheit',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz: 7,
    },
    {
      modulId: 24,
      modulnummer: 'b54',
      stupo: 2024,
      modulBezeichnung: 'Wahlpflichtmodul (Wirtschafts-) Informatik 2',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz: 7,
    },
    {
      modulId: 25,
      modulnummer: 'b55',
      stupo: 2024,
      modulBezeichnung: 'Informatik und Gesellschaft',
      ects: 5,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz: 7,
    },
    {
      modulId: 26,
      modulnummer: 'b56',
      stupo: 2024,
      modulBezeichnung: 'Projekte in der Wirtschaft',
      ects: 6,
      angebotsSemester: 'wise',
      empfohlenesSemester: 5,
      empfohlenesSemester_tz: 9,
    },

    {
      modulId: 27,
      modulnummer: 'b61',
      stupo: 2024,
      modulBezeichnung: 'Modellierung von Informationssystemen',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 8,
    },
    {
      modulId: 28,
      modulnummer: 'b62',
      stupo: 2024,
      modulBezeichnung: 'BWL 3: Berufspraxis IT-Wirtschaft',
      ects: 5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 8,
    },
    {
      modulId: 29,
      modulnummer: 'b63',
      stupo: 2024,
      modulBezeichnung: 'AWE-Modul 1',
      ects: 2,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 4,
    },
    {
      modulId: 30,
      modulnummer: 'b64',
      stupo: 2024,
      modulBezeichnung: 'AWE-Modul 2',
      ects: 2,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 8,
    },
    {
      modulId: 31,
      modulnummer: 'b65',
      stupo: 2024,
      modulBezeichnung: 'Bachelorseminar und Abschlusskolloquium',
      ects: 1.5, //ursprünglich 3 LP aber Bachelorseminiar und Abschlusskolloquium werden zusammengelegt, daher nur 1,5 LP
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 10,
    },
    {
      modulId: 32,
      modulnummer: 'b65.1',
      stupo: 2024,
      modulBezeichnung: 'Bachelorseminar',
      ects: 1.5,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 10,
    },
    {
      modulId: 33,
      modulnummer: 'b66',
      stupo: 2024,
      modulBezeichnung: 'Bachelorarbeit',
      ects: 12,
      angebotsSemester: 'sose',
      empfohlenesSemester: 6,
      empfohlenesSemester_tz: 10,
    },
  ];

  get verfuegbareModule(): Modul[] {

    const eingeplanteModulnummern = new Set(
      Object.values(this.personalGeplanteModuleMap)
        .flat()
        .map(modul => modul.modulnummer)
    );
  
    return this.alleModuleBasis.filter(
      modul => !eingeplanteModulnummern.has(modul.modulnummer)
    );
  }

  // Gibt die persönlichen Semester aus dem gemeinsamen Service zurück
  get personalSemesterListe(): SemesterInfo[] {
    return this.semesterplanService.personalSemesterListe;
  }
  
   // Gibt die persönlich eingeplanten Module pro Semester zurück.
   
  get personalGeplanteModuleMap(): { [semester: number]: Modul[] } {
    return this.semesterplanService.personalGeplanteModuleMap;
  }

  // StuPO-Vorschlag (6 feste Semester im Vollzeitstudium)
  vorschlagSemesterListe: SemesterInfo[] = [
    { nummer: 1, status: 'Wintersemester', richtwert_ects: 30 },
    { nummer: 2, status: 'Sommersemester', richtwert_ects: 30 },
    { nummer: 3, status: 'Wintersemester', richtwert_ects: 30 },
    { nummer: 4, status: 'Sommersemester', richtwert_ects: 30 },
    { nummer: 5, status: 'Wintersemester', richtwert_ects: 31 },
    { nummer: 6, status: 'Sommersemester', richtwert_ects: 29 },
  ];
  // Dictionary/Map: Ordnet jeder Semester-Nummer ein Array der dort eingeplanten Module zu
  vorschlagGeplanteModuleMap: { [semester: number]: Modul[] } = {};

constructor(private router: Router) {}

  // 1. In ngOnInit():
  ngOnInit(): void {
    // Zuletzt vorhandenes persönliches Semester auswählen
this.selectedSemester =
this.personalSemesterListe.length > 0
  ? this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer
  : null;

    // NUR für Tab "vorschlag": ordnet b1x -> 1. Sem, b2x -> 2. Sem, ... zu
    for (let sem = 1; sem <= 6; sem++) {
      this.vorschlagGeplanteModuleMap[sem] = this.alleModuleBasis
        .filter((m) => m.modulnummer.startsWith(`b${sem}`))
        .map((m) => ({ ...m, statusText: 'laut StuPO' }));
    }
  }

readonly moduleMitDetails: Set<number> = new Set([1]);

ModulDetailoeffnen(modulId: number, event: Event): void {
  if (event) {
    event.stopPropagation();
  }
  this.router.navigate(['/moduldetails', modulId], {
    queryParams: { from: 'semesterplan' }
  });
}

  get aktuelleSemesterListe(): SemesterInfo[] {
    return this.activeTab === 'vorschlag'
      ? this.vorschlagSemesterListe
      : this.personalSemesterListe;
  }

  get aktuelleModuleMap(): { [semester: number]: Modul[] } {
    return this.activeTab === 'vorschlag'
      ? this.vorschlagGeplanteModuleMap
      : this.personalGeplanteModuleMap;
  }

  get gefilterteVerfuegbareModule(): Modul[] {
    if (this.activeTab === 'vorschlag' || this.selectedSemester === null) {
      return [];
    }

    const zielSemester = this.selectedSemester;
    // Ungerade = 'wise', Gerade = 'sose'
    const zielTurnus: 'wise' | 'sose' = zielSemester % 2 === 1 ? 'wise' : 'sose';

    return this.verfuegbareModule.filter(
      (modul) =>
        modul.empfohlenesSemester === zielSemester || modul.angebotsSemester === zielTurnus,
    );
  }

  setTab(tab: 'vorschlag' | 'personal'): void {
    this.activeTab = tab;
    if (tab === 'vorschlag') {
      this.selectedSemester = 1;
    } else {
      this.selectedSemester =
        this.personalSemesterListe.length > 0
          ? this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer
          : null;
    }
  }

  selectSemester(nummer: number): void {
    this.selectedSemester = nummer;
  }

  /**
   * author @krakersiq
   * Legt beim Klick auf "neues Semester hinzufügen +" direkt das nächste Semester an
   * und zählt unbegrenzt hoch (1 = WiSe, 2 = SoSe, 3 = WiSe, ..., 7 = WiSe, ...)
   *   WEITERE IDEE: wenn man über 10 Semester hinzufügt sollte man drauf aufmerksam gemacht werden, bzw nach etwas gefragt werden //nur was?
   */
  neuesSemesterHinzufuegen(): void { //:void es wird kein Wert zurückgegeben, sondern es wir nur der Zustand der Klasse verändert //verändert nur Daten im Hintergrund
    const naechsteNummer = this.personalSemesterListe.length + 1; //Semesterliste im Tab 'personal' zählt wie viele Semester es bereits gibt und durch +1 ensteht die nächste Nummer z.b. sind 2 Sem vorhanden wird nächstenummer zu 3
    let turnusLabel = 'Sommersemester'; //Man geht erst einmal davon aus, dass es ein 'Sommersemester' ist
    if (naechsteNummer % 2 === 1) { //Nur wenn beim Teilen durch 2 ein Rest von 1 bleibt (ungerade Zahl), wird der Text auf 'Wintersemester' geändert.
      turnusLabel = 'Wintersemester'; //notiz an mich; wise ist ungerade, ss ist gerade
    }
    console.log(`Semester ${naechsteNummer} (${turnusLabel}) angelegt.`, this.gefilterteVerfuegbareModule); //debug k
    

    const neuesSemester: SemesterInfo = {
      nummer: naechsteNummer,
      status: turnusLabel,
      richtwert_ects: 30,
    };

    this.personalSemesterListe.push(neuesSemester);
    this.personalGeplanteModuleMap[naechsteNummer] = [];
    this.selectedSemester = naechsteNummer;
  }

  /**
   * Entfernt das zuletzt hinzugefügte Semester und legt dessen geplante Module
   * wieder zurück in verfuegbareModule (in ursprünglicher Reihenfolge).
   */
  letztesSemesterEntfernen(event: Event): void {
    event.stopPropagation();
    if (this.personalSemesterListe.length === 0) {
      return;
    }

    const entferntesSemester = this.personalSemesterListe.pop()!;
    
    delete this.personalGeplanteModuleMap[entferntesSemester.nummer];

    if (this.personalSemesterListe.length > 0) {
      this.selectedSemester =
        this.personalSemesterListe[this.personalSemesterListe.length - 1].nummer;
    } else {
      this.selectedSemester = null;
    }
  }

  getGeplanteModule(semesterNummer: number | null): Modul[] {
    if (semesterNummer === null) {
      return [];
    }
    return this.aktuelleModuleMap[semesterNummer] || [];
  }

  getGeplante_ects(semesterNummer: number): number {
  const module = this.getGeplanteModule(semesterNummer);

  // Im Tab "Algorithmischer Vorschlag" alle geplanten ECTS anzeigen
  if (this.activeTab === 'vorschlag') {
    return module.reduce((summe, mod) => summe + mod.ects, 0);
  }

  // Im Tab "Persönliche Planung" nur ECTS von bestandenen Modulen zählen
  return module
    .filter((mod) => mod.statusText === 'bestanden')
    .reduce((summe, mod) => summe + mod.ects, 0);
}

  getFortschrittProzent(semesterNummer: number): number {
    const sem = this.aktuelleSemesterListe.find((s) => s.nummer === semesterNummer);
    const richtwert = sem ? sem.richtwert_ects : 30;
    const aktuell = this.getGeplante_ects(semesterNummer);
    return Math.min(100, (aktuell / richtwert) * 100);
  }

  modulHinzufuegen(modul: Modul): void {
    if (this.activeTab !== 'personal' || this.selectedSemester === null) {
      return;
    }

    if (!this.personalGeplanteModuleMap[this.selectedSemester]) {
      this.personalGeplanteModuleMap[this.selectedSemester] = [];
    }

    this.personalGeplanteModuleMap[this.selectedSemester].push({
      ...modul,
      statusText: 'belegt / geplant',
    });
  }

  offenesNotenModul: string | null = null;
  notenOptionen: number[] = [1.0, 1.3, 1.7, 2.0, 2.3, 2.7, 3.0, 3.3, 3.7, 4.0]; //5.0 kann nicht gesetzt werden

  // Öffnet das Dropdown für genau dieses Modul (oder schließt es wieder)
  toggleNotenDropdown(modulNummer: string): void {
    this.offenesNotenModul = this.offenesNotenModul === modulNummer ? null : modulNummer;
  }

  // Übernimmt die angeklickte Note ins Modul und schließt das Dropdown
  // wenn Note eingetragen wurde steht im Modul-Objekt die Note und der Status wird auf "bestanden" oder "nicht bestanden" gesetzt
  noteSetzen(modul: Modul, note: number | undefined): void {
    if (note === undefined) {
      modul.note = undefined;
      modul.statusText = 'belegt / geplant';
    } else if (note > 4.0) {
      modul.note = undefined;
      modul.statusText = 'nicht bestanden';
    } else {
      modul.note = note;
      modul.statusText = 'bestanden';
    }

    this.offenesNotenModul = null;
  }

  modulEntfernen(modul: Modul): void {
    if (this.activeTab !== 'personal' || this.selectedSemester === null) {
      return;
    }

    const aktuelleListe = this.personalGeplanteModuleMap[this.selectedSemester] || [];
    this.personalGeplanteModuleMap[this.selectedSemester] = aktuelleListe.filter(
      (m) => m.modulnummer !== modul.modulnummer,
    );
  }

}