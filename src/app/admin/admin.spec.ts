import { TestBed } from '@angular/core/testing';
import { Admin } from './admin';

describe('Admin', () => {
  it('zeigt alle Benutzerkonten aus dem Service an', async () => {
    const fixture = TestBed.createComponent(Admin);
    fixture.detectChanges();
    await fixture.whenStable();

    const zeilen = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(zeilen.length).toBe(5);
  });
});