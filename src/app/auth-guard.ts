// schuetzt private Routen und leitet nicht angemeldete User zum Login weiter.
import { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from './shared/auth.service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const role = authService.getRole();
  // Nicht angemeldet
  if (!role) {
    return router.createUrlTree(['/login']);
  }
  // Erlaubte Rollen der Route
  const allowedRoles = route.data['roles'] as string[] | undefined;
  // Falsche Rolle
  if (allowedRoles && !allowedRoles.includes(role)) {
    return router.createUrlTree([
      authService.getRoute()
    ]);
  }
  return true;
};
