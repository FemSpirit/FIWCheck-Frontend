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

  toggleSidebar(): void {
    this.isCollapsed.update((val) => !val);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((val) => !val);
  }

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

  bottomNavItems: NavItem[] = [
    { label: 'Tipps', icon: 'info', route: '/tipps' },
    { label: 'Einstellungen', icon: 'settings', route: '/einstellungen' },
  ];

  isLoggedIn(): boolean {
    return this.authService.isLoggedin();
  }

  isStudent(): boolean {
    return this.isLoggedIn() && this.authService.getRole() !== 'lecturer';
  }

  isHiddenOnMobile(route: string): boolean {
    return this.authService.isStudent() && !this.mobileBottomRoutes.includes(route);
  }

  getVisibleMobileMainItems(): NavItem[] {
    const items = this.getNavItems();
    if (!this.isStudent()) {
      return items;
    }
    return items.filter((item) => this.mobileBottomRoutes.includes(item.route));
  }

  getMobileBottomNavItems(): NavItem[] {
    if (!this.isLoggedIn()) {
      return this.publicNavItems.map((item) =>
        item.route === '/registrierungsformular'
          ? { label: 'Login', icon: 'login', route: '/login' }
          : item,
      );
    }
    if (this.authService.getRole() === 'lecturer') {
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

  onLogout(): void {
    this.closeMobileMenu();
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getNavItems(): NavItem[] {
    return this.authService.getRole() === 'lecturer' ? this.professorNavItems : this.mainNavItems;
  }
}