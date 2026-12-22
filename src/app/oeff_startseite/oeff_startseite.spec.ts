import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OeffStartseite } from './oeff_startseite';

describe('OeffStartseite', () => {
  let component: OeffStartseite;
  let fixture: ComponentFixture<OeffStartseite>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OeffStartseite],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(OeffStartseite);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
