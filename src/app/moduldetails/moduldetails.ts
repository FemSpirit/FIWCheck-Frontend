import { Component, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ModulService, ModulDetails } from '../modul.service';
import { RouterLink } from '@angular/router';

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
          this.cdr.markForCheck();
          
        },
        error: (err) => {
          this.modul = undefined;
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
}