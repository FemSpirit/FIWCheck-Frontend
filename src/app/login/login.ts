import { ChangeDetectorRef, Component, OnInit, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../shared/auth.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatIconModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login implements OnInit {
  loginForm!: FormGroup;
  isSubmitted = false;
  errorMessage: string = '';
  selectedRole: 'student' | 'professor' = 'student';
  profMode: 'login' | 'setup' = 'login';
  hide = true;
  hideConfirm = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private elementRef: ElementRef<HTMLElement>,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      confirmPassword: ['']
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  setRole(role: 'student' | 'professor'): void {
    this.selectedRole = role;
    this.profMode = 'login';
    this.isSubmitted = false;
    this.errorMessage = '';
    this.loginForm.get('confirmPassword')?.clearValidators();
    this.loginForm.get('confirmPassword')?.updateValueAndValidity();
  }

  toggleProfMode(mode: 'login' | 'setup'): void {
    this.profMode = mode;
    this.isSubmitted = false;
    this.errorMessage = '';

    const confirmCtrl = this.loginForm.get('confirmPassword');
    if (mode === 'setup') {
      confirmCtrl?.setValidators([Validators.required]);
    } else {
      confirmCtrl?.clearValidators();
      confirmCtrl?.setValue('');
    }
    confirmCtrl?.updateValueAndValidity();
  }

  onSubmit(): void {
    this.isSubmitted = true;
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      this.cdr.detectChanges();
    
    const firstInvalidField = this.elementRef.nativeElement.querySelector
    <HTMLElement>('input[aria-invalid="true"]');

    firstInvalidField?.focus();
    return;
  }
  const { email, password, confirmPassword } = this.loginForm.value;

    // Prüfung bei Professor_in Erst-Registrierung ("Registrieren und Anmelden")
    if (this.selectedRole === 'professor' && this.profMode === 'setup') {
      if (password !== confirmPassword) {
        this.errorMessage = 'Die beiden Passwörter stimmen nicht überein.';
        return;
      }
      // Falls ihr dafür später einen eigenen AuthService-Endpunkt habt, kannst du ihn hier aufrufen
    }

    this.authService.loginUser(email, password).subscribe({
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

        this.router.navigate(['/startseite']);
      },

      error: () => {
        this.authService.logout();
        this.errorMessage = 'Anmeldung fehlgeschlagen.';
      }
    });
  }
}
