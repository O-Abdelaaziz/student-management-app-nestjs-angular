import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../../shared/services/authentication.service';
import { UserRole } from '../../shared/payload/responses/login-response';

function isUserRole(value: unknown): value is UserRole {
  return value === 'ADMIN' || value === 'TEACHER' || value === 'STUDENT';
}

function getAllowedRoles(value: unknown): readonly UserRole[] | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!Array.isArray(value) || !value.every(isUserRole)) {
    throw new Error('Route data "allowedRoles" must contain valid user roles.');
  }

  return value;
}

export const authenticationGuard: CanActivateFn = (route, state) => {
  const authenticationService = inject(AuthenticationService);
  const router = inject(Router);
  const allowedRoles = getAllowedRoles(route.data['allowedRoles']);

  if (!authenticationService.isAuthenticated()) {
    return router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url },
    });
  }

  const isPasswordChangeRoute = route.data['allowForcedPasswordChange'] === true;
  if (authenticationService.isPasswordChangeRequired() && !isPasswordChangeRoute) {
    return router.createUrlTree(['/account/change-password']);
  }

  const userRole = authenticationService.getUserRole();
  if (allowedRoles?.length && (!userRole || !allowedRoles.includes(userRole))) {
    return router.createUrlTree(['/login']);
  }

  return true;
};
