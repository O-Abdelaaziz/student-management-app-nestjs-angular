import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  maxLength,
  minLength,
  required,
} from '@angular/forms/signals';
import { ChangePasswordRequest } from '../../shared/payload/requests/change-password-request';
import { UserProfileUpdateRequest } from '../../shared/payload/requests/user-profile-update-request';
import { UserRole } from '../../shared/payload/responses/login-response';
import { UserResponse } from '../../shared/payload/responses/user-response';
import { UserService } from '../../shared/services/user.service';
import { getHttpErrorMessage } from '../../shared/utils/http-error-message';

type ProfileTab = 'profile' | 'security';

interface ProfileFormModel {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  bio: string;
}

interface PasswordFormModel extends ChangePasswordRequest {
  confirmPassword: string;
}

const EMPTY_PROFILE: ProfileFormModel = {
  firstName: '',
  lastName: '',
  phoneNumber: '',
  bio: '',
};

const EMPTY_PASSWORD: PasswordFormModel = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormField, FormRoot, RouterLink],
  styleUrl: './profile.component.css',
  templateUrl: './profile.component.html',
})
export class ProfileComponent implements OnInit {
  private readonly _userService = inject(UserService);
  private readonly _profileModel = signal<ProfileFormModel>({ ...EMPTY_PROFILE });
  private readonly _passwordModel = signal<PasswordFormModel>({ ...EMPTY_PASSWORD });

  protected readonly activeTab = signal<ProfileTab>('profile');
  protected readonly profile = signal<UserResponse | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly isSubmitting = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly profileForm = form(
    this._profileModel,
    (path) => {
      maxLength(path.firstName, 50, {
        message: 'First names must be 50 characters or fewer.',
      });
      maxLength(path.lastName, 50, {
        message: 'Last names must be 50 characters or fewer.',
      });
      maxLength(path.phoneNumber, 20, {
        message: 'Phone numbers must be 20 characters or fewer.',
      });
      disabled(path.firstName, { when: () => this.isSubmitting() });
      disabled(path.lastName, { when: () => this.isSubmitting() });
      disabled(path.phoneNumber, { when: () => this.isSubmitting() });
      disabled(path.bio, { when: () => this.isSubmitting() });
    },
    {
      submission: {
        action: async (field) => {
          const values = field().value();
          const request: UserProfileUpdateRequest = {
            firstName: values.firstName.trim() || null,
            lastName: values.lastName.trim() || null,
            phoneNumber: values.phoneNumber.trim() || null,
            bio: values.bio.trim() || null,
          };

          this.isSubmitting.set(true);
          try {
            const updatedProfile = await this._userService.updateMyProfile(request);
            this.profile.set(updatedProfile);
            this._profileModel.set({
              firstName: updatedProfile.firstName ?? '',
              lastName: updatedProfile.lastName ?? '',
              phoneNumber: updatedProfile.phoneNumber ?? '',
              bio: updatedProfile.bio ?? '',
            });
            this.successMessage.set('Your profile was updated.');
            return;
          } catch (error: unknown) {
            return {
              kind: 'serverError',
              message: getHttpErrorMessage(error, 'Unable to update your profile.'),
            };
          } finally {
            this.isSubmitting.set(false);
          }
        },
      },
    },
  );

  protected readonly passwordForm = form(
    this._passwordModel,
    (path) => {
      required(path.currentPassword, { message: 'Enter your current password.' });
      required(path.newPassword, { message: 'Enter a new password.' });
      minLength(path.newPassword, 12, {
        message: 'Your new password must be at least 12 characters.',
      });
      required(path.confirmPassword, { message: 'Confirm your new password.' });
      disabled(path.currentPassword, { when: () => this.isSubmitting() });
      disabled(path.newPassword, { when: () => this.isSubmitting() });
      disabled(path.confirmPassword, { when: () => this.isSubmitting() });
    },
    {
      submission: {
        action: async (field) => {
          const { currentPassword, newPassword, confirmPassword } = field().value();
          if (newPassword !== confirmPassword) {
            return {
              kind: 'serverError',
              message: 'The new password and confirmation do not match.',
            };
          }
          if (newPassword === currentPassword) {
            return {
              kind: 'serverError',
              message: 'New password must be different from your current password.',
            };
          }

          const request: ChangePasswordRequest = { currentPassword, newPassword };
          this.isSubmitting.set(true);
          try {
            await this._userService.changeMyPassword(request);
            this._passwordModel.set({ ...EMPTY_PASSWORD });
            this.successMessage.set('Your password was changed.');
            return;
          } catch (error: unknown) {
            return {
              kind: 'serverError',
              message: getHttpErrorMessage(error, 'Unable to change your password.'),
            };
          } finally {
            this.isSubmitting.set(false);
          }
        },
      },
    },
  );

  ngOnInit(): void {
    void this.loadProfile();
  }

  protected async loadProfile(): Promise<void> {
    this.isLoading.set(true);
    this.loadError.set(null);

    try {
      const user = await this._userService.getMyProfile();
      this.profile.set(user);
      this._profileModel.set({
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
        phoneNumber: user.phoneNumber ?? '',
        bio: user.bio ?? '',
      });
    } catch (error: unknown) {
      this.loadError.set(getHttpErrorMessage(error, 'Unable to load your profile.'));
    } finally {
      this.isLoading.set(false);
    }
  }

  protected setActiveTab(tab: ProfileTab): void {
    this.activeTab.set(tab);
    this.successMessage.set(null);
  }

  protected clearSuccessMessage(): void {
    this.successMessage.set(null);
  }

  protected roleLabel(role: UserRole): string {
    return role.charAt(0) + role.slice(1).toLowerCase();
  }

  protected displayName(user: UserResponse): string {
    return [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email;
  }

  protected avatarInitial(user: UserResponse): string {
    return (
      user.firstName?.charAt(0) ||
      user.lastName?.charAt(0) ||
      user.email.charAt(0)
    ).toUpperCase();
  }

  protected dashboardRoute(role: UserRole): string {
    switch (role) {
      case 'ADMIN':
        return '/admin/dashboard';
      case 'TEACHER':
        return '/teacher/dashboard';
      case 'STUDENT':
        return '/student/dashboard';
    }
  }
}
