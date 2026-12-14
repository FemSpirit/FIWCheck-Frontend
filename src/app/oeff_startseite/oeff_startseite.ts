import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../shared/auth.service';

@Component({
  selector: 'app-oeff-startseite',
  templateUrl: './oeff_startseite.html',
  styleUrl: './oeff_startseite.css',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ]
})
export class OeffStartseite {

}