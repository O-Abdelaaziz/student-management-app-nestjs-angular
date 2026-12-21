import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

interface LoginFormModel {
  email: string;
  password: string;
}

@Component({
  standalone: true,
  imports: [FormField, FormRoot, RouterLink],
  selector: 'app-login',
  styleUrl: './login.component.css',
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly _authenticationService = inject(AuthenticationService);
  private readonly _activatedRoute = inject(ActivatedRoute);
  private readonly _router = inject(Router);

  private readonly _loginModel = signal<LoginFormModel>({
    email: '',
    password: '',
  });

  protected readonly loginForm = form(
    this._loginModel,
    (path) => {
      required(path.email, { message: 'Enter your email address.' });
      email(path.email, { message: 'Enter a valid email address.' });
      required(path.password, { message: 'Enter your password.' });
    },
    {
      submission: {
        action: async (field) => {
          const credentials = field().value();

          try {
            await this._authenticationService.login({
              email: credentials.email.trim(),
              password: credentials.password,
            });
          } catch (error: unknown) {
            return {
              kind: 'serverError',
              message: getHttpErrorMessage(
                error,
                'Unable to sign in. Check your details and try again.',
              ),
            };
          }

          const destination = this._authenticationService.isPasswordChangeRequired()
            ? '/account/change-password'
            : this.getReturnUrl();
          const navigated = await this._router.navigateByUrl(destination);
          if (!navigated) {
            return {
              kind: 'navigation',
              message: 'You are signed in, but the requested page could not be opened.',
            };
          }
          return;
        },
      },
    },
  );

  private getReturnUrl(): string {
    const returnUrl = this._activatedRoute.snapshot.queryParamMap.get('returnUrl');

    return returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/';
  }
}
