import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserResponse } from '../../../shared/payload/responses/user-response';
import { ClassroomService } from '../../../shared/services/classroom.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  styleUrl: './dashboard.component.css',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private readonly _classroomService = inject(ClassroomService);

  protected readonly students = signal<readonly UserResponse[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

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

  protected displayName(student: UserResponse): string {
    const name = [student.firstName, student.lastName]
      .filter((part): part is string => Boolean(part?.trim()))
      .join(' ');

    return name || 'Student';
  }

  protected initials(student: UserResponse): string {
    const initials = `${student.firstName?.trim().charAt(0) ?? ''}${
      student.lastName?.trim().charAt(0) ?? ''
    }`.toUpperCase();

    return initials || 'S';
  }
}
