// src/app/guest-guard.ts
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './shared/auth.service';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Wenn der User bereits eingeloggt ist -> weiterleiten auf seine interne Startseite
  if (authService.isLoggedin()) {
    return router.createUrlTree([authService.getRoute()]);
  }

  // Nicht eingeloggt -> öffentliche Startseite darf angezeigt werden
  return true;
};