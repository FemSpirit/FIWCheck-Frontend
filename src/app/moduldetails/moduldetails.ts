import { Component, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ModulService, ModulDetails } from '../modul.service';
import { RouterLink } from '@angular/router';

// Ein Abschnitt der Modulbeschreibung, z. B. "Fachkompetenz" mit seinen Listenpunkten
export interface BeschreibungsAbschnitt
{
  titel: string;
  einleitung: string;
  punkte: string[];
}

// Ein Eintrag in den Eckdaten, z. B. "ECTS: 6"
export interface DetailEintrag
{
  bezeichnung: string;
  wert: string;
  art: 'text' | 'ja' | 'nein' | 'leer';
}

@Component
({
  imports: [RouterLink],
  selector: 'app-moduldetails',
  styleUrl: './moduldetails.css',
  templateUrl: './moduldetails.html',
})
export class Moduldetails 
{
  modul: ModulDetails | undefined;
  fehlerMeldung: string | null = null;
  kommtVonSemesterplan = false;

  // Aus der Markdown-Beschreibung zerlegte Teile
  einleitung = '';
  hauptTitel = '';
  abschnitte: BeschreibungsAbschnitt[] = [];

  constructor
  (private route: ActivatedRoute,
  private modulService: ModulService,
  private cdr: ChangeDetectorRef) {}

  ngOnInit(): void 
  {
    this.route.queryParams.subscribe((queryParams) => {
      this.kommtVonSemesterplan = queryParams['from'] === 'semesterplan';
      this.cdr.markForCheck();
    });

    this.route.params.subscribe((params) => {
      const modulId = Number(params['id']);
      this.fehlerMeldung = null;

      this.modulService.getModulById(modulId).subscribe({
        next: (daten) => {
          this.modul = daten;
          this.zerlegeBeschreibung(daten.modulBeschreibung);
          this.cdr.markForCheck();
          
        },
        error: (err) => {
          this.modul = undefined;
          this.zerlegeBeschreibung(null);
          if (err.status === 404) {
            this.fehlerMeldung = 'Modul wurde nicht gefunden.';
          } else {
            this.fehlerMeldung = 'Das Modul konnte nicht geladen werden.';
          }
          this.cdr.markForCheck();
        }
      });
    });
  }

  // Zerlegt den Markdown-Text aus der Datenbank in Einleitung, Abschnitte (###) und Listenpunkte (*)
  private zerlegeBeschreibung(markdown: string | null | undefined): void
  {
    this.einleitung = '';
    this.hauptTitel = '';
    this.abschnitte = [];

    if (!markdown)
    {
      return;
    }

    const zeilen = markdown.split(/\r?\n/);
    let aktuellerAbschnitt: BeschreibungsAbschnitt | null = null;

    for (const roheZeile of zeilen)
    {
      // Leerzeichen am Rand und Fett-Sternchen (**) entfernen
      const zeile = roheZeile.trim().replace(/\*\*/g, '');

      if (zeile === '')
      {
        continue;
      }

      if (zeile.startsWith('### '))
      {
        // Neuer Abschnitt, z. B. "Fachkompetenz"
        aktuellerAbschnitt = { titel: zeile.substring(4).trim(), einleitung: '', punkte: [] };
        this.abschnitte.push(aktuellerAbschnitt);
      }
      else if (zeile.startsWith('## '))
      {
        // Hauptüberschrift, z. B. "Lernergebnis und Kompetenzen"
        this.hauptTitel = zeile.substring(3).trim();
      }
      else if (zeile.startsWith('* ') || zeile.startsWith('- '))
      {
        // Listenpunkt – falls noch kein Abschnitt da ist, einen ohne Titel anlegen
        if (aktuellerAbschnitt === null)
        {
          aktuellerAbschnitt = { titel: '', einleitung: '', punkte: [] };
          this.abschnitte.push(aktuellerAbschnitt);
        }
        aktuellerAbschnitt.punkte.push(zeile.substring(2).trim());
      }
      else if (aktuellerAbschnitt === null)
      {
        // Text vor dem ersten Abschnitt gehört zur Einleitung
        this.einleitung = (this.einleitung + ' ' + zeile).trim();
      }
      else if (aktuellerAbschnitt.punkte.length === 0)
      {
        // Text direkt unter der Abschnitts-Überschrift, z. B. "Nachdem sie das Modul ..."
        aktuellerAbschnitt.einleitung = (aktuellerAbschnitt.einleitung + ' ' + zeile).trim();
      }
      else
      {
        // Zeile gehört noch zum letzten Listenpunkt (Umbruch im Text)
        const letzter = aktuellerAbschnitt.punkte.length - 1;
        aktuellerAbschnitt.punkte[letzter] += ' ' + zeile;
      }
    }
  }

  // Modulname mit Leerzeichen nach "/", damit lange Namen sauber umbrechen
  get anzeigeTitel(): string
  {
    if (!this.modul)
    {
      return '';
    }
    return this.modul.modulBezeichnung.replace('/', '/ ');
  }

  // CSS-Klasse für die Farbe der Fachgruppe (z. B. "fachuebergreifend")
  get fachgruppeKlasse(): string
  {
    const fachgruppe = this.modul?.fachgruppeBezeichnung ?? '';
    return fachgruppe.toLowerCase().replace('ü', 'ue');
  }

  // Alle Eckdaten als Liste, damit das HTML sie mit einer Schleife anzeigen kann
  get eckdaten(): DetailEintrag[]
  {
    if (!this.modul)
    {
      return [];
    }
    return [
      this.textEintrag('ECTS', this.modul.ects),
      this.textEintrag('Lehrform', this.modul.form),
      this.textEintrag('SWS', this.modul.sws),
      this.textEintrag('Angebotssemester', this.modul.angebotssemester),
      this.textEintrag('Empfohlenes Semester', this.modul.empfohlenesSemester),
      this.textEintrag('Fachgruppe', this.modul.fachgruppeBezeichnung),
      this.jaNeinEintrag('Pflichtmodul', this.modul.pflichtart),
      this.jaNeinEintrag('Zeugnisrelevant', this.modul.zeugnisrelevant),
      this.jaNeinEintrag('Gesamtnotenrelevant', this.modul.gesamtnotenrelevant)
    ];
  }

  // Alle Angaben zu Anrechnung und Zuordnung als Liste
  get anrechnung(): DetailEintrag[]
  {
    if (!this.modul)
    {
      return [];
    }
    return [
      this.textEintrag('Fließt in Modulgruppen-Note', this.modul.fliesstInModulgruppennote),
      this.textEintrag('Modulgruppe', this.modul.modulgruppeBezeichnung),
      this.textEintrag('Gültig ab (StuPO)', this.modul.gueltigAb)
    ];
  }

  // Baut einen Eintrag mit Text – fehlt der Wert, steht dort "keine Angabe"
  private textEintrag(bezeichnung: string, wert: string | number | null | undefined): DetailEintrag
  {
    if (wert === null || wert === undefined || wert === '')
    {
      return { bezeichnung: bezeichnung, wert: 'keine Angabe', art: 'leer' };
    }
    return { bezeichnung: bezeichnung, wert: String(wert), art: 'text' };
  }

  // Baut einen Ja/Nein-Eintrag aus true oder false
  private jaNeinEintrag(bezeichnung: string, wert: boolean | null | undefined): DetailEintrag
  {
    if (wert === null || wert === undefined)
    {
      return { bezeichnung: bezeichnung, wert: 'keine Angabe', art: 'leer' };
    }
    if (wert)
    {
      return { bezeichnung: bezeichnung, wert: 'Ja', art: 'ja' };
    }
    return { bezeichnung: bezeichnung, wert: 'Nein', art: 'nein' };
  }
}