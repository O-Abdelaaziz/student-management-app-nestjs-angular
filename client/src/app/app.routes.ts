import { Routes } from '@angular/router';
import { authenticationGuard } from './core/guards/authentication.guard';

export const routes: Routes = [
  {
    path: 'home',
    redirectTo: '',
    pathMatch: 'full',
  },
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/home/home.component').then((module) => module.HomeComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/authentication/register/register.component').then(
        (module) => module.RegisterComponent,
      ),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/authentication/login/login.component').then(
        (module) => module.LoginComponent,
      ),
  },
  {
    path: 'account/change-password',
    canActivate: [authenticationGuard],
    data: { allowForcedPasswordChange: true },
    loadComponent: () =>
      import('./features/authentication/change-password/change-password.component').then(
        (module) => module.ChangePasswordComponent,
      ),
  },
  {
    path: 'profile',
    canActivate: [authenticationGuard],
    loadComponent: () =>
      import('./features/profile/profile.component').then((module) => module.ProfileComponent),
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./features/about/about.component').then((module) => module.AboutComponent),
  },
  {
    path: 'timetable',
    loadComponent: () =>
      import('./features/timetable/timetable.component').then(
        (module) => module.TimetableComponent,
      ),
  },
  {
    path: 'student/dashboard',
    canActivate: [authenticationGuard],
    data: { allowedRoles: ['STUDENT'] },
    loadComponent: () =>
      import('./features/student/dashboard/dashboard.component').then(
        (module) => module.DashboardComponent,
      ),
  },
  {
    path: 'student/classmates',
    canActivate: [authenticationGuard],
    data: { allowedRoles: ['STUDENT'] },
    loadComponent: () =>
      import('./features/student/classmate/classmate.component').then(
        (module) => module.ClassmateComponent,
      ),
  },
  {
    path: 'student/report',
    canActivate: [authenticationGuard],
    data: { allowedRoles: ['STUDENT'] },
    loadComponent: () =>
      import('./features/student/report/report.component').then((module) => module.ReportComponent),
  },
  {
    path: 'teacher/dashboard',
    canActivate: [authenticationGuard],
    data: { allowedRoles: ['TEACHER'] },
    loadComponent: () =>
      import('./features/teacher/dashboard/dashboard.component').then(
        (module) => module.DashboardComponent,
      ),
  },
  {
    path: 'teacher/create-report',
    canActivate: [authenticationGuard],
    data: { allowedRoles: ['TEACHER'] },
    loadComponent: () =>
      import('./features/teacher/create-report/create-report.component').then(
        (module) => module.CreateReportComponent,
      ),
  },
  {
    path: 'teacher/my-students',
    canActivate: [authenticationGuard],
    data: { allowedRoles: ['TEACHER'] },
    loadComponent: () =>
      import('./features/teacher/my-students/my-students.component').then(
        (module) => module.MyStudentsComponent,
      ),
  },
  {
    path: 'admin/dashboard',
    canActivate: [authenticationGuard],
    data: { allowedRoles: ['ADMIN'] },
    loadComponent: () =>
      import('./features/admin/dashboard/dashboard.component').then(
        (module) => module.DashboardComponent,
      ),
  },
  {
    path: 'admin/management',
    canActivate: [authenticationGuard],
    data: { allowedRoles: ['ADMIN'] },
    loadComponent: () =>
      import('./features/admin/management/management.component').then(
        (module) => module.ManagementComponent,
      ),
  },
  {
    path: 'admin/classroom',
    canActivate: [authenticationGuard],
    data: { allowedRoles: ['ADMIN'] },
    loadComponent: () =>
      import('./features/admin/classroom/classroom.component').then(
        (module) => module.ClassroomComponent,
      ),
  },
  {
    path: 'admin/custom-register',
    canActivate: [authenticationGuard],
    data: { allowedRoles: ['ADMIN'] },
    loadComponent: () =>
      import('./features/admin/custom-register/custom-register.component').then(
        (module) => module.CustomRegisterComponent,
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found.component').then((module) => module.NotFoundComponent),
  },
];
