
import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  ...[
    'profil',
    'semesterplan',
    'moduluebersicht',
    'moduldetails/:id',
    //'noten',
    'kalender',
    'sidebar-rechts',
    'statistikstudi',
    'statistikprof',
    'tipps',
    'einstellungen'
  ].map((path): ServerRoute => ({
    path,
    renderMode: RenderMode.Client
  })),
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];