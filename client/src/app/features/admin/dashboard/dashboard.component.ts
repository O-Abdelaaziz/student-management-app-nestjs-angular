import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClassroomResponse } from '../../../shared/payload/responses/classroom-response';
import { UserResponse } from '../../../shared/payload/responses/user-response';
import { ClassroomService } from '../../../shared/services/classroom.service';
import { UserService } from '../../../shared/services/user.service';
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
  private readonly _userService = inject(UserService);

  protected readonly users = signal<readonly UserResponse[] | null>(null);
  protected readonly classrooms = signal<readonly ClassroomResponse[] | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly usersError = signal<string | null>(null);
  protected readonly classroomsError = signal<string | null>(null);

  protected readonly totalUsers = computed(() => this.users()?.length ?? null);
  protected readonly teacherCount = computed(
    () => this.users()?.filter((user) => user.role === 'TEACHER').length ?? null,
  );
  protected readonly studentCount = computed(
    () => this.users()?.filter((user) => user.role === 'STUDENT').length ?? null,
  );
  protected readonly classroomCount = computed(() => this.classrooms()?.length ?? null);

  ngOnInit(): void {
    void this.refreshOverview();
  }

  protected async refreshOverview(): Promise<void> {
    this.isLoading.set(true);
    this.usersError.set(null);
    this.classroomsError.set(null);

    const [usersResult, classroomsResult] = await Promise.allSettled([
      this._userService.getAllUsersByRole(),
      this._classroomService.getAllClassrooms(),
    ]);

    if (usersResult.status === 'fulfilled') {
      this.users.set(usersResult.value);
    } else {
      this.usersError.set(getHttpErrorMessage(usersResult.reason, 'Unable to load user totals.'));
    }

    if (classroomsResult.status === 'fulfilled') {
      this.classrooms.set(classroomsResult.value);
    } else {
      this.classroomsError.set(
        getHttpErrorMessage(classroomsResult.reason, 'Unable to load classroom totals.'),
      );
    }

    this.isLoading.set(false);
  }
}
