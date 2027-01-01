import { TestBed } from '@angular/core/testing';
import { Admin } from './admin';

describe('Admin', () => {
 function erstellen() {
    const fixture = TestBed.createComponent(Admin);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const klick = (text: string) => {
      const button = Array.from(element.querySelectorAll('button')).find((b) =>
        b.textContent?.trim().startsWith(text),
      );
      button!.click();
      fixture.detectChanges();
    };
    const zeilen = () => element.querySelectorAll('tbody tr').length;
    return { element, klick, zeilen };
  }

  it('filtert nach Rolle', () => {
    const { klick, zeilen } = erstellen();
    expect(zeilen()).toBe(3);
    klick('Studentinnen');
    expect(zeilen()).toBe(2);
     });


     it('deaktiviert ein Konto', () => {
  const { element, klick } = erstellen();
  klick('Deaktivieren');
  expect(element.querySelector('tbody tr')!.textContent).toContain('Aktivieren');
});

});