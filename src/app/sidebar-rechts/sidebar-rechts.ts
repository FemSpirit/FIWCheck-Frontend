import { Component, computed, signal, inject, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from '../shared/auth.service';

@Component({
  selector: 'app-sidebar-rechts',
  standalone: true,
  imports: [],
  templateUrl: './sidebar-rechts.html',
  styleUrl: './sidebar-rechts.css',
  host: {
    '[class.collapsed]': 'isCollapsed()'
  }
})
export class SidebarRechtsComponent implements OnInit {
  private authService = inject(AuthService);

  isCollapsed = signal(false);

  private profilName = toSignal(this.authService.profilName$, { initialValue: '' });
  name = computed(() => this.profilName() );

    // Zugriff auf die Rolle der angemeldeten Person
  private authService = inject(AuthService);

  // Ist die angemeldete Person eine Lehrende?
  istLehrende(): boolean {
    return this.authService.getRole() === 'lecturer';
  }

  // TODO: Werte später aus dem Backend/Service laden (aktuell Platzhalter wie im Mockup)
  name = signal('Marie');
  avatarUrl = 'assets/images/katzefiwilogo.png';
  lpBestanden = signal(55);
  lpGesamt = 180;
  notenschnitt = signal<number | null>(2.03);
  moduleDiesesSemester = signal(6);

  ngOnInit(): void {
    this.authService.ladeProfilName();
  }

  // Fortschritt in Prozent für den Balken
  fortschritt = computed(() =>
    Math.min(100, Math.round((this.lpBestanden() / this.lpGesamt) * 100))
  );

  // 2.03 -> "2,03", kein Wert -> "–"
  notenschnittText = computed(() => {
    const n = this.notenschnitt();
    return n === null ? '–' : n.toFixed(2).replace('.', ',');
  });

  toggleSidebar(): void {
    this.isCollapsed.update((val) => !val);
  }
}