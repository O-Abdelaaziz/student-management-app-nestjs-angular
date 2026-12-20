import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { disabled, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { AssignStudentToClassroomRequest } from '../../../shared/payload/requests/assign-student-to-classroom-request';
import { AssignTeacherToClassroomRequest } from '../../../shared/payload/requests/assign-teacher-to-classroom-request';
import { ClassroomResponse } from '../../../shared/payload/responses/classroom-response';
import { UserResponse } from '../../../shared/payload/responses/user-response';
import { ClassroomService } from '../../../shared/services/classroom.service';
import { UserService } from '../../../shared/services/user.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

type AssignmentTab = 'teacher' | 'student';

interface TeacherAssignmentModel {
  classroomId: string;
  teacherId: string;
}

interface StudentAssignmentModel {
  classroomId: string;
  userId: string;
}

@Component({
  selector: 'app-management',
  standalone: true,
  imports: [FormField, FormRoot],
  styleUrl: './management.component.css',
  templateUrl: './management.component.html',
})
export class ManagementComponent implements OnInit {
  private readonly _classroomService = inject(ClassroomService);
  private readonly _userService = inject(UserService);

  private readonly _teacherAssignmentModel = signal<TeacherAssignmentModel>({
    classroomId: '',
    teacherId: '',
  });
  private readonly _studentAssignmentModel = signal<StudentAssignmentModel>({
    classroomId: '',
    userId: '',
  });

  protected readonly activeTab = signal<AssignmentTab>('teacher');
  protected readonly classrooms = signal<readonly ClassroomResponse[]>([]);
  protected readonly teachers = signal<readonly UserResponse[]>([]);
  protected readonly students = signal<readonly UserResponse[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly loadErrors = signal<readonly string[]>([]);
  protected readonly teacherSubmitting = signal(false);
  protected readonly studentSubmitting = signal(false);
  protected readonly teacherSuccessMessage = signal<string | null>(null);
  protected readonly studentSuccessMessage = signal<string | null>(null);

  protected readonly teacherAssignmentForm = form(
    this._teacherAssignmentModel,
    (path) => {
      required(path.classroomId, { message: 'Select a classroom.' });
      required(path.teacherId, { message: 'Select a teacher.' });
      disabled(path.classroomId, { when: () => this.teacherSubmitting() });
      disabled(path.teacherId, { when: () => this.teacherSubmitting() });
    },
    {
      submission: {
        action: async (field) => {
          const request: AssignTeacherToClassroomRequest = field().value();
          this.teacherSubmitting.set(true);
          try {
            const updatedClassroom = await this._classroomService.assignTeacherToClassroom(request);
            this.classrooms.update((classrooms) =>
              classrooms.map((classroom) =>
                classroom.id === updatedClassroom.id ? updatedClassroom : classroom,
              ),
            );
            this.teacherSuccessMessage.set(
              'Teacher assigned. Any previous classroom assignment for this teacher was removed.',
            );
            return;
          } catch (error: unknown) {
            return {
              kind: 'serverError',
              message: getHttpErrorMessage(error, 'Unable to assign this teacher.'),
            };
          } finally {
            this.teacherSubmitting.set(false);
          }
        },
      },
    },
  );

  protected readonly studentAssignmentForm = form(
    this._studentAssignmentModel,
    (path) => {
      required(path.classroomId, { message: 'Select a classroom.' });
      required(path.userId, { message: 'Select a student.' });
      disabled(path.classroomId, { when: () => this.studentSubmitting() });
      disabled(path.userId, { when: () => this.studentSubmitting() });
    },
    {
      submission: {
        action: async (field) => {
          const request: AssignStudentToClassroomRequest = field().value();
          this.studentSubmitting.set(true);
          try {
            const updatedStudent = await this._classroomService.assignStudentToClassroom(request);
            this.students.update((students) =>
              students.map((student) =>
                student.id === updatedStudent.id ? updatedStudent : student,
              ),
            );
            this.studentSuccessMessage.set('Student assigned to the selected classroom.');
            return;
          } catch (error: unknown) {
            return {
              kind: 'serverError',
              message: getHttpErrorMessage(error, 'Unable to assign this student.'),
            };
          } finally {
            this.studentSubmitting.set(false);
          }
        },
      },
    },
  );

  protected readonly isSubmitting = computed(
    () => this.teacherAssignmentForm().submitting() || this.studentAssignmentForm().submitting(),
  );

  ngOnInit(): void {
    void this.loadAdminData();
  }

  protected async loadAdminData(): Promise<void> {
    this.isLoading.set(true);
    this.loadErrors.set([]);

    const [classroomsResult, teachersResult, studentsResult] = await Promise.allSettled([
      this._classroomService.getAllClassrooms(),
      this._userService.getAllUsersByRole('TEACHER'),
      this._userService.getAllUsersByRole('STUDENT'),
    ]);

    const errors: string[] = [];

    if (classroomsResult.status === 'fulfilled') {
      this.classrooms.set(classroomsResult.value);
    } else {
      errors.push(getHttpErrorMessage(classroomsResult.reason, 'Unable to load classrooms.'));
    }

    if (teachersResult.status === 'fulfilled') {
      this.teachers.set(teachersResult.value);
    } else {
      errors.push(getHttpErrorMessage(teachersResult.reason, 'Unable to load teachers.'));
    }

    if (studentsResult.status === 'fulfilled') {
      this.students.set(studentsResult.value);
    } else {
      errors.push(getHttpErrorMessage(studentsResult.reason, 'Unable to load students.'));
    }

    this._teacherAssignmentModel.update((model) => ({
      ...model,
      classroomId: this.selectCurrentOrFirst(model.classroomId, this.classrooms()),
      teacherId: this.selectCurrentOrFirst(model.teacherId, this.teachers()),
    }));
    this._studentAssignmentModel.update((model) => ({
      ...model,
      classroomId: this.selectCurrentOrFirst(model.classroomId, this.classrooms()),
      userId: this.selectCurrentOrFirst(model.userId, this.students()),
    }));

    this.loadErrors.set(errors);
    this.isLoading.set(false);
  }

  protected selectTab(tab: AssignmentTab): void {
    this.activeTab.set(tab);
  }

  protected clearTeacherSuccessMessage(): void {
    this.teacherSuccessMessage.set(null);
  }

  protected clearStudentSuccessMessage(): void {
    this.studentSuccessMessage.set(null);
  }

  protected displayName(user: UserResponse): string {
    const name = [user.firstName, user.lastName]
      .filter((part): part is string => Boolean(part?.trim()))
      .join(' ');

    return name || user.email;
  }

  private selectCurrentOrFirst<T extends { id: string }>(
    currentId: string,
    options: readonly T[],
  ): string {
    if (options.some((option) => option.id === currentId)) {
      return currentId;
    }

    return options[0]?.id ?? '';
  }
}
