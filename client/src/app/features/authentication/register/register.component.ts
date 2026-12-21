import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  required,
} from '@angular/forms/signals';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

interface RegisterFormModel {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

@Component({
  standalone: true,
  imports: [FormField, FormRoot, RouterLink],
  selector: 'app-register',
  styleUrl: './register.component.css',
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private readonly _authenticationService = inject(AuthenticationService);
  private readonly _router = inject(Router);

  private readonly _registrationModel = signal<RegisterFormModel>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });

  protected readonly registrationForm = form(
    this._registrationModel,
    (path) => {
      required(path.email, { message: 'Enter your email address.' });
      email(path.email, { message: 'Enter a valid email address.' });
      required(path.password, { message: 'Enter a password.' });
      minLength(path.password, 8, {
        message: 'Password must be at least 8 characters.',
      });
    },
    {
      submission: {
        action: async (field) => {
          const values = field().value();

          try {
            await this._authenticationService.register({
              firstName: values.firstName.trim() || undefined,
              lastName: values.lastName.trim() || undefined,
              email: values.email.trim(),
              password: values.password,
            });
          } catch (error: unknown) {
            const message = getHttpErrorMessage(
              error,
              'Registration failed. Please try again.',
            );
            return { kind: 'serverError', message };
          }

          const navigated = await this._router.navigate(['/login']);
          if (!navigated) {
            return {
              kind: 'navigation',
              message:
                'Your account was created. Use the sign-in link to continue.',
            };
          }
          return;
        },
      },
    },
  );
}
