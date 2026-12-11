import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KeinZugriff } from './kein-zugriff';

describe('KeinZugriff', () => {
  let fixture: ComponentFixture<KeinZugriff>;
  let seite: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KeinZugriff]
    }).compileComponents();

    fixture = TestBed.createComponent(KeinZugriff);
    await fixture.whenStable();
    seite = fixture.nativeElement as HTMLElement;
  });

  it('wird erstellt', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('zeigt die Überschrift Kein Zugriff', () => {
    const titel = seite.querySelector('.meldung-titel');
    expect(titel?.textContent).toContain('Kein Zugriff');
  });

  it('erklärt, dass die Statistik nur für Professor:innen sichtbar ist', () => {
    const text = seite.querySelector('.meldung-text');
    expect(text?.textContent).toContain('nur für Professor:innen sichtbar');
  });

  it('kennzeichnet die Meldung als Statusmeldung', () => {
    const meldung = seite.querySelector('.meldung');
    expect(meldung?.getAttribute('role')).toBe('status');
  });
});