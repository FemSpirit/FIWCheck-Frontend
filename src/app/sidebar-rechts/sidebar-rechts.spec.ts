import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarRechtsComponent } from './sidebar-rechts';
import { NotenService } from '../services/noten.service';
import { SemesterplanService } from '../services/semesterplan.service';

describe('SidebarRechtsComponent', () => {
  let component: SidebarRechtsComponent;
  let fixture: ComponentFixture<SidebarRechtsComponent>;
  let notenService: NotenService;
  let semesterplanService: SemesterplanService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarRechtsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarRechtsComponent);
    component = fixture.componentInstance;
    notenService = TestBed.inject(NotenService);
    semesterplanService = TestBed.inject(SemesterplanService);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle collapsed state', () => {
    expect(component.isCollapsed()).toBe(false);
    component.toggleSidebar();
    expect(component.isCollapsed()).toBe(true);
  });

  it('den Studienfortschritt berechnen und den Notendurchschnitt formatieren', () => {
    const bestandeneEcts = semesterplanService.bestandeneEcts();

    const erwarteterFortschritt = Math.min(
      100,
      Math.round((bestandeneEcts / 180) * 100),
    );

    expect(component.fortschritt()).toBe(erwarteterFortschritt);

    const erwarteterNotenschnitt = notenService.notenschnitt();

    const erwarteterText = erwarteterNotenschnitt === null
      ? '–'
      : erwarteterNotenschnitt.toFixed(2).replace('.', ',');

    expect(component.notenschnittText()).toBe(erwarteterText);
  });
})
