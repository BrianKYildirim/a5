import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TermFilter } from '../../models/course.models';
import { QUARTERS } from '../../utils/grade-utils';

@Component({
  selector: 'app-term-filter',
  imports: [FormsModule],
  templateUrl: './term-filter.component.html',
  styleUrl: './term-filter.component.css',
})
export class TermFilterComponent {
  years = input<string[]>([]);
  filter = input<TermFilter>({ year: '', quarter: '' });
  filterChange = output<TermFilter>();

  readonly quarters = QUARTERS;

  setYear(year: string): void {
    this.filterChange.emit({ ...this.filter(), year });
  }

  setQuarter(quarter: string): void {
    this.filterChange.emit({ ...this.filter(), quarter });
  }

  reset(): void {
    this.filterChange.emit({ year: '', quarter: '' });
  }
}
