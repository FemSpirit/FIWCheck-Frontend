// Leitet bei fehlender Berechtigung für die Kohortenstatistik zur Seite "Kein Zugriff" weiter
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const accessInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      // Nur Anfragen an die Kohortenstatistik sind betroffen
      const betrifftKohorten = request.url.includes('/kohorte');
      // 401: nicht angemeldet, 403: keine Berechtigung
      const keinZugriff = error.status === 401 || error.status === 403;

      if (betrifftKohorten && keinZugriff) {
        router.navigate(['/kein-zugriff']);
      }

      return throwError(() => error);
    })
  );
};