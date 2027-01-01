import { Component, signal, inject, HostListener, OnInit, OnDestroy } from '@angular/core';
import { NavigationEnd, Router,RouterOutlet } from '@angular/router';
import { Subscription, filter, map }  from 'rxjs';
import { SidebarComponent } from './sidebar/sidebar';
import { AuthService } from './shared/auth.service';
import { SidebarRechtsComponent } from './sidebar-rechts/sidebar-rechts';
import { toSignal } from '@angular/core/rxjs-interop';
import { NotenService } from './services/noten.service';
import { toSignal } from '@angular/core/rxjs-interop';



@Component({
  imports: [RouterOutlet, SidebarComponent, SidebarRechtsComponent],
  standalone: true,
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit, OnDestroy {
  protected readonly title = signal('FIWCheck-Frontend');
  protected readonly authService = inject(AuthService);
  private router = inject(Router);

  protected readonly rightSidebarOpen = signal(false);
  protected readonly isAuthenticatedRole = signal<boolean>(this.hasRole());
  private notenService = inject(NotenService);

  // true, solange eine Adresse unter /admin offen ist
  protected readonly isAdminBereich = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url.startsWith('/admin')),
    ),
    { initialValue: false },
  );

  private subs = new Subscription();

  ngOnInit(): void {
    this.isAuthenticatedRole.set(this.hasRole());

    this.ladeNotenschnittWennAngemeldet();

    this.subs.add(
      this.authService.loggedInChange.subscribe(() => {
        this.isAuthenticatedRole.set(this.hasRole());
        this.ladeNotenschnittWennAngemeldet();
      }),
    );

    this.subs.add(
      this.authService.userChange.subscribe(() => {
        this.isAuthenticatedRole.set(this.hasRole());
        this.ladeNotenschnittWennAngemeldet();
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private hasRole(): boolean {
    const role = this.authService.getRole();
    return role === 'student' || role === 'lecturer';
  }

  protected toggleRightSidebar(): void {
    this.rightSidebarOpen.update((open) => !open);
  }

  protected closeRightSidebar(): void {
    this.rightSidebarOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.rightSidebarOpen()) {
      this.closeRightSidebar();
    }
  }

  private ladeNotenschnittWennAngemeldet(): void {
    if (this.authService.getRole() !== 'student') {
      this.notenService.setNotenschnitt(null);
      return;
    }

    this.notenService.ladeNotenschnitt().subscribe({
      error: (error) => {
        console.error('Fehler beim Laden des Notenschnitts:', error);
        this.notenService.setNotenschnitt(null);
      },
    });
  }
}
