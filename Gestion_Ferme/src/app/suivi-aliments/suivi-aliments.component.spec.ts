import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuiviAlimentsComponent } from './suivi-aliments.component';

describe('SuiviAlimentsComponent', () => {
  let component: SuiviAlimentsComponent;
  let fixture: ComponentFixture<SuiviAlimentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuiviAlimentsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuiviAlimentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
