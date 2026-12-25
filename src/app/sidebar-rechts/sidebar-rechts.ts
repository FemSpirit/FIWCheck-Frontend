import {
  Component,
  computed,
  signal,
  inject,
  OnInit,
  Output,
  EventEmitter,
  HostListener,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from '../shared/auth.service';
import { NotenService } from '../services/noten.service';
import { SemesterplanService } from '../services/semesterplan.service';
import { switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-sidebar-rechts',
  standalone: true,
  imports: [],
  templateUrl: './sidebar-rechts.html',
  styleUrl: './sidebar-rechts.css',
  host: {
    '[class.collapsed]': 'isCollapsed()',
  },
})
export class SidebarRechtsComponent implements OnInit {
  // Zugriff auf die Rolle der angemeldeten Person
  private authService = inject(AuthService);
  // Notendurchnitt 
  private notenService = inject(NotenService);
  private semesterplanService = inject(SemesterplanService);

  isCollapsed = signal(false);

  // Ist die angemeldete Person eine Lehrende?
  istLehrende(): boolean {
    return this.authService.isLecturer();
  }

  // TODO: Werte später aus dem Backend/Service laden (aktuell Platzhalter wie im Mockup)
  private profilName = toSignal(this.authService.profilName$, { initialValue: '' });
  name = computed(() => this.profilName());
  avatarUrl = 'assets/images/katzefiwilogo.png';
  lpBestanden = this.semesterplanService.bestandeneEcts;
  lpGesamt = 180;
  notenschnitt = this.notenService.notenschnitt;
  moduleDiesesSemester = signal(6);

  ngOnInit(): void {
    this.authService.ladeProfilName();
  }
  
  // Fortschritt in Prozent für den Balken
  fortschritt = computed(() =>
    Math.min(100, Math.round((this.lpBestanden() / this.lpGesamt) * 100)),
  );

  // 2.03 -> "2,03", kein Wert -> "–"
  notenschnittText = computed(() => {
    const n = this.notenschnitt();
    return n === null ? '–' : n.toFixed(2).replace('.', ',');
  });

  toggleSidebar(): void {
    this.isCollapsed.update((val) => !val);
  }

  @Output() closeDrawer = new EventEmitter<void>();

  isMobileDrawer(): boolean {
    return typeof window !== 'undefined' && window.innerWidth <= 768;
  }

  onToggleClick(): void {
    if (this.isMobileDrawer()) {
      this.isCollapsed.set(false); // sicherstellen, dass beim nächsten Öffnen nichts zugeklappt bleibt
      this.closeDrawer.emit();
      return;
    }
    this.toggleSidebar();
  }

  isMobileView = signal(typeof window !== 'undefined' ? window.innerWidth <= 768 : false);

  @HostListener('window:resize')
  onResize(): void {
    if (typeof window !== 'undefined') {
      this.isMobileView.set(window.innerWidth <= 768);
    }
  }
}