import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GeschStartseite } from './gesch-startseite';

describe('GeschStartseite', () => {
  let component: GeschStartseite;
  let fixture: ComponentFixture<GeschStartseite>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeschStartseite],
    }).compileComponents();

    fixture = TestBed.createComponent(GeschStartseite);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
