import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { disabled, form, FormField, FormRoot, maxLength, required } from '@angular/forms/signals';
import { ClassroomCreateRequest } from '../../../shared/payload/requests/classroom-create-request';
import { ClassroomUpdateRequest } from '../../../shared/payload/requests/classroom-update-request';
import { ClassroomResponse } from '../../../shared/payload/responses/classroom-response';
import { ClassroomService } from '../../../shared/services/classroom.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

interface ClassroomFormModel {
  name: string;
}

@Component({
  selector: 'app-classroom',
  standalone: true,
  imports: [FormField, FormRoot, RouterLink],
  styleUrl: './classroom.component.css',
  templateUrl: './classroom.component.html',
})
export class ClassroomComponent implements OnInit {
  private readonly _classroomService = inject(ClassroomService);
  private readonly _formModel = signal<ClassroomFormModel>({ name: '' });

  protected readonly classrooms = signal<readonly ClassroomResponse[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly isSubmitting = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly editingClassroomId = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly isEditing = computed(() => this.editingClassroomId() !== null);

  protected readonly classroomForm = form(
    this._formModel,
    (path) => {
      required(path.name, { message: 'Enter a classroom name.' });
      maxLength(path.name, 100, {
        message: 'Classroom names must be 100 characters or fewer.',
      });
      disabled(path.name, { when: () => this.isSubmitting() });
    },
    {
      submission: {
        action: async (field) => {
          const name = field().value().name.trim();
          if (!name) {
            return {
              kind: 'serverError',
              message: 'Classroom names cannot contain only spaces.',
            };
          }

          this.isSubmitting.set(true);
          try {
            const editingId = this.editingClassroomId();
            const classroom =
              editingId !== null
                ? await this._classroomService.updateClassroom({
                    id: editingId,
                    name,
                  } satisfies ClassroomUpdateRequest)
                : await this._classroomService.createClassroom({
                    name,
                  } satisfies ClassroomCreateRequest);

            this.classrooms.update((current) =>
              editingId !== null
                ? current.map((item) => (item.id === classroom.id ? classroom : item))
                : [...current, classroom],
            );
            this.successMessage.set(
              editingId !== null
                ? 'Classroom updated successfully.'
                : 'Classroom created successfully.',
            );
            this.editingClassroomId.set(null);
            this._formModel.set({ name: '' });
            return;
          } catch (error: unknown) {
            return {
              kind: 'serverError',
              message: getHttpErrorMessage(error, 'Unable to save this classroom.'),
            };
          } finally {
            this.isSubmitting.set(false);
          }
        },
      },
    },
  );

  protected readonly classroomCount = computed(() => this.classrooms().length);

  ngOnInit(): void {
    void this.loadClassrooms();
  }

  protected async loadClassrooms(): Promise<void> {
    this.isLoading.set(true);
    this.loadError.set(null);

    try {
      this.classrooms.set(await this._classroomService.getAllClassrooms());
    } catch (error: unknown) {
      this.loadError.set(getHttpErrorMessage(error, 'Unable to load classrooms.'));
    } finally {
      this.isLoading.set(false);
    }
  }

  protected editClassroom(classroom: ClassroomResponse): void {
    this.editingClassroomId.set(classroom.id);
    this._formModel.set({ name: classroom.name });
    this.successMessage.set(null);
  }

  protected resetForm(): void {
    this.editingClassroomId.set(null);
    this._formModel.set({ name: '' });
    this.classroomForm().reset();
    this.successMessage.set(null);
  }

  protected clearSuccessMessage(): void {
    this.successMessage.set(null);
  }
}
