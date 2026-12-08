import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  Course,
  GradeRecord,
  InstructorSummary,
  LetterGrade,
  TermFilter,
} from '../../models/course.models';
import { AnteaterApiService, describeApiError } from '../../services/anteater-api.service';
import { GradeDistributionComponent } from '../../components/grade-distribution/grade-distribution.component';
import { TermFilterComponent } from '../../components/term-filter/term-filter.component';
import {
  LETTER_GRADES,
  availableYears,
  describeTerm,
  filterByTerm,
  formatGpa,
  formatPercent,
  readTermFilter,
  summarizeByInstructor,
  summarizeGrades,
  termQueryParams,
} from '../../utils/grade-utils';

type LoadStatus = 'loading' | 'ready' | 'not-found' | 'error';

@Component({
  selector: 'app-instructor-comparison',
  imports: [DecimalPipe, FormsModule, RouterLink, GradeDistributionComponent, TermFilterComponent],
  templateUrl: './instructor-comparison.component.html',
  styleUrl: './instructor-comparison.component.css',
})
export class InstructorComparisonComponent implements OnInit {
  private api = inject(AnteaterApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private loadSubscription?: Subscription;

  courseId = signal('');
  status = signal<LoadStatus>('loading');
  errorMessage = signal('');
  course = signal<Course | null>(null);
  records = signal<GradeRecord[]>([]);
  filter = signal<TermFilter>({ year: '', quarter: '' });
  instructor1 = signal('');
  instructor2 = signal('');

  years = computed(() => availableYears(this.records()));

  instructorNames = computed(() =>
    summarizeByInstructor(this.records())
      .filter((instructor) => instructor.summary.total > 0)
      .map((instructor) => instructor.name)
      .sort(),
  );

  compared = computed<InstructorSummary[]>(() => {
    const termRecords = filterByTerm(this.records(), this.filter());
    return [this.instructor1(), this.instructor2()]
      .filter((name) => name !== '')
      .map((name) => {
        const sections = termRecords.filter((record) => record.instructors.includes(name));
        return { name, sectionCount: sections.length, summary: summarizeGrades(sections) };
      });
  });

  heading = computed(() => {
    const course = this.course();
    if (course) {
      return `Compare Instructors: ${course.department} ${course.courseNumber}`;
    }
    return this.status() === 'not-found' ? 'Course not found' : 'Compare Instructors';
  });

  statusMessage = computed(() => {
    if (this.status() === 'loading') {
      return 'Loading historical grades...';
    }
    if (this.status() !== 'ready') {
      return this.errorMessage();
    }
    return this.compared().length === 2
      ? `Comparing ${this.instructor1()} and ${this.instructor2()} for ${describeTerm(this.filter())}.`
      : 'Select two different instructors to compare.';
  });

  readonly letterGrades = LETTER_GRADES;
  readonly formatGpa = formatGpa;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.courseId.set(params.get('courseId') ?? '');
      this.load();
    });
  }

  load(): void {
    this.loadSubscription?.unsubscribe();
    this.status.set('loading');
    this.course.set(null);
    this.records.set([]);

    this.loadSubscription = this.api.getCourseWithGrades(this.courseId()).subscribe({
      next: ({ course, records }) => {
        const query = this.route.snapshot.queryParamMap;
        this.course.set(course);
        this.records.set(records);
        this.filter.set(readTermFilter(query.get('year'), query.get('quarter')));

        const first = this.validInstructor(query.get('i1'));
        const second = this.validInstructor(query.get('i2'));
        this.instructor1.set(first);
        this.instructor2.set(second === first ? '' : second);
        this.status.set('ready');
      },
      error: (error) => {
        const notFound = error instanceof HttpErrorResponse && error.status === 404;
        this.errorMessage.set(
          notFound ? 'That course could not be found.' : describeApiError(error),
        );
        this.status.set(notFound ? 'not-found' : 'error');
      },
    });
  }

  onFilterChange(filter: TermFilter): void {
    this.filter.set(filter);
    this.updateUrl();
  }

  updateUrl(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        i1: this.instructor1() || null,
        i2: this.instructor2() || null,
        ...termQueryParams(this.filter()),
      },
      replaceUrl: true,
    });
  }

  percentage(instructor: InstructorSummary, grade: LetterGrade): string {
    return formatPercent(instructor.summary.percentages?.[grade]);
  }

  private validInstructor(name: string | null): string {
    return name && this.instructorNames().includes(name) ? name : '';
  }
}
