import "server-only";
import { PrismaClient } from "@prisma/client";
import { assertPreviewIsolation } from "./previewIsolation";
assertPreviewIsolation();
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const db = globalForPrisma.prisma ?? new PrismaClient({ log: [] });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
