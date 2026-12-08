import { TestBed } from '@angular/core/testing';
import { GradeDistributionComponent } from './grade-distribution.component';
import { summarizeGrades } from '../../utils/grade-utils';
import { GradeRecord } from '../../models/course.models';

function render(records: Partial<GradeRecord>[]): HTMLElement {
  const fixture = TestBed.createComponent(GradeDistributionComponent);
  fixture.componentRef.setInput('summary', summarizeGrades(records as GradeRecord[]));
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('GradeDistributionComponent', () => {
  it('shows a text label, percentage and count for every grade', () => {
    const element = render([
      { gradeACount: 3, gradeBCount: 1, gradeCCount: 0, gradeDCount: 0, gradeFCount: 0 },
    ]);
    const rows = element.querySelectorAll('.grade-row');
    expect(rows.length).toBe(5);
    expect(rows[0].textContent).toContain('A');
    expect(rows[0].textContent).toContain('75.0%');
    expect(rows[0].textContent).toContain('3');
    expect(element.querySelector('.bar-track')?.getAttribute('aria-hidden')).toBe('true');
    expect((element.querySelector('.grade-a') as HTMLElement).style.width).toBe('75%');
  });

  it('shows an empty message instead of bars when there are no letter grades', () => {
    const element = render([]);
    expect(element.querySelector('.grade-row')).toBeNull();
    expect(element.textContent).toContain('No recorded letter grades');
    expect(element.textContent).not.toContain('NaN');
  });
});
