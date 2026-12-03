import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, Validators, FormControl, FormGroup } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field'; 
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { User } from '../shared/user';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../shared/auth.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmComponent } from './confirm/confirm.component';

export interface DialogData 
{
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
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatSelectModule,
    MatCardModule,
    ReactiveFormsModule,
    MatDialogModule
  ]
})
export class Registrierung 
{
  private auth = inject(AuthService);
  public dialog = inject(MatDialog);

  registerForm = new FormGroup
  ({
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

  roles = [ "lecturer", "student" ]; /*Die Rollen, die der Nutzer auswählen kann.*/
  hide = true; /*Behälter zum Speichern*/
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

  differentPassword(): boolean 
  {
    const check = this.registerForm.dirty && this.registerForm.value.password != this.registerForm.value.password2;
    if(check) 
      {
      this.registerForm.controls.password2.setErrors({'incorrect': true});
    } 
    else 
      {
    this.registerForm.controls.password2.updateValueAndValidity(); // rechnet alle Regeln des Feldes neu aus
    }
    console.log('check : ', check);
    return check;
  }

  onSubmit(): void {
    const values = this.registerForm.value;
    this.user = 
    {
      username: values.username!,
      password: values.password!,
      email: values.email!,
      role: values.role!
    };
    console.log(this.user);
    if(this.valid()) 
      {
      console.log('eingaben gueltig! Registrierung wird vorgenommen');

      this.auth.registerUser(this.user).subscribe(
        {
        next: (response) => { /* server antwortet mit erfolg 201 created*/
          console.log('response', response);
          this.openDialog({ headline: "Erfolg", info: "User " + response.username + " registriert!" });
        },
        error: (err) => { /* fehler 400/409/0*/
          console.log('HttpErrorResponse : ', err);
          
          if (err.status === 400 && err.error) { /*Die Eingaben sind ungültig, der Server lehnt sie ab.*/ 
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
            if (!backendErrors.email && !backendErrors.username && !backendErrors.password) { /*Das ist ein Auffangnetz. Ohne diesen Block würde bei einem 400 ohne Feldnamen nichts passieren, und der Nutzer sähe gar keine Reaktion.*/
            this.openDialog({ headline: "Fehler", info: "Die Eingaben wurden vom Server abgelehnt. Bitte prüfe sie." });
            }
           
           } 
           else if (err.status === 409) /*Die Anfrage kollidiert mit etwas, das schon existiert: Die E-Mail ist schon registriert*/
          {
            this.openDialog({ headline: "Fehler", info: "Diese E-Mail existiert bereits, bitte wähle eine andere" });
          }

          else if (err.status === 0) /* Es kam gar keine Antwort vom Server.*/
          {
            this.openDialog({ headline: "Server nicht erreichbar", info: "Das Backend antwortet nicht. Bitte versuche es später noch einmal." });
          }
          
        },
        complete: () => console.log('register completed')
      });
    } 
   
  }
  openDialog(data: DialogData) 
  {
    this.dialog.open(ConfirmComponent, { data: data });
  }
}