export interface ApiResponse<T> {
  ok: boolean;
  data: T;
  message?: string;
}

export interface Course {
  id: string;
  department: string;
  courseNumber: string;
  title: string;
  minUnits: number;
  maxUnits: number;
  description: string;
}

export interface GradeRecord {
  year: string;
  quarter: string;
  sectionCode: string;
  instructors: string[];
  gradeACount: number;
  gradeBCount: number;
  gradeCCount: number;
  gradeDCount: number;
  gradeFCount: number;
  gradePCount: number;
  gradeNPCount: number;
  gradeWCount: number;
}

export type LetterGrade = 'A' | 'B' | 'C' | 'D' | 'F';

export type GradeCounts = Record<LetterGrade, number>;

export interface GradeSummary {
  counts: GradeCounts;
  total: number;
  percentages: GradeCounts | null;
  estimatedGpa: number | null;
}

export interface InstructorSummary {
  name: string;
  sectionCount: number;
  summary: GradeSummary;
}

export interface TermFilter {
  year: string;
  quarter: string;
}
