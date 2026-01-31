import { PrismaClient } from '@prisma/client';

declare global {
  var prismaClient: PrismaClient | undefined;
}

// Prevent multiple instances of Prisma Client in development
const prismaClientSingleton = () => {
  return new PrismaClient();
};

export const prisma = globalThis.prismaClient ?? prismaClientSingleton();
export const db = prisma; // Alias for compatibility

if (process.env.NODE_ENV !== 'production') {
  globalThis.prismaClient = prisma;
}

export default prisma;