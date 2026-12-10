// Schützt die Kohortenstatistik und lässt nur Lehrende durch
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './shared/auth.service';

export const lehrendeGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Nicht angemeldet oder Token abgelaufen: zum Login
  if (!authService.isLoggedin()) {
    return router.createUrlTree(['/login']);
  }

  // Angemeldet, aber keine Lehrende: zur Seite "Kein Zugriff"
  if (!authService.istLehrende()) {
    return router.createUrlTree(['/kein-zugriff']);
  }

  return true;
};