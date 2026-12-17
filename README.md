# Student Management App

This repository is a monorepo containing an API and a client:

- `api/`: NestJS API with Prisma and PostgreSQL.
- `client/`: Angular web client.

## Run the API

From `api/`, install dependencies and configure `api/.env` using
`api/.env.example`. Keep real credentials out of Git.

```powershell
Set-Location api
npm ci
npx prisma generate --config .\prisma7.config.ts
npm run start:dev
```

The API listens on port `3000` by default and uses the `/api/v1` prefix.
Apply pending database migrations with Prisma before running against a database
whose schema is not up to date.

## Run the client

```powershell
Set-Location client
npm ci
npm start
```

The Angular development server uses port `4200` by default. Configure the
client to call `http://localhost:3000/api/v1` during local development.
