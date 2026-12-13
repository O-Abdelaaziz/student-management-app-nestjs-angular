# Connect Prisma with Neon in NestJS

This guide connects a NestJS application to a Neon PostgreSQL database using Prisma and the PostgreSQL driver adapter.

Use a **pooled connection URL** for runtime queries and a **direct (unpooled) connection URL** for Prisma CLI migrations.

> [!NOTE]
> If you are using NestJS v11 or v12, pinning Prisma packages to `@7` as shown below helps prevent peer dependency conflicts.

## Table of Contents

- [1. Install dependencies](#1-install-dependencies)
- [2. Initialize Prisma](#2-initialize-prisma)
- [3. Add the Neon connection strings](#3-add-the-neon-connection-strings)
- [4. Configure Prisma](#4-configure-prisma)
- [5. Run the first migration and generate Prisma Client](#5-run-the-first-migration-and-generate-prisma-client)
- [6. Create PrismaService and PrismaModule](#6-create-prismaservice-and-prismamodule)
- [7. Set up Neon with an AI agent](#7-set-up-neon-with-an-ai-agent)
- [8. Troubleshoot migrations not applied to Neon](#8-troubleshoot-migrations-not-applied-to-neon)

## 1. Install dependencies

Run the following commands from the NestJS project root:

```bash
npm install prisma@7 dotenv --save-dev
npm install @prisma/client@7 @prisma/adapter-pg pg @nestjs/config
npm install @types/pg --save-dev
```

## 2. Initialize Prisma

Generate the initial Prisma configuration files and set the generated client output directory inside `src/`:

```bash
npx prisma init --datasource-provider postgresql --output ../src/generated/prisma
```

This creates:

- `prisma/schema.prisma`
- `prisma.config.ts` or `prisma7.config.ts`
- `.env`

## 3. Add the Neon connection strings

In the Neon Console, open the project's **Connect** panel and copy two connection strings:

| Connection | Purpose | Hostname |
| --- | --- | --- |
| Pooled | NestJS runtime queries | Includes `-pooler` |
| Direct/unpooled | Prisma CLI migrations | Does not include `-pooler` |

Add both values to `.env`:

```env
# Used by PrismaService at runtime (Pooled)
DATABASE_URL="postgresql://user:password@ep-example-123456-pooler.region.aws.neon.tech/neondb?sslmode=verify-full"

# Used by Prisma CLI for migrations (Direct)
DATABASE_URL_UNPOOLED="postgresql://user:password@ep-example-123456.region.aws.neon.tech/neondb?sslmode=verify-full"
```

Changing `sslmode=require` to `sslmode=verify-full` helps prevent PostgreSQL SSL warnings.

## 4. Configure Prisma

### 4.1. Configure Prisma CLI migrations

Update `prisma.config.ts` or `prisma7.config.ts` in the project root so that migrations use the direct/unpooled connection string:

```typescript
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: env('DATABASE_URL_UNPOOLED'),
  },
});
```

### 4.2. Configure the Prisma schema

Check `prisma/schema.prisma` and add a sample model:

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

model User {
  id    Int     @id @default(autoincrement())
  email String  @unique
  name  String?
}
```

> [!TIP]
> If `tsconfig.json` uses `"module": "commonjs"` without ESM interop, add `moduleFormat = "cjs"` inside the generator client block.

## 5. Run the first migration and generate Prisma Client

Push the schema to Neon and generate the typed Prisma Client:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

## 6. Create PrismaService and PrismaModule

### 6.1. Generate the NestJS files

Generate a module and service using the Nest CLI:

```bash
nest g module prisma
nest g service prisma
```

### 6.2. Add `PrismaService`

Update `src/prisma/prisma.service.ts` to instantiate `PrismaPg` with the pooled `DATABASE_URL` and connect during NestJS module initialization:

```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

### 6.3. Register `PrismaModule`

Update `src/prisma/prisma.module.ts` to make `PrismaService` available globally across the application:

```typescript
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

### 6.4. Import the modules

Import `ConfigModule.forRoot({ isGlobal: true })` and `PrismaModule` in `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
  ],
})
export class AppModule {}
```

You can now inject `PrismaService` into any NestJS service or controller:

```typescript
private readonly prisma: PrismaService
```

## 7. Set up Neon with an AI agent

If you want help from an AI agent, open your agent in the app folder and paste the following prompt. It configures the agent for Neon and connects the app, whether it is new or existing.

> [!NOTE]
> You do not need an existing app to use this setup prompt.

```text
Set up Neon for this app by following https://neon.com/get-started/prompt.md

Link it to my Neon project noisy-recipe-25742703 in organization org-fragrant-star-28957898. Use your own agent id.
```

The complete setup instructions for the agent are available in [NEON_PROMPT.md](./NEON_PROMPT.md).

## 8. Troubleshoot migrations not applied to Neon

Running `npx prisma migrate dev --name init` and `npx prisma generate` does not guarantee that the migration was applied to the intended Neon database.

- `prisma generate` generates the Prisma Client locally; it does not apply schema changes to a database.
- `prisma migrate dev` normally creates and applies migrations to the database selected by the Prisma configuration. If the command is interrupted, times out while Neon is waking, or otherwise stops before applying the migration, the migration file can exist locally while remaining pending on Neon.

Check the command output. If it says, for example, `Following migration have not yet been applied: 20261213092602_init`, then Prisma has a local migration that has not been applied to the database it checked. Confirm that the Prisma configuration points to the intended Neon project, branch, database, and schema before applying it.

### Apply the pending migration

Run either command from the project root:

**Option 1 — Development workflow**

```bash
npx prisma migrate dev
```

Prisma will detect the pending `20261213092602_init` migration, run its SQL against the configured database (in this example, `ep-odd-pond-bgf454qn.c-9.eu-central-1.aws.neon.tech`), and update the `_prisma_migrations` history table.

**Option 2 — Apply existing migrations without shadow database checks**

```bash
npx prisma migrate deploy
```

Use this if `migrate dev` hangs or reports a shadow database permissions issue. This applies pending migration files to the configured database without the shadow-database checks performed by `migrate dev`.

### Verify the migration

1. Check migration status:

   ```bash
   npx prisma migrate status
   ```

   When all migrations are applied, Prisma should report that the database schema is up to date.

2. Refresh the Neon Console's Tables view for the same branch, database (`neondb`), and schema (`public`). You should see `_prisma_migrations`, `users`, `classrooms`, and `academic_results` if those tables are defined by the migration.