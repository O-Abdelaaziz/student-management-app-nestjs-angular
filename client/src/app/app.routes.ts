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
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found.component').then((module) => module.NotFoundComponent),
  },
];
