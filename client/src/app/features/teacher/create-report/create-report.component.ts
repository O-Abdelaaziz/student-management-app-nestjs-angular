import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { applyEach, disabled, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { AcademicTerm } from '../../../shared/payload/responses/academic-result-response';
import { UserResponse } from '../../../shared/payload/responses/user-response';
import { AcademicService } from '../../../shared/services/academic.service';
import { ClassroomService } from '../../../shared/services/classroom.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

interface GradeEntry {
  subject: string;
  grade: string;
}

interface CreateReportFormModel {
  studentId: string;
  term: AcademicTerm;
  academicYear: string;
  gradeEntries: GradeEntry[];
}

@Component({
  selector: 'app-create-report',
  standalone: true,
  imports: [FormField, FormRoot, RouterLink],
  styleUrl: './create-report.component.css',
  templateUrl: './create-report.component.html',
})
export class CreateReportComponent implements OnInit {
  private readonly _academicService = inject(AcademicService);
  private readonly _classroomService = inject(ClassroomService);
  private readonly _router = inject(Router);

  private readonly _formModel = signal<CreateReportFormModel>({
    studentId: '',
    term: 'FIRST_TERM',
    academicYear: '2026',
    gradeEntries: [{ subject: '', grade: '' }],
  });

  protected readonly isSubmitting = signal(false);

  protected readonly reportForm = form(
    this._formModel,
    (path) => {
      required(path.studentId, { message: 'Select a student.' });
      required(path.term, { message: 'Select an academic term.' });
      required(path.academicYear, { message: 'Enter the academic year.' });
      disabled(path.studentId, { when: () => this.isSubmitting() });
      disabled(path.term, { when: () => this.isSubmitting() });
      disabled(path.academicYear, { when: () => this.isSubmitting() });
      applyEach(path.gradeEntries, (gradePath) => {
        required(gradePath.subject, { message: 'Enter a subject name.' });
        required(gradePath.grade, { message: 'Select a grade.' });
        disabled(gradePath.subject, { when: () => this.isSubmitting() });
        disabled(gradePath.grade, { when: () => this.isSubmitting() });
      });
    },
    {
      submission: {
        action: async (field) => {
          this.isSubmitting.set(true);
          try {
            const values = field().value();
            const gradeEntries: [string, string][] = [];
            const subjects = new Set<string>();

            for (const entry of values.gradeEntries) {
              const subject = entry.subject.trim();
              const normalizedSubject = subject.toLowerCase();

              if (!subject) {
                return {
                  kind: 'serverError',
                  message: 'Subject names cannot be blank.',
                };
              }

              if (subjects.has(normalizedSubject)) {
                return {
                  kind: 'serverError',
                  message: `Enter each subject only once. "${subject}" is duplicated.`,
                };
              }

              subjects.add(normalizedSubject);
              gradeEntries.push([subject, entry.grade]);
            }

            if (!values.academicYear.trim()) {
              return {
                kind: 'serverError',
                message: 'Academic year cannot be blank.',
              };
            }

            const grades = Object.fromEntries(gradeEntries);

            try {
              await this._academicService.createAcademicResult({
                studentId: values.studentId,
                term: values.term,
                academicYear: values.academicYear.trim(),
                grades,
              });
            } catch (error: unknown) {
              return {
                kind: 'serverError',
                message: getHttpErrorMessage(error, 'Unable to publish this report card.'),
              };
            }

            this.successMessage.set('The report card was published successfully.');
            await this._router.navigateByUrl('/teacher/dashboard');
            return;
          } finally {
            this.isSubmitting.set(false);
          }
        },
      },
    },
  );

  protected readonly students = signal<readonly UserResponse[]>([]);
  protected readonly isLoadingStudents = signal(true);
  protected readonly studentLoadError = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly terms: readonly { value: AcademicTerm; label: string }[] = [
    { value: 'FIRST_TERM', label: 'First term' },
    { value: 'SECOND_TERM', label: 'Second term' },
    { value: 'THIRD_TERM', label: 'Third term' },
  ];

  protected readonly gradeOptions = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'];

  ngOnInit(): void {
    void this.loadStudents();
  }

  protected async loadStudents(): Promise<void> {
    this.isLoadingStudents.set(true);
    this.studentLoadError.set(null);

    try {
      const students = await this._classroomService.getMyStudents();
      this.students.set(students);
      this._formModel.update((model) => ({
        ...model,
        studentId: students.some((student) => student.id === model.studentId)
          ? model.studentId
          : (students[0]?.id ?? ''),
      }));
    } catch (error: unknown) {
      this.studentLoadError.set(
        getHttpErrorMessage(error, 'Unable to load your classroom students.'),
      );
    } finally {
      this.isLoadingStudents.set(false);
    }
  }

  protected addGradeRow(): void {
    this.successMessage.set(null);
    this._formModel.update((model) => ({
      ...model,
      gradeEntries: [...model.gradeEntries, { subject: '', grade: '' }],
    }));
  }

  protected removeGradeRow(index: number): void {
    this.successMessage.set(null);
    this._formModel.update((model) => {
      if (model.gradeEntries.length <= 1) {
        return model;
      }

      return {
        ...model,
        gradeEntries: model.gradeEntries.filter((_, entryIndex) => entryIndex !== index),
      };
    });
  }

  protected studentName(student: UserResponse): string {
    const name = [student.firstName, student.lastName]
      .filter((part): part is string => Boolean(part?.trim()))
      .join(' ');

    return name || 'Student';
  }

  protected clearSuccessMessage(): void {
    this.successMessage.set(null);
  }
}
