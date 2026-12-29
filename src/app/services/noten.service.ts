
import { Injectable, inject, signal } from '@angular/core';
import { Observable, switchMap, tap, map } from 'rxjs';
import { SemesterplanService } from './semesterplan.service';
import type { Modul } from '../semesterplan/semesterplan';

@Injectable({
    providedIn: 'root',
})
export class NotenService {
    private semesterplanService = inject(SemesterplanService);

    notenschnitt = signal<number | null>(null);

    setNotenschnitt(note: number | null): void {
        this.notenschnitt.set(note);
    }

    // Lädt die Daten und berechnet die Note unabhängig von der Semesterplan-Seite.
    ladeNotenschnitt(): Observable<void> {
        return this.semesterplanService.loadAllModules().pipe(
            switchMap(() => this.semesterplanService.getSemesterplan()),
            tap((semesterplaene) => {
                this.semesterplanService.semesterplaeneUebernehmen(semesterplaene);
                this.aktualisiereNotenschnitt();
            }),
            map(() => undefined),
        );
    }

    /**
     * Aktualisiert den Notenschnitt im gemeinsamen NotenService.
     * Dadurch wird die angezeigte Note in der rechten Sidebar automatisch aktualisiert.
     */
    aktualisiereNotenschnitt(): void {
        this.setNotenschnitt(this.berechneAktuelleNote());
    }

    /**
     * Liefert alle Module aus der persönlichen Semesterplanung.
     *
     * Es werden ausschließlich die tatsächlich eingeplanten persönlichen Module
     * berücksichtigt und nicht die Module aus dem unverbindlichen Vorschlag.
     *
     * @returns Alle persönlichen Module aus sämtlichen Semestern.
     */
    private getAllePersoenlichenModule(): Modul[] {
        const liste = this.semesterplanService.personalSemesterListe;
        const map = this.semesterplanService.personalGeplanteModuleMap;

        return liste.flatMap((sem) => map[sem.nummer] ?? []);
    }

    /**
     * Berechnet X1 gemäß § 15 der StO 2024.
     *
     * X1 ist der gewichtete Durchschnitt aller gesamtnotenrelevanten Module
     * auf Grundlage ihrer Leistungspunkte (ECTS).
     *
     * Es werden nur Module berücksichtigt, für die bereits eine Note eingetragen
     * wurde und die als gesamtnotenrelevant gekennzeichnet sind.
     *
     * Das Ergebnis wird auf zwei Nachkommastellen abgeschnitten.
     *
     * @returns Der Modulnotendurchschnitt X1 oder null, wenn keine
     *          anrechenbaren benoteten Module vorhanden sind.
     */
    private berechneModulNotendurchschnitt(): number | null {
        let gewichteteNotensumme = 0;
        let gewichtungssumme = 0;

        for (const modul of this.getAllePersoenlichenModule()) {
            if (modul.note == null || !modul.gesamtnotenrelevant) {
                continue;
            }

            gewichteteNotensumme += modul.note * modul.ects;
            gewichtungssumme += modul.ects;
        }

        if (gewichtungssumme === 0) {
            return null;
        }

        return Math.floor((gewichteteNotensumme / gewichtungssumme) * 100) / 100;
    }

    /**
     * Berechnet die Gesamtnote X gemäß § 15 Abs. 1 der StO 2024.
     *
     * Die Gesamtnote setzt sich aus drei Bestandteilen zusammen:
     * - X1 = Modulnotendurchschnitt (75 %)
     * - X2 = Bachelorarbeitsnote (15 %)
     * - X3 = Kolloquiumsnote (10 %)
     *
     * Die Bachelorarbeit wird anhand des Moduls B66 ermittelt.
     * Das Bachelorseminar und Abschlusskolloquium wird anhand des Moduls B65 ermittelt.
     *
     * Die Gesamtnote wird zunächst auf zwei Nachkommastellen abgeschnitten
     * und anschließend auf eine Nachkommastelle gerundet.
     *
     * @returns Die berechnete Gesamtnote X oder null, wenn X1, X2 oder X3 fehlen.
     */
    private berechneGesamtnote(): number | null {
        const x1 = this.berechneModulNotendurchschnitt();

        if (x1 === null) {
            return null;
        }

        const module = this.getAllePersoenlichenModule();

        const bachelorarbeit = module.find(
            (m) => m.modulnummer.toLowerCase() === 'b66' && m.note != null,
        );

        const kolloquium = module.find(
            (m) => m.modulnummer.toLowerCase() === 'b65' && m.note != null,
        );

        if (bachelorarbeit?.note == null || kolloquium?.note == null) {
            return null;
        }

        const gesamtnote =
            0.75 * x1 + 0.15 * bachelorarbeit.note + 0.1 * kolloquium.note;

        const abgeschnitten = Math.floor(gesamtnote * 100) / 100;

        return Math.round(abgeschnitten * 10) / 10;
    }

    /**
     * Gibt die aktuell verfügbare Note zurück.
     *
     * Solange Bachelorarbeit oder Kolloquium fehlen, wird X1 angezeigt.
     * Sobald beide Noten vorhanden sind, wird die Gesamtnote X angezeigt.
     *
     * @returns Die aktuell verfügbare Note oder null, wenn noch keine
     *          anrechenbaren benoteten Module vorhanden sind.
     */
    private berechneAktuelleNote(): number | null {
        return this.berechneGesamtnote() ?? this.berechneModulNotendurchschnitt();
    }
}