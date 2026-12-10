import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, Validators, FormControl, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { User } from '../shared/user';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../shared/auth.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmComponent } from './confirm/confirm.component';

export interface DialogData {
  headline: string;
  info: string;
}

@Component({
  selector: 'app-registrierung',
  templateUrl: './registrierung.html',
  styleUrl: './registrierung.css',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatIconModule,
    ReactiveFormsModule,
    MatDialogModule
  ]
})
export class Registrierung {
  private auth = inject(AuthService);
  public dialog = inject(MatDialog);

  registerForm = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.maxLength(20)]),
    password: new FormControl('', [Validators.required, Validators.minLength(8)]),
    password2: new FormControl('', [Validators.required, Validators.minLength(8)]),
    email: new FormControl('', [
      Validators.required,
      Validators.email,
      Validators.pattern('^[a-zA-Z0-9._%+-]+@(student\\.)?htw-berlin\\.de$')
    ]),
    role: new FormControl('', Validators.required)
  });

  roles = ['lecturer', 'student'];
  hide = true;
  hide2 = true;
  user!: User;

  valid(): boolean {
    const check =
      !this.registerForm.controls['username'].hasError('required') &&
      !this.registerForm.controls['password'].hasError('required') &&
      !this.registerForm.controls['password'].hasError('minlength') &&
      !this.registerForm.controls['password2'].hasError('required') &&
      !this.registerForm.controls['password2'].hasError('minlength') &&
      !this.registerForm.controls['email'].hasError('required') &&
      !this.registerForm.controls['email'].hasError('email') &&
      this.registerForm.value.password == this.registerForm.value.password2;
    console.log('valid : ', check);
    return check;
  }

  differentPassword(): boolean {
    const check = this.registerForm.dirty && this.registerForm.value.password != this.registerForm.value.password2;
    if (check) {
      this.registerForm.controls.password2.setErrors({ incorrect: true });
    } else {
      this.registerForm.controls.password2.updateValueAndValidity();
    }
    console.log('check : ', check);
    return check;
  }

  onSubmit(): void {
    const values = this.registerForm.value;
    this.user = {
      username: values.username!,
      password: values.password!,
      email: values.email!,
      role: values.role!
    };
    console.log(this.user);
    if (this.valid()) {
      console.log('eingaben gueltig! Registrierung wird vorgenommen');

      this.auth.registerUser(this.user).subscribe({
        next: (response) => {
          console.log('response', response);
          this.openDialog({ headline: 'Erfolg', info: 'User ' + response.username + ' registriert!' });
        },
        error: (err) => {
          console.log('HttpErrorResponse : ', err);

          if (err.status === 400 && err.error) {
            const backendErrors = err.error;

            if (backendErrors.email) {
              this.registerForm.controls['email'].setErrors({ serverError: backendErrors.email });
            }
            if (backendErrors.username) {
              this.registerForm.controls['username'].setErrors({ serverError: backendErrors.username });
            }
            if (backendErrors.password) {
              this.registerForm.controls['password'].setErrors({ serverError: backendErrors.password });
            }
            if (!backendErrors.email && !backendErrors.username && !backendErrors.password) {
              this.openDialog({ headline: 'Fehler', info: 'Die Eingaben wurden vom Server abgelehnt. Bitte prüfe sie.' });
            }
          } else if (err.status === 409) {
            this.openDialog({ headline: 'Fehler', info: 'Diese E-Mail existiert bereits, bitte wähle eine andere' });
          } else if (err.status === 0) {
            this.openDialog({ headline: 'Server nicht erreichbar', info: 'Das Backend antwortet nicht. Bitte versuche es später noch einmal.' });
          }
        },
        complete: () => console.log('register completed')
      });
    }
  }

  openDialog(data: DialogData) {
    this.dialog.open(ConfirmComponent, { data: data });
  }
}