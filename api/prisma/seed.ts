import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient, UserRole } from '../src/generated/prisma/client';
import * as bcrypt from 'bcrypt';

function requireEnvironmentValue(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

async function seedInitialAdmin(): Promise<void> {
  const databaseUrl = requireEnvironmentValue('DATABASE_URL');
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    const existingAdmin = await prisma.user.findFirst({
      where: { role: UserRole.ADMIN },
      select: { id: true },
    });

    if (existingAdmin) {
      console.info(
        'An admin account already exists; no account or password was changed.',
      );
      return;
    }

    const email = requireEnvironmentValue('INITIAL_ADMIN_EMAIL').toLowerCase();
    const password = process.env.INITIAL_ADMIN_PASSWORD;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('INITIAL_ADMIN_EMAIL must be a valid email address.');
    }
    if (!password || password.trim().length < 16) {
      throw new Error('INITIAL_ADMIN_PASSWORD must be at least 16 characters.');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const result = await prisma.$transaction(
      async (transaction) => {
        const existingAdmin = await transaction.user.findFirst({
          where: { role: UserRole.ADMIN },
          select: { id: true },
        });

        if (existingAdmin) {
          return 'exists' as const;
        }

        const existingAccount = await transaction.user.findUnique({
          where: { email },
          select: { id: true },
        });

        if (existingAccount) {
          throw new Error(
            'INITIAL_ADMIN_EMAIL already belongs to a non-admin account.',
          );
        }

        await transaction.user.create({
          data: {
            email,
            password: hashedPassword,
            role: UserRole.ADMIN,
            mustChangePassword: true,
          },
          select: { id: true },
        });

        return 'created' as const;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    console.info(
      result === 'created'
        ? 'Initial admin account created. Change its password at first sign-in.'
        : 'An admin account already exists; no account or password was changed.',
    );
  } finally {
    await prisma.$disconnect();
  }
}

seedInitialAdmin().catch((error: unknown) => {
  console.error('Initial admin seeding failed.', error);
  process.exitCode = 1;
});
