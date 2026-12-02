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
  }

//------------so lasse ich die fachgruppen hervorheben---------------
  hervorgehobeneFachgruppe: Module['fachgruppe'] | null = null;

  setzeHervorgehobeneFachgruppe(fachgruppe: Module['fachgruppe']): void 
  {
  this.hervorgehobeneFachgruppe = fachgruppe;
  }

  leereHervorgehobeneFachgruppe(): void 
  {
  this.hervorgehobeneFachgruppe = null;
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
  
 

//-------toll so kann ich die Größe der Kacheln anpassen!--------
  getModuleWidth(rasterGroesseVz?: number): string 
  {
  if (rasterGroesseVz==undefined)
  {
    return '131px';
  }
  else
  {
    return (rasterGroesseVz * 131) + (rasterGroesseVz - 1) * 15 + 'px';
  }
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

  //--------hier sage ich meinem code, dass sollte das gewählte modul kein status haben "offen" gilt ----->
  statusOderOffen(modul: Module) 
  {
    return modul.status ?? 'offen';
  }

  //------------------Hier möchte ich wieder meinen code schön hervorheben-------->
  hervorgehobeneStatus: Module['status'] | null = null;

  setzeHervorgehobeneStatus(status: Module['status']): void 
  {
  this.hervorgehobeneStatus = status;
  }

  leereHervorgehobeneStatus(): void 
  {
  this.hervorgehobeneStatus = null;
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
}