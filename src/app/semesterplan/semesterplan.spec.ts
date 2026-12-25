import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Semesterplan } from './semesterplan';

describe('Semesterplan', () => {
  let component: Semesterplan;
  let fixture: ComponentFixture<Semesterplan>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Semesterplan],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Semesterplan);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
