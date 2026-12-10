import { authGuard } from './auth-guard';
import {Routes} from '@angular/router';
import {SidebarComponent} from './sidebar/sidebar';
import {Startseite } from './startseite/startseite';
import {SidebarRechtsComponent} from './sidebar-rechts/sidebar-rechts';
import {Profil} from './profil/profil';
import {Semesterplan} from './semesterplan/semesterplan';
//import {Noten} from './noten/noten';
import {Moduluebersicht} from './moduluebersicht/moduluebersicht';
import {Moduldetails} from './moduldetails/moduldetails';
import {Stupo} from './stupo/stupo';
import {Kalender} from './kalender/kalender';
import {Tipps} from './tipps/tipps';
import {Statistikstudi} from './statistikstudi/statistikstudi';
import {Statistikprof} from './statistikprof/statistikprof';
import {Login} from './login/login';
import {Registrierung} from './registrierung/registrierung';
import {Einstellungen} from './einstellungen/einstellungen';
import { lecturerGuard } from './lecturer-guard';
import { KeinZugriff } from './kein-zugriff/kein-zugriff';

export const routes: Routes = [
     // oeffentliche Routen
    {path: '', component: Startseite},
    {path: 'sidebar', component: SidebarComponent},
    {path: 'sidebar-rechts', component: SidebarRechtsComponent},
    {path: 'startseite', component: Startseite},
    {path: 'registrierungsformular', component: Registrierung},
    {path: 'login', component: Login},
    {path: 'kein-zugriff', component: KeinZugriff},
    {path: 'stupo', component: Stupo},
    {path: 'moduluebersicht', component: Moduluebersicht},
    {path: 'moduldetails/:id', component: Moduldetails},

    // geschuetzte Routen (nur fuer angemeldete User)
    {path: 'profil', component: Profil, canActivate: [authGuard], data: { roles: ['student']}},
    {path: 'semesterplan', component: Semesterplan, canActivate: [authGuard], data: { roles: ['student']}},
    //{path: 'noten', component: Noten, canActivate: [authGuard], data: { roles: ['student']}},
    {path: 'kalender', component: Kalender, canActivate: [authGuard], data: { roles: ['student']}},
    {path: 'tipps', component: Tipps, canActivate: [authGuard], data: { roles: ['student']}},
    {path: 'statistikstudi', component: Statistikstudi, canActivate: [authGuard], data: { roles: ['student']}},
    {path: 'statistikprof', component: Statistikprof, canActivate: [lecturerGuard]},
    {path: 'einstellungen', component: Einstellungen, canActivate: [authGuard], data: { roles: ['student','lecturer']}},
    {path: 'moduldetails/:id', component: Moduldetails}
];