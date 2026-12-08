import { Routes } from '@angular/router';
import { CourseSearchComponent } from './pages/course-search/course-search.component';
import { CourseDetailsComponent } from './pages/course-details/course-details.component';
import { InstructorComparisonComponent } from './pages/instructor-comparison/instructor-comparison.component';

export const routes: Routes = [
  { path: '', component: CourseSearchComponent, title: 'Course Search | ZotCourseData' },
  {
    path: 'course/:courseId',
    component: CourseDetailsComponent,
    title: 'Course Details | ZotCourseData',
  },
  {
    path: 'compare/:courseId',
    component: InstructorComparisonComponent,
    title: 'Compare Instructors | ZotCourseData',
  },
  { path: '**', redirectTo: '' },
];
