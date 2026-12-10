import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../shared/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  host: {
    '[class.collapsed]': 'isCollapsed()'
  }
})

export class SidebarComponent {

  isCollapsed = signal(false);
  isLoggedInStatus = false;


  constructor(private authService: AuthService, private router: Router) {
    
  }

  toggleSidebar(): void {
    this.isCollapsed.update((val) => !val);
  }

  // geschuetzte sidebar ( nur fuer eingeloggte User )
  mainNavItems: NavItem[] = [
    { label: 'Startseite', icon: 'home', route: '/startseite' },
    { label: 'Profil', icon: 'person', route: '/profil' },
    { label: 'Semesterplan', icon: 'edit_calendar', route: '/semesterplan' },
    { label: 'Modulübersicht', icon: 'article', route: '/moduluebersicht' },
    //{ label: 'Noten', icon: 'book', route: '/noten' },
    { label: 'Statistik', icon: 'trending_up', route: '/statistikstudi' },
    { label: 'Kalender', icon: 'calendar_today', route: '/kalender' }
  ];

  // oeffentliche sidebar 
  publicNavItems: NavItem[] = [
    { label: 'Startseite', icon: 'home', route: '/startseite' },
    { label: 'Modulübersicht', icon: 'article', route: '/moduluebersicht' },
    { label: 'Tipps', icon: 'info', route: '/tipps' },
    { label: 'Registrierung', icon: 'person_add', route: '/registrierungsformular' },
    /* { label: 'Login', icon: 'login', route: '/login' }, */
  ];
// sidebar für profs
  professorNavItems: NavItem[] = [
    {
      label: 'Statistik',icon: 'trending_up',route: '/statistikprof'
    },
    {
      label: 'Modulübersicht',icon: 'article',route: '/moduluebersicht'
    }
  ];

  bottomNavItems: NavItem[] = [
    { label: 'Tipps', icon: 'info', route: '/tipps' },
    { label: 'Einstellungen', icon: 'settings', route: '/einstellungen' }
  ];

  isLoggedIn(): boolean {
    return this.authService.isLoggedin();

  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
  getNavItems(): NavItem[] {
    return this.authService.getRole() === 'lecturer'
      ? this.professorNavItems
      : this.mainNavItems;
  }
}