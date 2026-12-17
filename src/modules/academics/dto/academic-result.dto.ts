import { GradeTerm } from '../../../generated/prisma/enums';
import type { Prisma } from '../../../generated/prisma/client';

export class AcademicResultResponse {
  id: string;
  studentId: string;
  term: GradeTerm;
  academicYear: string;
  grades: Prisma.JsonValue;
}
