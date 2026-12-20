import { Component, OnInit, inject, signal } from '@angular/core';
import { ClassroomService } from '../../../shared/services/classroom.service';
import { UserResponse } from '../../../shared/payload/responses/user-response';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-classmate',
  standalone: true,
  styleUrl: './classmate.component.css',
  templateUrl: './classmate.component.html',
})
export class ClassmateComponent implements OnInit {
  private readonly _classroomService = inject(ClassroomService);

  protected readonly classmates = signal<readonly UserResponse[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    void this.loadClassmates();
  }

  protected async loadClassmates(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    try {
      this.classmates.set(await this._classroomService.getMyClassmates());
    } catch (error: unknown) {
      this.errorMessage.set(getHttpErrorMessage(error, 'Unable to load your classmates.'));
    } finally {
      this.isLoading.set(false);
    }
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
}
