import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  maxLength,
  minLength,
  required,
} from '@angular/forms/signals';
import { CreateUserRequest } from '../../../shared/payload/requests/create-user-request';
import { UserRole } from '../../../shared/payload/responses/login-response';
import { UserService } from '../../../shared/services/user.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

interface CreateUserFormModel {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
}

const EMPTY_FORM: CreateUserFormModel = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'STUDENT',
};

@Component({
  imports: [FormField, FormRoot, RouterLink],
  selector: 'app-custom-register',
  standalone: true,
  styleUrl: './custom-register.component.css',
  templateUrl: './custom-register.component.html',
})
export class CustomRegisterComponent {
  private readonly _userService = inject(UserService);
  private readonly _formModel = signal<CreateUserFormModel>({ ...EMPTY_FORM });

  protected readonly successMessage = signal<string | null>(null);
  protected readonly isSubmitting = signal(false);

  protected readonly registrationForm = form(
    this._formModel,
    (path) => {
      maxLength(path.firstName, 50, { message: 'First names must be 50 characters or fewer.' });
      maxLength(path.lastName, 50, { message: 'Last names must be 50 characters or fewer.' });
      required(path.email, { message: 'Enter an email address.' });
      email(path.email, { message: 'Enter a valid email address.' });
      required(path.password, { message: 'Enter a password.' });
      minLength(path.password, 8, {
        message: 'Password must be at least 8 characters.',
      });
      required(path.role, { message: 'Select an account role.' });
      disabled(path.firstName, { when: () => this.isSubmitting() });
      disabled(path.lastName, { when: () => this.isSubmitting() });
      disabled(path.email, { when: () => this.isSubmitting() });
      disabled(path.password, { when: () => this.isSubmitting() });
      disabled(path.role, { when: () => this.isSubmitting() });
    },
    {
      submission: {
        action: async (field) => {
          const values = field().value();
          const request: CreateUserRequest = {
            firstName: values.firstName.trim() || undefined,
            lastName: values.lastName.trim() || undefined,
            email: values.email.trim(),
            password: values.password,
            role: values.role,
          };

          this.isSubmitting.set(true);
          try {
            const user = await this._userService.createUser(request);
            this.successMessage.set(
              `${user.role.toLowerCase()} account created for ${user.email}.`,
            );
            this._formModel.set({ ...EMPTY_FORM, role: values.role });
            return;
          } catch (error: unknown) {
            return {
              kind: 'serverError',
              message: getHttpErrorMessage(error, 'Unable to create this account.'),
            };
          } finally {
            this.isSubmitting.set(false);
          }
        },
      },
    },
  );

  protected clearSuccessMessage(): void {
    this.successMessage.set(null);
  }
}
