import { PrismaClient } from '~~/server/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import type { H3Event } from 'h3';

const globalForPrisma = globalThis as typeof globalThis & {
  __gymWorkoutPrisma?: PrismaClient;
};

export function usePrisma(event?: H3Event): PrismaClient {
  if (globalForPrisma.__gymWorkoutPrisma) {
    return globalForPrisma.__gymWorkoutPrisma;
  }

  const config = event ? useRuntimeConfig(event) : useRuntimeConfig();
  const connectionString = config.databaseUrl;

  if (!connectionString) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Database configuration missing',
    });
  }

  const adapter = new PrismaPg({ connectionString });
  const client = new PrismaClient({ adapter });

  globalForPrisma.__gymWorkoutPrisma = client;
  return client;
}

export async function disconnectPrisma(): Promise<void> {
  if (globalForPrisma.__gymWorkoutPrisma) {
    await globalForPrisma.__gymWorkoutPrisma.$disconnect();
    globalForPrisma.__gymWorkoutPrisma = undefined;
  }
}
