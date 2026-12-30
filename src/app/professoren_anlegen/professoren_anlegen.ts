import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { AdminUserService } from '../services/admin-user.service';

// mindestens ein Zeichen, das kein Leerzeichen ist
const NICHT_LEER = Validators.pattern(/\S/);

@Component({
  selector: 'app-professoren-anlegen',
  imports: [ReactiveFormsModule, MatDialogModule],
  templateUrl: './professoren_anlegen.html',
  styleUrl: './professoren_anlegen.css',
})
export class ProfessorenAnlegen {
  private readonly adminUserService = inject(AdminUserService);
  private readonly dialogRef = inject(MatDialogRef<ProfessorenAnlegen>);

  readonly fehler = signal('');

  // gleiche Regeln wie LecturerRequestDTO im Backend
  readonly form = new FormGroup({
    vorname: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, NICHT_LEER, Validators.maxLength(100)],
    }),
    nachname: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, NICHT_LEER, Validators.maxLength(100)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.maxLength(50),
        Validators.pattern(/^[^@\s]+@htw-berlin\.de$/i),
      ],
    }),
  });

  speichern(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.fehler.set('');
    this.adminUserService.professorAnlegen(this.form.getRawValue()).subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: HttpErrorResponse) =>
        this.fehler.set(
          err.status === 409
            ? 'Diese E-Mail-Adresse ist bereits registriert.'
            : 'Das Konto konnte nicht angelegt werden.',
        ),
    });
  }
}