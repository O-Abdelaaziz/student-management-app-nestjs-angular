import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AcademicService } from '../../../shared/services/academic.service';
import { ClassroomService } from '../../../shared/services/classroom.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';
import { AcademicResultResponse } from '../../../shared/payload/responses/academic-result-response';
import { UserResponse } from '../../../shared/payload/responses/user-response';

interface GradeEntry {
  readonly subject: string;
  readonly grade: string;
}

interface AcademicResultView {
  readonly id: string;
  readonly term: string;
  readonly academicYear: string;
  readonly grades: readonly GradeEntry[];
}

@Component({
  imports: [RouterLink],
  standalone: true,
  selector: 'app-dashboard',
  styleUrl: './dashboard.component.css',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private readonly _classroomService = inject(ClassroomService);
  private readonly _academicService = inject(AcademicService);

  protected readonly isLoading = signal(true);
  protected readonly classmates = signal<readonly UserResponse[]>([]);
  protected readonly academicResults = signal<readonly AcademicResultView[]>([]);
  protected readonly classmatesError = signal<string | null>(null);
  protected readonly resultsError = signal<string | null>(null);
  protected readonly subjectCount = computed(() =>
    this.academicResults().reduce((count, result) => count + result.grades.length, 0),
  );

  ngOnInit(): void {
    void this.refreshDashboard();
  }

  protected async refreshDashboard(): Promise<void> {
    this.isLoading.set(true);
    this.classmatesError.set(null);
    this.resultsError.set(null);

    const [classmatesResult, academicResultsResult] = await Promise.allSettled([
      this._classroomService.getMyClassmates(),
      this._academicService.getMyResults(),
    ]);

    if (classmatesResult.status === 'fulfilled') {
      this.classmates.set(classmatesResult.value);
    } else {
      this.classmatesError.set(
        getHttpErrorMessage(classmatesResult.reason, 'Unable to load your classmates.'),
      );
    }

    if (academicResultsResult.status === 'fulfilled') {
      this.academicResults.set(
        academicResultsResult.value.map((result) => this.toAcademicResultView(result)),
      );
    } else {
      this.resultsError.set(
        getHttpErrorMessage(academicResultsResult.reason, 'Unable to load your academic results.'),
      );
    }

    this.isLoading.set(false);
  }

  protected displayName(classmate: UserResponse): string {
    const name = [classmate.firstName, classmate.lastName]
      .filter((part): part is string => Boolean(part?.trim()))
      .join(' ');

    return name || 'Student';
  }

  protected initials(classmate: UserResponse): string {
    const initials = `${classmate.firstName?.trim().charAt(0) ?? ''}${
      classmate.lastName?.trim().charAt(0) ?? ''
    }`.toUpperCase();

    return initials || 'S';
  }

  private toAcademicResultView(result: AcademicResultResponse): AcademicResultView {
    return {
      id: result.id,
      term: result.term
        .toLowerCase()
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' '),
      academicYear: result.academicYear,
      grades: Object.entries(result.grades).map(([subject, grade]) => ({
        subject,
        grade,
      })),
    };
  }
}
