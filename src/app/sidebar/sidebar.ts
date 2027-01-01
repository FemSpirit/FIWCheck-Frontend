import { Component, signal, HostListener } from '@angular/core';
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
    '[class.collapsed]': 'isCollapsed()',
  },
})
export class SidebarComponent {
  isCollapsed = signal(false);
  mobileMenuOpen = signal(false);

  // Haupt-Tabs in der mobilen Bottom Bar für Studierende
  private readonly mobileBottomRoutes = [
    '/gesch-startseite',
    '/semesterplan',
    '/statistikstudi',
    '/kalender',
  ];

  // Obere Einträge im mobilen Burger-Menü (Studierende)
  private readonly mobileTopDrawerRoutes = ['/profil', '/moduluebersicht'];

  // Untere Einträge im mobilen Burger-Menü (Studierende)
  private readonly mobileBottomDrawerRoutes = ['/tipps', '/einstellungen'];

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  /**
   * Klappt die Desktop-Sidebar zwischen ein- und ausgeklapptem Zustand um.
   */
  toggleSidebar(): void {
    this.isCollapsed.update((val) => !val);
  }

  /**
   * Klappt das mobile Menü zwischen ein- und ausgeklapptem Zustand um.
   */
  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((val) => !val);
  }

  /**
   * Schließt das mobile Menü.
   */
  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu();
    }
  }

  // Geschützte Sidebar (nur für eingeloggte User)
  mainNavItems: NavItem[] = [
    { label: 'Startseite', icon: 'home', route: '/gesch-startseite' },
    { label: 'Profil', icon: 'person', route: '/profil' },
    { label: 'Semesterplan', icon: 'edit_calendar', route: '/semesterplan' },
    { label: 'Modulübersicht', icon: 'article', route: '/moduluebersicht' },
    { label: 'Statistik', icon: 'trending_up', route: '/statistikstudi' },
    { label: 'Kalender', icon: 'calendar_today', route: '/kalender' },
  ];

  // Öffentliche Sidebar
  publicNavItems: NavItem[] = [
    { label: 'Startseite', icon: 'home', route: '/oeff-startseite' },
    { label: 'Modulübersicht', icon: 'article', route: '/moduluebersicht' },
    { label: 'Tipps', icon: 'info', route: '/tipps' },
    { label: 'Registrierung', icon: 'person_add', route: '/registrierungsformular' },
  ];

  // Sidebar für Profs
  professorNavItems: NavItem[] = [
    { label: 'Statistik', icon: 'trending_up', route: '/statistikprof' },
    { label: 'Modulübersicht', icon: 'article', route: '/moduluebersicht' },
  ];


  //Sidebar für Admins
  adminNavItems: NavItem[] = [
    { label: 'Benutzerverwaltung', icon: 'manage_accounts', route: '/admin' },
  ];



  bottomNavItems: NavItem[] = [
    { label: 'Tipps', icon: 'info', route: '/tipps' },
    { label: 'Einstellungen', icon: 'settings', route: '/einstellungen' },
  ];

  /**
   * Prüft, ob aktuell eine Benutzerin oder ein Benutzer angemeldet ist.
   *
   * @returns `true`, wenn eingeloggt, sonst `false`.
   */
  isLoggedIn(): boolean {
    return this.authService.isLoggedin();
  }

  /**
   * Prüft, ob die angemeldete Person die Rolle Studierende hat (nicht `lecturer`).
   *
   * @returns `true`, wenn eingeloggt und kein `lecturer`, sonst `false`.
   */
  isStudent(): boolean {
    const role = this.authService.getRole()?.toLowerCase();
    return this.isLoggedIn() && role !== 'lecturer' && role !== 'admin' && role !== null;
  }

  /**
   * Prüft, ob eine Route für Studierende in der mobilen Hauptansicht ausgeblendet werden soll.
   *
   * @param route Die zu prüfende Route.
   * @returns `true`, wenn die Route mobil im Burger-Menü statt in der Bottom Bar liegt.
   */
  isHiddenOnMobile(route: string): boolean {
    return this.authService.isStudent() && !this.mobileBottomRoutes.includes(route);
  }

  /**
   * Liefert die sichtbaren Hauptnavigationspunkte für die mobile Ansicht.
   * Für Studierende wird auf die in `mobileBottomRoutes` definierten Routen gefiltert.
   *
   * @returns Gefilterte Liste der mobilen Navigationspunkte.
   */
  getVisibleMobileMainItems(): NavItem[] {
    const items = this.getNavItems();
    if (!this.isStudent()) {
      return items;
    }
    return items.filter((item) => this.mobileBottomRoutes.includes(item.route));
  }

  /**
   * Stellt die Navigationspunkte für die mobile Bottom Bar abhängig vom Login-Status
   * und der Rolle zusammen. Nicht eingeloggte Nutzer sehen statt „Registrierung“ den „Login“-Link.
   *
   * @returns Liste der Einträge für die mobile Bottom Bar.
   */
  getMobileBottomNavItems(): NavItem[] {
    if (!this.isLoggedIn()) {
      return this.publicNavItems.map((item) =>
        item.route === '/registrierungsformular'
          ? { label: 'Login', icon: 'login', route: '/login' }
          : item,
      );
    }
    const role = this.authService.getRole()?.toLowerCase();
     if (role === 'admin') {
      return this.adminNavItems;
  }
    if (role === 'lecturer') {
      return [...this.professorNavItems, ...this.bottomNavItems];
    }
    return this.mainNavItems.filter((item) => this.mobileBottomRoutes.includes(item.route));
  }

  getMobileTopDrawerItems(): NavItem[] {
    return this.mainNavItems.filter((item) => this.mobileTopDrawerRoutes.includes(item.route));
  }

  getMobileBottomDrawerItems(): NavItem[] {
    return this.bottomNavItems.filter((item) => this.mobileBottomDrawerRoutes.includes(item.route));
  }

  /**
   * Schließt das mobile Menü, führt den Logout über den `AuthService` durch
   * und leitet zur Login-Seite weiter.
   */
  onLogout(): void {
    this.closeMobileMenu();
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  /**
   * Liefert die Hauptnavigationspunkte für den Desktop-Bereich abhängig von der Rolle.
   *
   * @returns Navigationspunkte für Lehrende (`lecturer`) oder Studierende.
   */
 getNavItems(): NavItem[] {
  const role = this.authService.getRole()?.toLowerCase();
  if (role === 'admin') {
    return this.adminNavItems;
  }
  if (role === 'lecturer') {
    return this.professorNavItems;
  }
  return this.mainNavItems;
}
}