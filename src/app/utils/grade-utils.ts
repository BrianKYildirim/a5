import {
  Course,
  GradeCounts,
  GradeRecord,
  GradeSummary,
  InstructorSummary,
  LetterGrade,
  TermFilter,
} from '../models/course.models';

export const LETTER_GRADES: LetterGrade[] = ['A', 'B', 'C', 'D', 'F'];

const GRADE_POINTS: GradeCounts = { A: 4, B: 3, C: 2, D: 1, F: 0 };

export const QUARTERS = [
  { value: 'Fall', label: 'Fall' },
  { value: 'Winter', label: 'Winter' },
  { value: 'Spring', label: 'Spring' },
  { value: 'Summer1', label: 'Summer Session I' },
  { value: 'Summer2', label: 'Summer Session II' },
  { value: 'Summer10wk', label: 'Summer 10 Week' },
];

export function quarterLabel(value: string): string {
  return QUARTERS.find((q) => q.value === value)?.label ?? value;
}

export function describeTerm(filter: TermFilter): string {
  if (filter.year && filter.quarter) {
    return `${quarterLabel(filter.quarter)} ${filter.year}`;
  }
  if (filter.year) {
    return `all quarters of ${filter.year}`;
  }
  if (filter.quarter) {
    return `${quarterLabel(filter.quarter)} quarters in all years`;
  }
  return 'all available terms';
}

export function readTermFilter(year: string | null, quarter: string | null): TermFilter {
  return {
    year: year && /^\d{4}$/.test(year) ? year : '',
    quarter: QUARTERS.some((q) => q.value === quarter) ? (quarter as string) : '',
  };
}

export function termQueryParams(filter: TermFilter): Record<string, string | null> {
  return { year: filter.year || null, quarter: filter.quarter || null };
}

export function countLetterGrades(records: GradeRecord[]): GradeCounts {
  const counts: GradeCounts = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  for (const record of records) {
    counts.A += record.gradeACount;
    counts.B += record.gradeBCount;
    counts.C += record.gradeCCount;
    counts.D += record.gradeDCount;
    counts.F += record.gradeFCount;
  }
  return counts;
}

export function totalLetterGrades(counts: GradeCounts): number {
  return LETTER_GRADES.reduce((sum, grade) => sum + counts[grade], 0);
}

export function calculatePercentages(counts: GradeCounts): GradeCounts | null {
  const total = totalLetterGrades(counts);
  if (total === 0) {
    return null;
  }
  return {
    A: (counts.A / total) * 100,
    B: (counts.B / total) * 100,
    C: (counts.C / total) * 100,
    D: (counts.D / total) * 100,
    F: (counts.F / total) * 100,
  };
}

export function estimateGpa(counts: GradeCounts): number | null {
  const total = totalLetterGrades(counts);
  if (total === 0) {
    return null;
  }
  const points = LETTER_GRADES.reduce((sum, grade) => sum + counts[grade] * GRADE_POINTS[grade], 0);
  return points / total;
}

export function summarizeGrades(records: GradeRecord[]): GradeSummary {
  const counts = countLetterGrades(records);
  return {
    counts,
    total: totalLetterGrades(counts),
    percentages: calculatePercentages(counts),
    estimatedGpa: estimateGpa(counts),
  };
}

export function filterByTerm(records: GradeRecord[], filter: TermFilter): GradeRecord[] {
  return records.filter(
    (record) =>
      (filter.year === '' || record.year === filter.year) &&
      (filter.quarter === '' || record.quarter === filter.quarter),
  );
}

export function availableYears(records: GradeRecord[]): string[] {
  const years = new Set(records.map((record) => record.year));
  return [...years].sort().reverse();
}

export function summarizeByInstructor(records: GradeRecord[]): InstructorSummary[] {
  const recordsByName = new Map<string, GradeRecord[]>();
  for (const record of records) {
    for (const name of record.instructors) {
      if (name === 'STAFF') {
        continue;
      }
      const list = recordsByName.get(name) ?? [];
      list.push(record);
      recordsByName.set(name, list);
    }
  }

  const summaries: InstructorSummary[] = [];
  recordsByName.forEach((list, name) => {
    summaries.push({ name, sectionCount: list.length, summary: summarizeGrades(list) });
  });
  return summaries.sort(
    (a, b) => b.summary.total - a.summary.total || a.name.localeCompare(b.name),
  );
}

export function formatPercent(value: number | null | undefined): string {
  return value === null || value === undefined ? 'N/A' : `${value.toFixed(1)}%`;
}

export function formatGpa(value: number | null): string {
  return value === null ? 'N/A' : value.toFixed(2);
}

export function unitsLabel(course: Course): string {
  const units =
    course.minUnits === course.maxUnits
      ? `${course.minUnits}`
      : `${course.minUnits}-${course.maxUnits}`;
  return `${units} unit${units === '1' ? '' : 's'}`;
}
