import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserResponse } from '../../../shared/payload/responses/user-response';
import { ClassroomService } from '../../../shared/services/classroom.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-my-students',
  standalone: true,
  imports: [RouterLink],
  styleUrl: './my-students.component.css',
  templateUrl: './my-students.component.html',
})
export class MyStudentsComponent implements OnInit {
  private readonly _classroomService = inject(ClassroomService);

  protected readonly students = signal<readonly UserResponse[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly filteredStudents = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    if (!query) {
      return this.students();
    }

    return this.students().filter((student) => {
      const searchableText = [
        student.firstName,
        student.lastName,
        student.email,
        student.phoneNumber,
      ]
        .filter((value): value is string => Boolean(value?.trim()))
        .join(' ')
        .toLowerCase();

      return searchableText.includes(query);
    });
  });

  ngOnInit(): void {
    void this.loadStudents();
  }

  protected async loadStudents(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    try {
      this.students.set(await this._classroomService.getMyStudents());
    } catch (error: unknown) {
      this.errorMessage.set(getHttpErrorMessage(error, 'Unable to load your student roster.'));
    } finally {
      this.isLoading.set(false);
    }
  }

  protected updateSearchTerm(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.searchTerm.set(event.target.value);
    }
  }

  protected displayName(student: UserResponse): string {
    const name = [student.firstName, student.lastName]
      .filter((part): part is string => Boolean(part?.trim()))
      .join(' ');

    return name || 'Student';
  }

  protected initials(student: UserResponse): string {
    const initials = [student.firstName, student.lastName]
      .filter((part): part is string => Boolean(part?.trim()))
      .slice(0, 2)
      .map((part) => part.trim().charAt(0))
      .join('')
      .toUpperCase();

    return initials || 'S';
  }
}
