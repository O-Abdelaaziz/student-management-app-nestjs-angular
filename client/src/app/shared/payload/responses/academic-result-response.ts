export type AcademicTerm = 'FIRST_TERM' | 'SECOND_TERM' | 'THIRD_TERM';

export interface AcademicResultResponse {
  id: string;
  studentId: string;
  term: AcademicTerm;
  academicYear: string;
  grades: Record<string, string>;
}
