import { Injectable } from '@angular/core';
import type { Modul } from '../semesterplan/semesterplan';
import type { ModulVoraussetzung } from '../modul.service';

export interface VoraussetzungErgebnis {
  belegbar: boolean;
  fehlendeNV: ModulVoraussetzung[];
  fehlendeEV: ModulVoraussetzung[];
  erforderlicheEcts: number | null;
  erreichteEcts: number;
  fehlendeEcts: number;
  erforderlicheStudienplansemester: number[];
  fehlendeBestandeneModulIds: number[];
  voraussetzungsdatenGueltig: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class VoraussetzungService {
  /**
   * Prüft die Modul- und StuPO-Voraussetzungen
   * für das ausgewählte Semester.
   */
  pruefeVoraussetzungen(
    modul: Modul,
    zielSemester: number,
    geplanteModuleMap: { [semester: number]: Modul[] },
  ): VoraussetzungErgebnis {
    // Prüft, ob die erforderlichen Daten vom Backend vorliegen.
    const voraussetzungsdatenGueltig =
      Array.isArray(modul.voraussetzungen) &&
      modul.voraussetzungen.every(
        (v) => v.voraussetzungstyp === 'NV' || v.voraussetzungstyp === 'EV',
      ) &&
      modul.stupoVoraussetzungen != null &&
      Array.isArray(modul.stupoVoraussetzungen.erforderlicheBestandeneModulIds) &&
      Array.isArray(modul.stupoVoraussetzungen.erforderlicheStudienplansemester) &&
      (modul.stupoVoraussetzungen.erforderlicheEcts === null ||
        (Number.isFinite(modul.stupoVoraussetzungen.erforderlicheEcts) &&
          modul.stupoVoraussetzungen.erforderlicheEcts >= 0));

    // Bestandene Module aus früheren Semestern.
    const bestandeneModulIds = this.ermittleBestandeneModulIds(geplanteModuleMap, zielSemester);

    const voraussetzungen = Array.isArray(modul.voraussetzungen) ? modul.voraussetzungen : [];

    // Notwendige Voraussetzungen prüfen.
    const fehlendeNV = voraussetzungen.filter(
      (voraussetzung) =>
        voraussetzung.voraussetzungstyp === 'NV' && !bestandeneModulIds.has(voraussetzung.modulId),
    );

    // Empfohlene Voraussetzungen prüfen.
    const fehlendeEV = voraussetzungen.filter(
      (voraussetzung) =>
        voraussetzung.voraussetzungstyp === 'EV' && !bestandeneModulIds.has(voraussetzung.modulId),
    );

    // Erforderliche ECTS aus dem Backend übernehmen.
    const erforderlicheEcts = modul.stupoVoraussetzungen?.erforderlicheEcts ?? null;

    const erreichteEcts = this.ermittleBestandeneEcts(geplanteModuleMap, modul.modulId);

    const fehlendeEcts =
      erforderlicheEcts === null ? 0 : Math.max(0, erforderlicheEcts - erreichteEcts);

    // Bestandene Module aus allen Semestern.
    const alleBestandenenModulIds = this.ermittleBestandeneModulIds(geplanteModuleMap);

    // Weitere StuPO-Voraussetzungen übernehmen.
    const erforderlicheStudienplansemester =
      modul.stupoVoraussetzungen?.erforderlicheStudienplansemester ?? [];

    const erforderlicheBestandeneModulIds =
      modul.stupoVoraussetzungen?.erforderlicheBestandeneModulIds ?? [];

    // Fehlende bestandene Module laut StuPO ermitteln.
    const fehlendeBestandeneModulIds = erforderlicheBestandeneModulIds.filter(
      (modulId) => !alleBestandenenModulIds.has(modulId),
    );

    return {
      belegbar:
        voraussetzungsdatenGueltig &&
        fehlendeNV.length === 0 &&
        fehlendeEcts === 0 &&
        fehlendeBestandeneModulIds.length === 0,
      fehlendeNV,
      fehlendeEV,
      erforderlicheEcts,
      erreichteEcts,
      fehlendeEcts,
      erforderlicheStudienplansemester,
      fehlendeBestandeneModulIds,
      voraussetzungsdatenGueltig,
    };
  }
  /**
   * Prüft, ob eine geplante Änderung notwendige Voraussetzungen
   * bestehender Belegungen verletzt oder bereits bestehende
   * Verletzungen verschärft.
   *
   * Die übergebenen Semesterpläne werden nicht verändert.
   *
   * @param vorher Aktueller Semesterplan.
   * @param nachher Simulierter Semesterplan nach der Änderung.
   * @param getModulBezeichnung Funktion zur Ermittlung der Modulbezeichnung.
   * @returns Liste der festgestellten Abhängigkeitskonflikte.
   */
  pruefeAbhaengigkeiten(
    vorher: { [semester: number]: Modul[] },
    nachher: { [semester: number]: Modul[] },
    getModulBezeichnung: (modulId: number) => string,
  ): string[] {
    const konflikte: string[] = [];

    for (const [semester, module] of Object.entries(nachher)) {
      const semesterNummer = Number(semester);

      for (const modul of module) {
        // Ursprüngliche Belegung ermitteln.
        const vorherigesModul = (vorher[semesterNummer] ?? []).find(
          (m) => m.modulId === modul.modulId && m.belegungId === modul.belegungId,
        );

        if (!vorherigesModul) {
          continue;
        }

        // Voraussetzungen vor und nach der Änderung prüfen.
        const ergebnisVorher = this.pruefeVoraussetzungen(vorherigesModul, semesterNummer, vorher);

        const ergebnisNachher = this.pruefeVoraussetzungen(modul, semesterNummer, nachher);

        const betroffenesModul = `${modul.modulnummer.toUpperCase()} – ${modul.modulBezeichnung}`;

        // Ungültige Voraussetzungsdaten berücksichtigen.
        if (
          !ergebnisVorher.voraussetzungsdatenGueltig ||
          !ergebnisNachher.voraussetzungsdatenGueltig
        ) {
          konflikte.push(
            `Die Voraussetzungen für ${betroffenesModul} ` +
              `konnten nicht zuverlässig geprüft werden.`,
          );
          continue;
        }

        // 1. Neu fehlende notwendige Voraussetzungen.
        const neuFehlendeNV = ergebnisNachher.fehlendeNV.filter(
          (nv) =>
            !ergebnisVorher.fehlendeNV.some((vorherigeNV) => vorherigeNV.modulId === nv.modulId),
        );

        for (const nv of neuFehlendeNV) {
          konflikte.push(
            `${nv.modulnummer.toUpperCase()} – ${nv.modulBezeichnung} ` +
              `muss bestanden sein, da es eine notwendige Voraussetzung ` +
              `für die bereits eingeplante Belegung ${betroffenesModul} ist.`,
          );
        }

        // 2. Verschlechterung der ECTS-Voraussetzungen.
        if (ergebnisNachher.fehlendeEcts > ergebnisVorher.fehlendeEcts) {
          konflikte.push(
            `Die notwendigen ECTS-Voraussetzungen für ` +
              `${betroffenesModul} werden unterschritten. ` +
              `Benötigt: ${ergebnisNachher.erforderlicheEcts} ECTS. ` +
              `Aktuell: ${ergebnisVorher.erreichteEcts} ECTS. ` +
              `Nach der Änderung: ${ergebnisNachher.erreichteEcts} ECTS. ` +
              `Fehlend: ${ergebnisNachher.fehlendeEcts} ECTS.`,
          );
        }

        // 3. Weitere notwendige StuPO-Voraussetzungen.
        const neuFehlendeModulIds = ergebnisNachher.fehlendeBestandeneModulIds.filter(
          (modulId) => !ergebnisVorher.fehlendeBestandeneModulIds.includes(modulId),
        );

        for (const modulId of neuFehlendeModulIds) {
          konflikte.push(
            `${getModulBezeichnung(modulId)} muss bestanden sein, ` +
              `da es eine notwendige StuPO-Voraussetzung für die ` +
              `bereits eingeplante Belegung ${betroffenesModul} ist.`,
          );
        }
      }
    }

    return konflikte;
  }

  /**
   * Ermittelt alle bestandenen Modul-IDs.
   * Wenn ein Zielsemester angegeben wird, werden
   * ausschließlich frühere Semester berücksichtigt.
   */
  private ermittleBestandeneModulIds(
    geplanteModuleMap: { [semester: number]: Modul[] },
    zielSemester?: number,
  ): Set<number> {
    const bestandeneModulIds = new Set<number>();

    for (const [semester, module] of Object.entries(geplanteModuleMap)) {
      if (zielSemester !== undefined && Number(semester) >= zielSemester) {
        continue;
      }

      for (const modul of module) {
        if (modul.statusText === 'bestanden') {
          bestandeneModulIds.add(modul.modulId);
        }
      }
    }

    return bestandeneModulIds;
  }

  /**
   * Berechnet die insgesamt bestandenen ECTS.
   * Jedes Modul wird nur einmal berücksichtigt.
   * Das zu prüfende Modul selbst wird ausgeschlossen.
   */
  private ermittleBestandeneEcts(
    geplanteModuleMap: { [semester: number]: Modul[] },
    ausgeschlossenesModulId: number,
  ): number {
    const bestandeneModulIds = new Set<number>();
    let ects = 0;

    for (const module of Object.values(geplanteModuleMap)) {
      for (const modul of module) {
        if (
          modul.statusText === 'bestanden' &&
          modul.modulId !== ausgeschlossenesModulId &&
          !bestandeneModulIds.has(modul.modulId)
        ) {
          bestandeneModulIds.add(modul.modulId);
          ects += modul.ects;
        }
      }
    }

    return ects;
  }
}