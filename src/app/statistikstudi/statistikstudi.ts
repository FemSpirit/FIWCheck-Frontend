import { Component, inject } from '@angular/core';
import { SemesterplanService } from '../services/semesterplan.service';
import type { Modul } from '../semesterplan/semesterplan';
import { CommonModule } from '@angular/common';


//Ordnet Module zu jeweilige Semester
export interface StatistikSemester {
  nummer: number;
  module: Modul[];
}


@Component({
  imports: [CommonModule],
  selector: 'app-statistikstudi',
  styleUrl: './statistikstudi.css',
  templateUrl: './statistikstudi.html',
})
export class Statistikstudi {
  private semesterplanService = inject(SemesterplanService);

  /**
   * Gibt alle persönlichen Semester mit den jeweils
   * eingeplanten Modulen zurück.
   */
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
}
