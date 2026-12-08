import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Course } from '../../models/course.models';
import { AnteaterApiService, describeApiError } from '../../services/anteater-api.service';
import { unitsLabel } from '../../utils/grade-utils';

type SearchStatus = 'idle' | 'invalid' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-course-search',
  imports: [FormsModule, RouterLink],
  templateUrl: './course-search.component.html',
  styleUrl: './course-search.component.css',
})
export class CourseSearchComponent implements OnInit {
  private api = inject(AnteaterApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private searchSubscription?: Subscription;

  department = signal('');
  courseNumber = signal('');
  status = signal<SearchStatus>('idle');
  results = signal<Course[]>([]);
  errorMessage = signal('');
  statusMessage = signal('');

  readonly unitsLabel = unitsLabel;

  readonly examples = [
    { department: 'COMPSCI', courseNumber: '161' },
    { department: 'I&C SCI', courseNumber: '45C' },
    { department: 'MATH', courseNumber: '2A' },
    { department: 'STATS', courseNumber: '67' },
  ];

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const department = params.get('department') ?? '';
      if (department) {
        this.department.set(department);
        this.courseNumber.set(params.get('number') ?? '');
        this.runSearch();
      } else {
        this.resetState();
      }
    });
  }

  onSubmit(): void {
    const department = this.department().trim().toUpperCase().replace(/\s+/g, ' ');
    const courseNumber = this.courseNumber().trim().toUpperCase();

    if (!/^[A-Z&/ -]+$/.test(department)) {
      this.showInvalid('Enter a department code using letters, such as COMPSCI or I&C SCI.');
      return;
    }
    if (courseNumber && !/^[A-Z0-9]{1,8}$/.test(courseNumber)) {
      this.showInvalid('Course numbers can only contain letters and digits, such as 161 or 45C.');
      return;
    }

    this.department.set(department);
    this.courseNumber.set(courseNumber);
    const params = this.route.snapshot.queryParamMap;
    if (params.get('department') === department && (params.get('number') ?? '') === courseNumber) {
      this.runSearch();
    } else {
      this.router.navigate(['/'], { queryParams: { department, number: courseNumber || null } });
    }
  }

  searchExample(department: string, courseNumber: string): void {
    this.department.set(department);
    this.courseNumber.set(courseNumber);
    this.onSubmit();
  }

  clear(): void {
    this.department.set('');
    this.courseNumber.set('');
    this.router.navigate(['/']);
    this.resetState();
  }

  runSearch(): void {
    this.searchSubscription?.unsubscribe();
    this.status.set('loading');
    this.results.set([]);
    this.statusMessage.set('Searching courses...');

    this.searchSubscription = this.api
      .searchCourses(this.department(), this.courseNumber())
      .subscribe({
        next: (courses) => {
          this.results.set(courses);
          this.status.set('success');
          this.statusMessage.set(
            courses.length === 0
              ? 'No courses found.'
              : `${courses.length} matching course${courses.length === 1 ? '' : 's'} found.`,
          );
        },
        error: (error) => {
          this.status.set('error');
          this.errorMessage.set(describeApiError(error));
          this.statusMessage.set(this.errorMessage());
        },
      });
  }

  private showInvalid(message: string): void {
    this.searchSubscription?.unsubscribe();
    this.status.set('invalid');
    this.results.set([]);
    this.errorMessage.set(message);
    this.statusMessage.set(message);
  }

  private resetState(): void {
    this.searchSubscription?.unsubscribe();
    this.status.set('idle');
    this.results.set([]);
    this.statusMessage.set('');
  }
}
