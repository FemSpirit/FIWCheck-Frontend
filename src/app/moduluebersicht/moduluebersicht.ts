import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';import { ModulService, ModulUebersicht } from '../modul.service';
import { RouterLink } from '@angular/router';


export interface Module
{
  modul_id?: number;
  modulnummer?: string;
  bezeichnung: string;
  semester: number;
  ects: number;
  status?: "offen" | "belegt" | "bestanden" | "nicht_bestanden" | "vorgemerkt";
  fachgruppe: "Informatik" | "Wirtschaft" | "Praxis" | "Fachuebergreifend";
  raster_groesse_vz?: number;
}

type ReiterTyp = 'moduleGeneral' | 'moduleEigene' | 'stupo';

// Eine Zeile im Semesterraster: die Nummer des Semesters und die Module darin
interface SemesterZeile<T>
{
  nummer: number;
  module: T[];
}

@Component({
  imports: [RouterLink],
  selector: 'app-moduluebersicht',
  styleUrl: './moduluebersicht.css',
  templateUrl: './moduluebersicht.html',
})


export class Moduluebersicht implements OnInit 
{
    private modulService = inject(ModulService);
    modulListe: ModulUebersicht[] = [];
    private cdr = inject(ChangeDetectorRef);

   ngOnInit(): void {
    this.modulService.getAllModules().subscribe({

      // Wenn die Module erfolgreich vom Backend ankommen:
      next: (daten) => {

        // 1. Module nach Modulnummer sortieren (B11, B12, B13, ...)
        const sortierteModule = daten.sort((erstes, zweites) => {
          return erstes.modulnummer.localeCompare(zweites.modulnummer);
        });

        // 2. Sortierte Module in der Liste der Komponente speichern
        this.modulListe = sortierteModule;

        // 3. Module auf die sechs Semester-Listen verteilen
        this.gruppiereModuleNachSemester();
        
        // 4. Angular sagen, dass die Seite neu gezeichnet werden soll
        this.cdr.markForCheck();
      },

      // Wenn beim Laden etwas schiefgeht:
      error: (err) => {
        console.log('Fehler beim Laden der Module:', err);
      }
    });
  }

//--------hier beginnen die configs meines ersten Reiters auf der Seite--------->
  aktiverReiter: ReiterTyp = 'moduleGeneral';

  waehleReiter(reiter: ReiterTyp): void 
  {
  this.aktiverReiter = reiter;

  // Beim Wechsel des Reiters alle Hervorhebungen zurücksetzen
  this.fixierteFachgruppe = null;
  this.hervorgehobeneFachgruppe = null;
  this.fixierterStatus = null;
  this.hervorgehobeneStatus = null;
  }

//------------so lasse ich die fachgruppen hervorheben---------------
  hervorgehobeneFachgruppe: Module['fachgruppe'] | null = null;

  // Fachgruppe, die per Klick oder Enter festgehalten wurde
  fixierteFachgruppe: Module['fachgruppe'] | null = null;

  // Daten für die Legende: Wert aus der Datenbank und Name zum Anzeigen
  fachgruppenLegende: { wert: Module['fachgruppe']; name: string }[] = [
    { wert: 'Informatik', name: 'Informatik' },
    { wert: 'Wirtschaft', name: 'Wirtschaft' },
    { wert: 'Fachuebergreifend', name: 'Fachübergreifend' },
    { wert: 'Praxis', name: 'Praxis' }
  ];

  setzeHervorgehobeneFachgruppe(fachgruppe: Module['fachgruppe']): void 
  {
  this.hervorgehobeneFachgruppe = fachgruppe;
  }

  leereHervorgehobeneFachgruppe(): void 
  {
  // Beim Verlassen bleibt eine festgehaltene Fachgruppe weiter hervorgehoben
  this.hervorgehobeneFachgruppe = this.fixierteFachgruppe;
  }

  // Klick oder Enter: Fachgruppe festhalten oder wieder lösen
  waehleFachgruppe(fachgruppe: Module['fachgruppe']): void
  {
    if (this.fixierteFachgruppe === fachgruppe)
    {
      this.fixierteFachgruppe = null;
    }
    else
    {
      this.fixierteFachgruppe = fachgruppe;
    }
    this.hervorgehobeneFachgruppe = this.fixierteFachgruppe;
  }
//-------------- Meine schönen Semesterzeilen---------->
  
  semester1: ModulUebersicht[] = [];
  semester2: ModulUebersicht[] = [];
  semester3: ModulUebersicht[] = [];
  semester4: ModulUebersicht[] = [];
  semester5: ModulUebersicht[] = [];
  semester6: ModulUebersicht[] = [];

  
  private gruppiereModuleNachSemester(): void {
    this.semester1 = this.modulListe.filter(m => m.empfohlenesSemester === 1);
    this.semester2 = this.modulListe.filter(m => m.empfohlenesSemester === 2);
    this.semester3 = this.modulListe.filter(m => m.empfohlenesSemester === 3);
    this.semester4 = this.modulListe.filter(m => m.empfohlenesSemester === 4);
    this.semester5 = this.modulListe.filter(m => m.empfohlenesSemester === 5);
    this.semester6 = this.modulListe.filter(m => m.empfohlenesSemester === 6);
  }

  // Alle Semesterzeilen für "Alle Module", von oben (6.) nach unten (1.)
  get semesterZeilenAlle(): SemesterZeile<ModulUebersicht>[]
  {
    return [
      { nummer: 6, module: this.semester6 },
      { nummer: 5, module: this.semester5 },
      { nummer: 4, module: this.semester4 },
      { nummer: 3, module: this.semester3 },
      { nummer: 2, module: this.semester2 },
      { nummer: 1, module: this.semester1 }
    ];
  }
  
 

//-------toll so kann ich die Größe der Kacheln anpassen!--------
  // Das Raster hat 12 Spalten: ein normales Modul belegt 2, ein halbes 1, ein doppeltes 4
  getModuleSpan(rasterGroesseVz?: number): string 
  {
  if (rasterGroesseVz==undefined)
  {
    return 'span 2';
  }
  else
  {
    return 'span ' + (rasterGroesseVz * 2);
  }
}

  // Fügt nach "/" und "-)" ein Leerzeichen ein, damit lange Namen sauber umbrechen
  anzeigeName(name: string): string
  {
    return name.replace('/', '/ ').replace('-)', '-) ');
  }
//--------------------------------------------------Mochdaten------------------------------->
//--------------Zweiter Reiter "Meine Module"----------------->

meineModule: Module[] = [ 

    {
      modul_id: 1,
      modulnummer: "B11",
      bezeichnung: "Programmieren 1",
      semester: 1,
      ects: 6,
      status: "offen",
      fachgruppe: "Informatik"
    },
    {
      modul_id: 2,
      modulnummer: "B12",
      bezeichnung: "Rechnerarchitektur/ Betriebssysteme",
      semester: 1,
      ects: 5,
      status: "bestanden",
      fachgruppe: "Informatik"
    },
    {
      modul_id: 3,
      modulnummer: "B13",
      bezeichnung: "Grundlegende Konzepte der Informatik",
      semester: 1,
      ects: 5,
      status: "bestanden",
      fachgruppe: "Informatik"
    },
    {
      modul_id: 4,
      modulnummer: "B14",
      bezeichnung: "BWL 1: Grundlagen der BWL",
      semester: 1,
      ects: 5,
      status: "belegt",
      fachgruppe: "Wirtschaft"
    },
    {
      modul_id: 11,
      modulnummer: "B25",
      bezeichnung: "BWL 2: Rechnungswesen",
      semester: 2,
      ects: 5,
      status: "nicht_bestanden",
      fachgruppe: "Wirtschaft"
    },
    {
      modul_id: 12,
      modulnummer: "B26",
      bezeichnung: "1. Fremdsprache 2",
      semester: 2,
      ects: 5,
      status: "vorgemerkt",
      fachgruppe: "Fachuebergreifend"
    },
    {
      modul_id: 13,
      modulnummer: "B31",
      bezeichnung: "Data Science",
      semester: 3,
      ects: 5,
      status: "vorgemerkt",
      fachgruppe: "Informatik"
    },
    {
      modul_id: 14,
      modulnummer: "B32",
      bezeichnung: "Software-Engineering 2",
      semester: 3,
      ects: 5,
      status: "nicht_bestanden",
      fachgruppe: "Informatik"
    },
    {
      modul_id: 24,
      modulnummer: "B54",
      bezeichnung: "Wahlpflichtmodul (Wirtschafts-)Informatik 2",
      semester: 5,
      ects: 5,
      status: "offen",
      fachgruppe: "Wirtschaft"
    },
    {
      modul_id: 25,
      modulnummer: "B55",
      bezeichnung: "Informatik und Gesellschaft",
      semester: 5,
      ects: 5,
      status: "belegt",
      fachgruppe: "Fachuebergreifend"
    },
    {
      modul_id: 26,
      modulnummer: "B56",
      bezeichnung: "Projekte in der Wirtschaft",
      semester: 5,
      ects: 5,
      status: "bestanden",
      fachgruppe: "Praxis"
    },
    {
      modul_id: 27,
      modulnummer: "B61",
      bezeichnung: "Modellierung von Informationssystemen",
      semester: 6,
      ects: 5,
      status: "offen",
      fachgruppe: "Informatik"
    },
    {
      modul_id: 28,
      modulnummer: "B62",
      bezeichnung: "BWL 3: Berufspraxis IT-Wirtschaft",
      semester: 6,
      ects: 5,
      status: "vorgemerkt",
      fachgruppe: "Wirtschaft"
    },
    {
      modul_id: 29,
      modulnummer: "B63",
      bezeichnung: "AWE-Modul 1",
      semester: 6,
      ects: 2,
      status: "belegt",
      fachgruppe: "Fachuebergreifend",
      raster_groesse_vz: 0.5
    },
    {
      modul_id: 30,
      modulnummer: "B64",
      bezeichnung: "AWE-Modul 2",
      semester: 6,
      ects: 2,
      status: "belegt",
      fachgruppe: "Fachuebergreifend",
      raster_groesse_vz: 0.5
    },
    {
      modul_id: 31,
      modulnummer: "B65",
      bezeichnung: "Bachelorseminar und Abschlusskolloquium",
      semester: 6,
      ects: 3,
      status: "belegt",
      fachgruppe: "Praxis"
    },
    {
      modul_id: 32,
      modulnummer: "B66",
      bezeichnung: "Bachelorarbeit",
      semester: 6,
      ects: 5,
      status: "belegt",
      fachgruppe: "Praxis",
      raster_groesse_vz: 2
    }
  //------meine schönen semesterzeilen---------->
  ];
  eigeneSemester1 = this.meineModule.filter(m => m.semester === 1);
  eigeneSemester2 = this.meineModule.filter(m => m.semester === 2);
  eigeneSemester3 = this.meineModule.filter(m => m.semester === 3);
  eigeneSemester4 = this.meineModule.filter(m => m.semester === 4);
  eigeneSemester5 = this.meineModule.filter(m => m.semester === 5);
  eigeneSemester6 = this.meineModule.filter(m => m.semester === 6);
  eigeneSemester7 = this.meineModule.filter(m => m.semester === 7);
  eigeneSemester8 = this.meineModule.filter(m => m.semester === 8);

  // Alle Semesterzeilen für "Dein persönlicher Modulplan", von oben (8.) nach unten (1.)
  get semesterZeilenEigene(): SemesterZeile<Module>[]
  {
    return [
      { nummer: 8, module: this.eigeneSemester8 },
      { nummer: 7, module: this.eigeneSemester7 },
      { nummer: 6, module: this.eigeneSemester6 },
      { nummer: 5, module: this.eigeneSemester5 },
      { nummer: 4, module: this.eigeneSemester4 },
      { nummer: 3, module: this.eigeneSemester3 },
      { nummer: 2, module: this.eigeneSemester2 },
      { nummer: 1, module: this.eigeneSemester1 }
    ];
  }

  //--------hier sage ich meinem code, dass sollte das gewählte modul kein status haben "offen" gilt ----->
  statusOderOffen(modul: Module) 
  {
    return modul.status ?? 'offen';
  }

  //------------------Hier möchte ich wieder meinen code schön hervorheben-------->
  hervorgehobeneStatus: Module['status'] | null = null;

  // Status, der per Klick oder Enter festgehalten wurde
  fixierterStatus: Module['status'] | null = null;

  // Daten für die Status-Legende: Wert und Name zum Anzeigen
  statusLegende: { wert: Module['status']; name: string }[] = [
    { wert: 'offen', name: 'offen' },
    { wert: 'belegt', name: 'belegt' },
    { wert: 'bestanden', name: 'bestanden' },
    { wert: 'nicht_bestanden', name: 'nicht bestanden' },
    { wert: 'vorgemerkt', name: 'vorgemerkt' }
  ];

  setzeHervorgehobeneStatus(status: Module['status']): void 
  {
  this.hervorgehobeneStatus = status;
  }

  leereHervorgehobeneStatus(): void 
  {
  // Beim Verlassen bleibt ein festgehaltener Status weiter hervorgehoben
  this.hervorgehobeneStatus = this.fixierterStatus;
  }

  // Klick oder Enter: Status festhalten oder wieder lösen
  waehleStatus(status: Module['status']): void
  {
    if (this.fixierterStatus === status)
    {
      this.fixierterStatus = null;
    }
    else
    {
      this.fixierterStatus = status;
    }
    this.hervorgehobeneStatus = this.fixierterStatus;
  }

  // Macht aus "nicht_bestanden" den lesbaren Namen "nicht bestanden"
  statusName(status: string): string
  {
    return status.replace('_', ' ');
  }
    // Macht aus dem Namen der Datenbank (z. B. "Fachübergreifend")
  // den Namen für die CSS-Klasse (z. B. "fachuebergreifend")
  fachgruppeKlasse(fachgruppe: string | null): string {
    if (fachgruppe === null) {
      return '';
    }
    return fachgruppe.toLowerCase().replace('ü', 'ue');
  }
    istHervorgehoben(fachgruppe: string | null): boolean {
    if (this.hervorgehobeneFachgruppe === null) {
      return false;
    }
    return this.fachgruppeKlasse(fachgruppe) === this.hervorgehobeneFachgruppe.toLowerCase();
  }

  // Lesbarer Name der Fachgruppe, z. B. für den Screenreader
  fachgruppeName(fachgruppe: string | null): string
  {
    if (fachgruppe === null)
    {
      return 'ohne Fachgruppe';
    }
    if (fachgruppe === 'Fachuebergreifend')
    {
      return 'Fachübergreifend';
    }
    return fachgruppe;
  }

  // Text unter der Legende: sagt an, was gerade hervorgehoben ist
  get hervorhebungsText(): string
  {
    if (this.hervorgehobeneFachgruppe !== null)
    {
      let anzahl = 0;
      if (this.aktiverReiter === 'moduleGeneral')
      {
        anzahl = this.modulListe.filter(m => this.istHervorgehoben(m.fachgruppeBezeichnung)).length;
      }
      else
      {
        anzahl = this.meineModule.filter(m => m.fachgruppe === this.hervorgehobeneFachgruppe).length;
      }
      return 'Hervorgehoben: Module ' + this.fachgruppeName(this.hervorgehobeneFachgruppe) + ' (' + anzahl + ' Module)';
    }

    if (this.hervorgehobeneStatus)
    {
      const anzahl = this.meineModule.filter(m => this.statusOderOffen(m) === this.hervorgehobeneStatus).length;
      return 'Hervorgehoben: Status „' + this.statusName(this.hervorgehobeneStatus) + '“ (' + anzahl + ' Module)';
    }

    return '';
  }

//------------------StuPo: Sprunglinks im Inhaltsverzeichnis-------->
  // Springt zu einem Abschnitt, ohne dass Angular die Seite neu lädt
  springeZu(event: Event, id: string): void
  {
    event.preventDefault();
    const ziel = document.getElementById(id);
    if (ziel)
    {
      ziel.scrollIntoView();
      ziel.focus();
    }
  }
}