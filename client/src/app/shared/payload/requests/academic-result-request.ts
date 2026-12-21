import { AcademicTerm } from '../responses/academic-result-response';

export interface AcademicResultRequest {
  studentId: string;
  term: AcademicTerm;
  academicYear: string;
  grades: Record<string, string>;
}
