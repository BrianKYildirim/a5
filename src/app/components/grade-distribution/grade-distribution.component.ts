import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { GradeSummary } from '../../models/course.models';
import { LETTER_GRADES, formatPercent } from '../../utils/grade-utils';

@Component({
  selector: 'app-grade-distribution',
  imports: [DecimalPipe],
  templateUrl: './grade-distribution.component.html',
  styleUrl: './grade-distribution.component.css',
})
export class GradeDistributionComponent {
  summary = input.required<GradeSummary>();
  heading = input('Historical Grade Distribution');
  emptyMessage = input('No recorded letter grades are available for this selection.');

  readonly grades = LETTER_GRADES;
  readonly formatPercent = formatPercent;
}
