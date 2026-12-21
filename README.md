# Academia School Management System

[![NestJS 12](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Angular 22](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)](https://angular.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma 7](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

A school management application with a NestJS API and an Angular web client. It
provides separate admin, teacher, and student experiences for managing accounts,
classrooms, assignments, and academic results.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Docker Compose](#docker-compose)
- [Getting Started](#getting-started)
  - [Configure the API](#1-configure-the-api)
  - [Install and set up the database](#2-install-and-set-up-the-database)
  - [Start the applications](#3-start-the-applications)
- [Application Usage](#application-usage)
- [API Routes](#api-routes)
- [API Examples](#api-examples)
- [Troubleshooting](#troubleshooting)
- [Testing and Quality Checks](#testing-and-quality-checks)
- [Screenshots](#screenshots)
- [Roadmap](#roadmap)
- [Resources](#resources)
- [Contributing and Support](#contributing-and-support)
- [License](#license)
- [Author](#author)

## Overview

The repository contains two applications:

- `api/` is a NestJS REST API backed by PostgreSQL and Prisma.
- `client/` is an Angular single-page application that uses the API.

The API is served under `/api/v1`. The development client is configured to call
the API at `http://localhost:3000`.

↑ [Back to top](#table-of-contents)

## Features

- Public home, about, timetable, registration, and sign-in pages.
- Role-aware dashboards and access control for administrators, teachers, and
  students.
- Admin tools to create accounts and classrooms, assign teachers, and enroll
  students.
- Teacher classroom rosters and academic result/report-card entry.
- Student classroom and report-card views, including browser printing.
- Profile editing and password changes.
- Initial administrator seeding with a required password change at first sign-in.

↑ [Back to top](#table-of-contents)

## Technology Stack

| Area               | Technologies                                                              |
| ------------------ | ------------------------------------------------------------------------- |
| Backend            | NestJS 12, TypeScript 6, Node.js, Passport/JWT, bcrypt                    |
| API documentation  | `@nestjs/swagger`, Swagger UI                                             |
| Database           | PostgreSQL, Prisma ORM 7.10, Prisma PostgreSQL driver adapter             |
| Backend validation | `class-validator`, `class-transformer`                                    |
| Frontend           | Angular 22, TypeScript 6, Angular Router, Signal Forms, RxJS              |
| Testing            | Jest and Supertest for the API; Angular CLI unit-test builder with Vitest |

Dependency versions are declared in `api/package.json` and
`client/package.json`; install the lockfile versions with `npm ci`.

↑ [Back to top](#table-of-contents)

## Repository Structure

```text
.
├── api/
│   ├── docs/                         # Database setup documentation
│   ├── Dockerfile                    # API and migration container targets
│   ├── .dockerignore
│   ├── prisma/
│   │   ├── migrations/               # PostgreSQL migrations
│   │   ├── schema.prisma             # User, classroom, and result models
│   │   └── seed.ts                   # Idempotent initial-admin seed
│   ├── src/
│   │   ├── common/                   # Guards, decorators, filters, interceptors
│   │   ├── db/                       # Prisma module and service
│   │   └── modules/                  # Authentication, users, classrooms, academics
│   ├── test/                         # API end-to-end tests
│   ├── .env.example                  # Environment variable template
│   ├── prisma7.config.ts             # Prisma CLI configuration
│   └── package.json
├── client/
│   ├── Dockerfile                    # Angular production image
│   ├── nginx.conf                    # SPA fallback and API reverse proxy
│   ├── .dockerignore
│   ├── public/                       # Static assets
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/                 # API constants, guards, interceptors
│   │   │   ├── features/             # Admin, teacher, student, and public pages
│   │   │   └── shared/               # Payloads, services, and utilities
│   │   └── environments/             # Development and production API settings
│   ├── angular.json
│   └── package.json
├── compose.yaml                      # PostgreSQL, migration, API, and client services
├── .env.docker.example               # Safe local Compose environment template
└── screenshots/                      # Application screenshots
```

Generated Prisma Client output is created under `api/src/generated/prisma/`;
it is generated locally and should not be committed.

↑ [Back to top](#table-of-contents)

## Prerequisites

- Node.js **22.22.3 or newer in the 22.x line**, **24.15.0 or newer in the
  24.x line**, or **26.0.0 or newer**, plus npm, for running the applications
  directly on the host. The client manifest specifies `npm@12.2.0`.
- A reachable PostgreSQL database for manual setup. Docker Compose provisions
  PostgreSQL for the containerized setup.
- Docker Engine and Docker Compose v2, if using the containerized setup below.
- Git to clone the repository.

↑ [Back to top](#table-of-contents)

## Docker Compose

From the repository root, create a local environment file and replace the
placeholder secrets and initial-admin credentials:

```powershell
Copy-Item .env.docker.example .env.docker
```

Then start the stack from the repository root:

```powershell
docker compose --env-file .env.docker up --build
```

Compose starts PostgreSQL, waits for it to become healthy, runs migrations and
the idempotent initial-admin seed once, then starts the API and Angular client.
Open the application at `http://localhost:8080`; API requests and Swagger are
proxied through the same origin at `/api/v1` and `/api/v1/docs`.

The database data is stored in the `postgres_data` named volume and survives
container restarts. Stop the services with `docker compose --env-file
.env.docker down`; this keeps the database volume. The sample values are for
local development only. Do not commit `.env.docker` or use its placeholder
secrets in a deployed environment.

↑ [Back to top](#table-of-contents)

## Getting Started

Run backend commands from `api/` and frontend commands from `client/`.

### 1. Configure the API

From the repository root, install API dependencies and copy the environment
template:

```powershell
Set-Location api
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `api/.env` with the values for your PostgreSQL instance and local client.
If `api/.env` already exists, keep it and merge any missing settings instead of
overwriting it.

```dotenv
PORT=3000
ALLOW_ORIGINS=http://localhost:4200
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/student_management?schema=public"
DATABASE_URL_UNPOOLED="postgresql://USER:PASSWORD@localhost:5432/student_management?schema=public"
SECRET_JWT_KEY=replace-with-a-long-random-secret
INITIAL_ADMIN_EMAIL=admin@your-school.example
INITIAL_ADMIN_PASSWORD=replace-with-a-unique-password-of-at-least-16-characters
```

`DATABASE_URL` is used by the running API and seed; `DATABASE_URL_UNPOOLED` is
used by Prisma migrations. For a local PostgreSQL database, both may use the
same connection string. With a hosted provider, use its pooled URL for
`DATABASE_URL` and its direct URL for `DATABASE_URL_UNPOOLED`.

Other supported settings:

| Variable                                        | Purpose                                                                                                                       |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                                          | API listening port; defaults to `3000`.                                                                                       |
| `ALLOW_ORIGINS`                                 | Optional comma-separated CORS origins.                                                                                        |
| `SECRET_JWT_KEY`                                | Required signing key for JWTs. Use a securely generated value.                                                                |
| `JWT_ISSUER`, `JWT_AUDIENCE`                    | Optional JWT claims; the API has defaults.                                                                                    |
| `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD` | Required by the seed only when no admin exists. The email must be valid; the initial password must be at least 16 characters. |

The API reads `SECRET_JWT_KEY` to sign tokens. Token lifetime is currently set
to 15 minutes; `ACCESS_TOKEN_EXPIRE` in the template is not currently read by
the application.

Keep `.env` files and real credentials out of version control.

↑ [Back to top](#table-of-contents)

### 2. Install and set up the database

From `api/`, generate the Prisma Client and apply the migrations and seed:

```powershell
npx prisma generate --config prisma7.config.ts
npm run db:setup
```

`db:setup` applies pending migrations and runs the seed. The seed creates an
administrator only when one does not already exist; it does not overwrite an
existing account or password. If this is the first setup, the two
`INITIAL_ADMIN_*` values must be present in `api/.env`.

At first sign-in, the seeded administrator must change the initial password
before accessing protected areas. The replacement password must be at least 12
characters.

↑ [Back to top](#table-of-contents)

### 3. Start the applications

In one terminal, from `api/`:

```powershell
npm run start:dev
```

In a second terminal, from the repository root, install and start the client:

```powershell
Set-Location client
npm ci
npm start
```

The Angular development server uses `http://localhost:4200`. The development
API URL is `http://localhost:3000`; if the API runs elsewhere, update
`client/src/environments/environment.development.ts`.

↑ [Back to top](#table-of-contents)

## Application Usage

- Visitors can browse the public pages, register a student account, or sign in.
- The initial administrator is created through the API seed, not public
  registration. An administrator can create accounts with student, teacher, or
  administrator roles.
- Administrators manage classrooms and assign teachers and students.
- Teachers view their classroom roster and create academic results by term and
  academic year.
- Students view classmates and posted results. Report cards can be printed using
  the browser's print dialog.
- Users can edit their profile and change their password from the profile page.

The timetable currently displays an illustrative weekly schedule; it is not
connected to persisted class schedule data.

↑ [Back to top](#table-of-contents)

## API Routes

All routes below are prefixed with `/api/v1`. Routes marked “authenticated”
require a valid sign-in; role-specific routes also enforce the stated role.
Interactive Swagger documentation is available at
[`http://localhost:3000/api/v1/docs`](http://localhost:3000/api/v1/docs) while
the API is running on its default port. If you change `PORT`, use that port in
the URL.

| Method  | Route                        | Access and purpose                                  |
| ------- | ---------------------------- | --------------------------------------------------- |
| `POST`  | `/authentication/register`   | Public; registers a student account.                |
| `POST`  | `/authentication/login`      | Public; signs in and returns a JWT.                 |
| `GET`   | `/users/me`                  | Authenticated; fetches the current user's profile.  |
| `PATCH` | `/users/me`                  | Authenticated; updates the current user's profile.  |
| `PATCH` | `/users/me/password`         | Authenticated; changes the current user's password. |
| `GET`   | `/users?role=...`            | Admin; lists users, optionally filtered by role.    |
| `POST`  | `/users`                     | Admin; creates a user account.                      |
| `GET`   | `/classrooms`                | Authenticated; lists classrooms.                    |
| `POST`  | `/classrooms`                | Admin; creates a classroom.                         |
| `PUT`   | `/classrooms`                | Admin; updates a classroom.                         |
| `POST`  | `/classrooms/assign-teacher` | Admin; assigns a teacher to a classroom.            |
| `POST`  | `/classrooms/assign-student` | Admin; enrolls a student in a classroom.            |
| `GET`   | `/classrooms/my-students`    | Teacher; lists assigned students.                   |
| `GET`   | `/classrooms/my-classmates`  | Student; lists classmates.                          |
| `POST`  | `/academics/results`         | Teacher; records academic results.                  |
| `GET`   | `/academics/me`              | Student; lists the current user's results.          |

↑ [Back to top](#table-of-contents)

## API Examples

The API wraps successful responses in an envelope containing `statusCode`,
`statusText`, `message`, and `data`. Login returns the access token in
`data.token`.

Sign in and retrieve the current user's profile:

```bash
curl --request POST http://localhost:3000/api/v1/authentication/login \
  --header 'Content-Type: application/json' \
  --data '{"email":"admin@your-school.example","password":"<your-current-password>"}'

curl http://localhost:3000/api/v1/users/me \
  --header 'Authorization: Bearer <access-token>'
```

Replace the example credentials and token with your own values. A seeded admin
must complete the required first-login password change before using protected
routes.

A teacher can submit results for a student in their managed classroom:

```bash
curl --request POST http://localhost:3000/api/v1/academics/results \
  --header 'Content-Type: application/json' \
  --header 'Authorization: Bearer <teacher-access-token>' \
  --data '{"studentId":"<student-id>","term":"FIRST_TERM","academicYear":"2026-2027","grades":{"Mathematics":"A","Science":"B+"}}'
```

For the complete request schemas and available operations, use the [Swagger
UI](http://localhost:3000/api/v1/docs).

↑ [Back to top](#table-of-contents)

## Troubleshooting

- **Database connection errors:** confirm PostgreSQL is running and that
  `DATABASE_URL` is the runtime connection string. Prisma migrations use
  `DATABASE_URL_UNPOOLED`; verify its host, credentials, database name, and
  network access too.
- **Pending migrations or missing Prisma Client:** from `api/`, run
  `npx prisma generate --config prisma7.config.ts` followed by
  `npm run db:setup`.
- **Browser CORS errors:** set `ALLOW_ORIGINS` in `api/.env` to the exact client
  origin, such as `http://localhost:4200`, then restart the API. Multiple
  origins are comma-separated.
- **Initial admin cannot be seeded:** set a valid `INITIAL_ADMIN_EMAIL` and an
  `INITIAL_ADMIN_PASSWORD` of at least 16 characters before running
  `npm run db:setup`. The seed does not reset or replace an existing admin.
- **Swagger UI does not load:** confirm the API is running, then open
  `http://localhost:<PORT>/api/v1/docs` using the configured API port.

↑ [Back to top](#table-of-contents)

## Testing and Quality Checks

Run commands in the directory for the relevant application.

### API (`api/`)

```bash
npm run build
npm run lint
npm test
npm run test:e2e
npm run test:cov
```

↑ [Back to top](#table-of-contents)

### Client (`client/`)

```bash
npm run build
npm test
```

↑ [Back to top](#table-of-contents)

The API package also defines `npm run format`; it formats TypeScript files in
`src/` and `test/`. The client package does not currently define a lint script.

The API's generated Prisma Client uses `.js` import specifiers in TypeScript
files. If Jest reports that it cannot resolve an import such as
`./internal/class.js`, use this resolver mapping with the desired test path:

```bash
npm test -- --runInBand --moduleNameMapper='{"^(\\.{1,2}/.*)\\.js$":"$1"}' src/modules/users/users.service.spec.ts
```

↑ [Back to top](#table-of-contents)

## Screenshots

### Public pages and sign-in

![Home page](./screenshots/01-home-screen.png)

![About page](./screenshots/02-about-screen.png)

![Illustrative weekly timetable](./screenshots/03-time-table-screen.png)

![Sign-in page](./screenshots/04-login-screen.png)

![Student registration page](./screenshots/05-register-screen.png)

![First-login password change page](./screenshots/06-change-password-after-first-login-screen.png)

↑ [Back to top](#table-of-contents)

### Administrator pages

![Administrator dashboard](./screenshots/07-admin-dashboard-screen.png)

![Create account form](./screenshots/08-create-new-account-screen.png)

![Administrator dashboard with teacher and student accounts](./screenshots/09-after-creating-two-account-teacher-student-screen.png)

![Classroom creation page with no classrooms](./screenshots/10-managing-classrooms-screen.png)

![Classroom list](./screenshots/11-creating-two-classrooms-list-screen.png)

![Teacher assignment form](./screenshots/12-creating-two-classrooms-scrren-teacher-list-screen.png)

![Student assignment form](./screenshots/13-creating-two-classrooms-scrren-student-list-screen.png)

![User profile page](./screenshots/14-profile-screen.png)

↑ [Back to top](#table-of-contents)

### Teacher pages

![Teacher dashboard](./screenshots/15-teacher-dashboard-screen.png)

![Teacher student roster](./screenshots/16-teacher-students-list-screen.png)

![Report-card form showing grade validation](./screenshots/17-teacher-create-report-screen.png)

![Report-card form with subject rows](./screenshots/20-teacher-create-report-card-screen.png)

↑ [Back to top](#table-of-contents)

### Student pages

![Student dashboard with no posted results](./screenshots/18-student-dashboard-screen.png)

![Report-card page with no results](./screenshots/19-student-report-cards-screen.png)

![Student dashboard with a posted report](./screenshots/21-student-dashboard-after-teacher-creating-the-report-screen.png)

![Student report card with posted grades](./screenshots/22-student-report-card-after-teacher-creating-the-report-screen.png)

↑ [Back to top](#table-of-contents)

### API documentation

![Swagger API documentation](./screenshots/23-swagger-documentation-screen.png)

↑ [Back to top](#table-of-contents)

## Roadmap

No project roadmap is currently documented. This section is a placeholder for
future plans.

↑ [Back to top](#table-of-contents)

## Resources

- [NestJS documentation](https://docs.nestjs.com/)
- [Angular documentation](https://angular.dev/)
- [NestJS OpenAPI and Swagger documentation](https://docs.nestjs.com/openapi/introduction)
- [Prisma ORM documentation](https://www.prisma.io/docs/orm)
- [PostgreSQL documentation](https://www.postgresql.org/docs/)
- [API setup and initial administrator notes](./api/README.md)
- [Project guide for connecting Prisma to Neon](./api/docs/CONNECT_PRISMA_WITH_NEON.md)

↑ [Back to top](#table-of-contents)

## Contributing and Support

There is no contribution guide or dedicated support process in the repository.
If the repository is hosted on a platform that supports them, use its issue or
pull-request workflow to report a problem or propose a change.

↑ [Back to top](#table-of-contents)

## License

No root-level license file is present. The API package metadata is marked
`UNLICENSED`; a project-wide license still needs to be specified.

↑ [Back to top](#table-of-contents)

## Author

Ouakala Abdelaaziz

↑ [Back to top](#table-of-contents)
