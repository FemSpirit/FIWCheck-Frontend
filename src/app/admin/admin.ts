
import { Component,computed, inject, signal } from '@angular/core';



import { AdminUserService } from '../services/admin-user.service';
import { Benutzerkonto } from '../shared/benutzerkonto';
import { MatDialog } from '@angular/material/dialog';
import { ProfessorenAnlegen } from '../professoren_anlegen/professoren_anlegen';

@Component({
  selector: 'app-admin',
  imports: [],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  private readonly adminUserService = inject(AdminUserService);
   private readonly dialog = inject(MatDialog);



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
    this.ladeBenutzer();
  }

  protected setTab(tab: 'student' | 'lecturer'): void {
    this.activeTab.set(tab);
  }

 protected openCreateOverlay(): void {
  this.oeffneFormular();
}

protected onEdit(konto: Benutzerkonto): void {
  this.oeffneFormular(konto);
}

private oeffneFormular(konto?: Benutzerkonto): void {
  this.dialog
    .open(ProfessorenAnlegen, { data: konto, width: '440px', maxWidth: '95vw' })
    .afterClosed()
    .subscribe((gespeichert) => {
      if (gespeichert) this.ladeBenutzer();
    });
}

  protected onToggleStatus(konto: Benutzerkonto): void {
  this.adminUserService
    .setAktiv(konto.userId, !konto.active)
    .subscribe(() => this.ladeBenutzer());
}

   private ladeBenutzer(): void {
    this.adminUserService.getBenutzer().subscribe((liste) => this.benutzer.set(liste));
  }

}