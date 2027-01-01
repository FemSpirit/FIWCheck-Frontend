
import { Component,computed, inject, signal } from '@angular/core';

import { AdminUserService } from '../services/admin-user.service';
import { Benutzerkonto } from '../shared/benutzerkonto';

@Component({
  selector: 'app-admin',
  imports: [],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  private readonly adminUserService = inject(AdminUserService);


  protected readonly benutzer = signal<Benutzerkonto[]>([]);
  protected readonly activeTab = signal<'student' | 'lecturer'>('lecturer');

  protected readonly studentCount = computed(
    () => this.benutzer().filter((b) => b.role === 'student').length,
  );

  protected readonly professorCount = computed(
    () => this.benutzer().filter((b) => b.role === 'lecturer').length,
  );

  protected readonly gefilterteBenutzer = computed(() =>
    this.benutzer().filter((b) => b.role === this.activeTab()),
  );


  constructor() {
    this.adminUserService.getBenutzer().subscribe((liste) => this.benutzer.set(liste));
  }


  protected setTab(tab: 'student' | 'lecturer'): void {
    this.activeTab.set(tab);
  }


  protected openCreateOverlay(): void {
    console.log('Overlay zum Anlegen öffnen');
  }

  protected onEdit(konto: Benutzerkonto): void {
    console.log('Bearbeiten:', konto);
  }

  protected onToggleStatus(konto: Benutzerkonto): void {
    console.log('Status ändern:', konto);
  }

}