import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Profil } from './profil';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SidebarRechtsComponent } from '../sidebar-rechts/sidebar-rechts';

await TestBed.configureTestingModule({
  imports: [SidebarRechtsComponent],
  providers: [provideHttpClient(), provideHttpClientTesting()],
}).compileComponents();

describe('Profil', () => {
  let component: Profil;
  let fixture: ComponentFixture<Profil>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Profil],
    }).compileComponents();

    fixture = TestBed.createComponent(Profil);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
