import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, switchMap, tap } from 'rxjs';
import { ApiResponse, Course, GradeRecord } from '../models/course.models';

const BASE_URL = 'https://anteaterapi.com/v2/rest';

@Injectable({ providedIn: 'root' })
export class AnteaterApiService {
  private http = inject(HttpClient);

  private gradeCache = new Map<string, GradeRecord[]>();

  searchCourses(department: string, courseNumber: string): Observable<Course[]> {
    let params = new HttpParams().set('department', department).set('take', 100);
    if (/^\d+$/.test(courseNumber)) {
      params = params.set('courseNumeric', courseNumber);
    } else if (courseNumber) {
      params = params.set('courseNumber', courseNumber);
    }
    return this.http
      .get<ApiResponse<Course[]>>(`${BASE_URL}/courses`, { params })
      .pipe(map((response) => this.unwrap(response)));
  }

  getCourse(courseId: string): Observable<Course> {
    return this.http
      .get<ApiResponse<Course>>(`${BASE_URL}/courses/${encodeURIComponent(courseId)}`)
      .pipe(map((response) => this.unwrap(response)));
  }

  getGrades(course: Course): Observable<GradeRecord[]> {
    const cached = this.gradeCache.get(course.id);
    if (cached) {
      return of(cached);
    }
    const params = new HttpParams()
      .set('department', course.department)
      .set('courseNumber', course.courseNumber);
    return this.http.get<ApiResponse<GradeRecord[]>>(`${BASE_URL}/grades/raw`, { params }).pipe(
      map((response) => this.unwrap(response)),
      tap((records) => this.gradeCache.set(course.id, records)),
    );
  }

  getCourseWithGrades(courseId: string): Observable<{ course: Course; records: GradeRecord[] }> {
    return this.getCourse(courseId).pipe(
      switchMap((course) => this.getGrades(course).pipe(map((records) => ({ course, records })))),
    );
  }

  private unwrap<T>(response: ApiResponse<T>): T {
    if (!response || !response.ok || response.data === undefined) {
      throw new Error(response?.message ?? 'Unexpected response from Anteater API.');
    }
    return response.data;
  }
}

export function describeApiError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Could not reach Anteater API. Check your internet connection and try again.';
    }
    if (error.status === 429) {
      return 'The data service is temporarily limiting requests. Please wait a moment and try again.';
    }
    if (error.status === 404) {
      return 'That course could not be found.';
    }
    if (error.status === 400 || error.status === 422) {
      return 'The request was not accepted by Anteater API. Check your input and try again.';
    }
  }
  return 'Something went wrong while contacting Anteater API. Please try again.';
}
