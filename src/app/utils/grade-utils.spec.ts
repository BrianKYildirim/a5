import { GradeRecord } from '../models/course.models';
import {
  calculatePercentages,
  countLetterGrades,
  estimateGpa,
  filterByTerm,
  formatGpa,
  formatPercent,
  readTermFilter,
  summarizeByInstructor,
  summarizeGrades,
} from './grade-utils';

function record(overrides: Partial<GradeRecord>): GradeRecord {
  return {
    year: '2023',
    quarter: 'Fall',
    sectionCode: '00000',
    instructors: ['DOE, J.'],
    gradeACount: 0,
    gradeBCount: 0,
    gradeCCount: 0,
    gradeDCount: 0,
    gradeFCount: 0,
    gradePCount: 0,
    gradeNPCount: 0,
    gradeWCount: 0,
    ...overrides,
  };
}

describe('grade utilities', () => {
  const example = record({
    gradeACount: 40,
    gradeBCount: 30,
    gradeCCount: 20,
    gradeDCount: 5,
    gradeFCount: 5,
  });

  it('aggregates letter grade counts across records', () => {
    const counts = countLetterGrades([
      record({ gradeACount: 10, gradeBCount: 5, gradeFCount: 1 }),
      record({ gradeACount: 3, gradeCCount: 7, gradeDCount: 2 }),
    ]);
    expect(counts).toEqual({ A: 13, B: 5, C: 7, D: 2, F: 1 });
  });

  it('calculates percentages and estimated GPA for the example distribution', () => {
    const summary = summarizeGrades([example]);
    expect(summary.total).toBe(100);
    expect(summary.percentages?.A).toBeCloseTo(40);
    expect(summary.percentages?.F).toBeCloseTo(5);
    expect(summary.estimatedGpa).toBeCloseTo(2.95);
  });

  it('percentages add up to 100 and are not rounded early', () => {
    const percentages = calculatePercentages({ A: 1, B: 1, C: 1, D: 0, F: 0 })!;
    expect(percentages.A).toBeCloseTo(33.3333, 3);
    expect(percentages.A + percentages.B + percentages.C).toBeCloseTo(100);
  });

  it('excludes Pass/No Pass and withdrawals from letter-grade statistics', () => {
    const summary = summarizeGrades([
      record({ gradeACount: 2, gradeBCount: 2, gradePCount: 50, gradeNPCount: 10, gradeWCount: 5 }),
    ]);
    expect(summary.total).toBe(4);
    expect(summary.percentages?.A).toBeCloseTo(50);
    expect(summary.estimatedGpa).toBeCloseTo(3.5);
  });

  it('returns null statistics when there are no letter grades', () => {
    const passOnly = summarizeGrades([record({ gradePCount: 30 })]);
    expect(passOnly.total).toBe(0);
    expect(passOnly.percentages).toBeNull();
    expect(passOnly.estimatedGpa).toBeNull();

    const empty = summarizeGrades([]);
    expect(empty.total).toBe(0);
    expect(estimateGpa(empty.counts)).toBeNull();
    expect(calculatePercentages(empty.counts)).toBeNull();
  });

  it('formats unavailable values as N/A instead of NaN', () => {
    expect(formatPercent(null)).toBe('N/A');
    expect(formatPercent(undefined)).toBe('N/A');
    expect(formatGpa(null)).toBe('N/A');
    expect(formatPercent(42)).toBe('42.0%');
    expect(formatGpa(2.95)).toBe('2.95');
  });

  it('weights sections by their number of grades instead of averaging section GPAs', () => {
    const large = record({ gradeACount: 90, gradeFCount: 10 }); // section GPA 3.6
    const small = record({ gradeFCount: 10 }); // section GPA 0.0
    // Unweighted mean of section GPAs would be 1.8; the correct value is 360 / 110.
    expect(summarizeGrades([large, small]).estimatedGpa).toBeCloseTo(360 / 110);
  });

  it('filters records by year and quarter', () => {
    const records = [
      record({ year: '2022', quarter: 'Fall' }),
      record({ year: '2023', quarter: 'Fall' }),
      record({ year: '2023', quarter: 'Winter' }),
    ];
    expect(filterByTerm(records, { year: '', quarter: '' }).length).toBe(3);
    expect(filterByTerm(records, { year: '2023', quarter: '' }).length).toBe(2);
    expect(filterByTerm(records, { year: '', quarter: 'Fall' }).length).toBe(2);
    expect(filterByTerm(records, { year: '2022', quarter: 'Winter' }).length).toBe(0);
  });

  it('credits co-taught sections to each instructor without double counting the course total', () => {
    const records = [
      record({ instructors: ['SMITH, A.', 'LEE, B.'], gradeACount: 10 }),
      record({ instructors: ['SMITH, A.'], gradeBCount: 10 }),
      record({ instructors: ['STAFF'], gradeCCount: 10 }),
    ];
    const instructors = summarizeByInstructor(records);
    expect(instructors.map((i) => i.name)).toEqual(['SMITH, A.', 'LEE, B.']);
    expect(instructors[0].summary.total).toBe(20);
    expect(instructors[1].summary.total).toBe(10);
    expect(summarizeGrades(records).total).toBe(30);
  });

  it('ignores unknown term values from the URL', () => {
    expect(readTermFilter('2023', 'Summer1')).toEqual({ year: '2023', quarter: 'Summer1' });
    expect(readTermFilter('abc', 'Autumn')).toEqual({ year: '', quarter: '' });
    expect(readTermFilter(null, null)).toEqual({ year: '', quarter: '' });
  });
});
