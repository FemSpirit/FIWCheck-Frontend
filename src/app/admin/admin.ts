import { Component, inject, signal } from '@angular/core';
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

  benutzer = signal<Benutzerkonto[]>([]);

  constructor() {
    this.adminUserService.getBenutzer().subscribe((liste) => this.benutzer.set(liste));
  }
}