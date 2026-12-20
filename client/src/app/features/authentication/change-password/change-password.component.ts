import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { disabled, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { UserService } from '../../../shared/services/user.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

interface ChangePasswordFormModel {
  currentPassword: string;
  newPassword: string;
}

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [FormField, FormRoot, RouterLink],
  styleUrl: './change-password.component.css',
  templateUrl: './change-password.component.html',
})
export class ChangePasswordComponent {
  private readonly _authenticationService = inject(AuthenticationService);
  private readonly _userService = inject(UserService);
  private readonly _router = inject(Router);
  private readonly _formModel = signal<ChangePasswordFormModel>({
    currentPassword: '',
    newPassword: '',
  });

  protected readonly isSubmitting = signal(false);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly changePasswordForm = form(
    this._formModel,
    (path) => {
      required(path.currentPassword, { message: 'Enter your current password.' });
      required(path.newPassword, { message: 'Enter a new password.' });
      minLength(path.newPassword, 12, {
        message: 'Your new password must be at least 12 characters.',
      });
      disabled(path.currentPassword, { when: () => this.isSubmitting() });
      disabled(path.newPassword, { when: () => this.isSubmitting() });
    },
    {
      submission: {
        action: async (field) => {
          this.isSubmitting.set(true);
          try {
            try {
              await this._userService.changeMyPassword(field().value());
            } catch (error: unknown) {
              return {
                kind: 'serverError',
                message: getHttpErrorMessage(error, 'Unable to change your password.'),
              };
            }

            this._authenticationService.clearPasswordChangeRequired();
            this._formModel.set({ currentPassword: '', newPassword: '' });

            try {
              const navigated = await this._router.navigateByUrl(this.dashboardRoute());
              if (!navigated) {
                this.successMessage.set(
                  'Your password was changed, but the dashboard did not open automatically. Use the link below to continue.',
                );
              }
            } catch {
              this.successMessage.set(
                'Your password was changed, but the dashboard did not open automatically. Use the link below to continue.',
              );
            }
            return;
          } finally {
            this.isSubmitting.set(false);
          }
        },
      },
    },
  );

  protected dashboardRoute(): string {
    switch (this._authenticationService.getUserRole()) {
      case 'ADMIN':
        return '/admin/dashboard';
      case 'TEACHER':
        return '/teacher/dashboard';
      case 'STUDENT':
        return '/student/dashboard';
      default:
        return '/';
    }
  }

  protected clearSuccessMessage(): void {
    this.successMessage.set(null);
  }
}
