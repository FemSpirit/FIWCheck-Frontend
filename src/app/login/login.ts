import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../shared/auth.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})

export class Login implements OnInit {
  loginForm!: FormGroup;
  isSubmitted = false;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  // Getter für einfachen Zugriff auf Formularfelder
  get f() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    this.isSubmitted = true;
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      return;
    }

    // Werte sicher per Destructuring aus dem Formular auslesen
    const { email, password } = this.loginForm.value;

    
    this.authService.loginUser(email, password).subscribe({
      // verarbeitet Server-Antwort
      //AB HIER AKTUELLE KORREKTUR
      next: (response) => {
        const success = this.authService.sureLogin(
          response.body,
          email
        );
  
        if (!success) {
          this.errorMessage =
            'Die Anmeldung konnte nicht verarbeitet werden.';
          return;
        }
  
        // Rollenabhängige Weiterleitung
        this.router.navigate([
          this.authService.getRoute()
        ]);
      },
  
      error: () => {
        this.authService.logout();
        this.errorMessage = 'Anmeldung fehlgeschlagen.';
      }
    });
  }
}