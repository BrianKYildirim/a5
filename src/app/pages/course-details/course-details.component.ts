import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Course, GradeRecord, TermFilter } from '../../models/course.models';
import { AnteaterApiService, describeApiError } from '../../services/anteater-api.service';
import { GradeDistributionComponent } from '../../components/grade-distribution/grade-distribution.component';
import { TermFilterComponent } from '../../components/term-filter/term-filter.component';
import {
  availableYears,
  describeTerm,
  filterByTerm,
  formatGpa,
  formatPercent,
  readTermFilter,
  summarizeByInstructor,
  summarizeGrades,
  termQueryParams,
  unitsLabel,
} from '../../utils/grade-utils';

type LoadStatus = 'loading' | 'ready' | 'not-found' | 'error';

@Component({
  selector: 'app-course-details',
  imports: [DecimalPipe, RouterLink, GradeDistributionComponent, TermFilterComponent],
  templateUrl: './course-details.component.html',
  styleUrl: './course-details.component.css',
})
export class CourseDetailsComponent implements OnInit {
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
  selectedInstructors = signal<string[]>([]);

  years = computed(() => availableYears(this.records()));
  filteredRecords = computed(() => filterByTerm(this.records(), this.filter()));
  summary = computed(() => summarizeGrades(this.filteredRecords()));
  instructors = computed(() => summarizeByInstructor(this.filteredRecords()));
  comparableInstructorCount = computed(
    () => this.instructors().filter((instructor) => instructor.summary.total > 0).length,
  );

  heading = computed(() => {
    const course = this.course();
    if (course) {
      return `${course.department} ${course.courseNumber}: ${course.title}`;
    }
    return this.status() === 'not-found' ? 'Course not found' : 'Course Details';
  });

  statusMessage = computed(() => {
    if (this.status() === 'loading') {
      return 'Loading historical grades...';
    }
    if (this.status() !== 'ready') {
      return this.errorMessage();
    }
    const term = describeTerm(this.filter());
    const sections = this.filteredRecords().length;
    return sections === 0
      ? `No historical grade records for ${term}.`
      : `Showing ${this.summary().total} recorded letter grades from ${sections} sections for ${term}.`;
  });

  readonly formatGpa = formatGpa;
  readonly formatPercent = formatPercent;
  readonly unitsLabel = unitsLabel;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.courseId.set(params.get('courseId') ?? '');
      const query = this.route.snapshot.queryParamMap;
      this.filter.set(readTermFilter(query.get('year'), query.get('quarter')));
      this.selectedInstructors.set([]);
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
        this.course.set(course);
        this.records.set(records);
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
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: termQueryParams(filter),
      replaceUrl: true,
    });

    const usable = this.instructors().filter((instructor) => instructor.summary.total > 0);
    this.selectedInstructors.update((names) =>
      names.filter((name) => usable.some((i) => i.name === name)),
    );
  }

  isSelected(name: string): boolean {
    return this.selectedInstructors().includes(name);
  }

  toggleInstructor(name: string): void {
    if (this.isSelected(name)) {
      this.selectedInstructors.update((names) => names.filter((selected) => selected !== name));
    } else if (this.selectedInstructors().length < 2) {
      this.selectedInstructors.update((names) => [...names, name]);
    }
  }

  compare(): void {
    const course = this.course();
    const [first, second] = this.selectedInstructors();
    if (!course || !first || !second) {
      return;
    }
    this.router.navigate(['/compare', course.id], {
      queryParams: { i1: first, i2: second, ...termQueryParams(this.filter()) },
    });
  }
}
