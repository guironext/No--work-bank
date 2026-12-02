import { attachDatabasePool } from "@vercel/functions";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../generated/prisma/client";
import { normalizePostgresSslMode } from "./connection";

const globalForDb = globalThis as unknown as {
  prisma?: PrismaClient;
  pool?: Pool;
  poolErrorBound?: boolean;
};

function getPool() {
  if (globalForDb.pool) return globalForDb.pool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL est absent. Ajoutez-le dans .env.local.");
  }
  const pool = new Pool({
    connectionString: normalizePostgresSslMode(connectionString),
    max: 3,
    keepAlive: true,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 20_000,
  });
  pool.on("error", (error: Error) => {
    console.error("Connexion Postgres fermée. La prochaine requête en ouvrira une nouvelle.", error.message);
  });
  attachDatabasePool(pool);
  globalForDb.pool = pool;
  globalForDb.poolErrorBound = true;
  return pool;
}

function createPrismaClient() {
  return new PrismaClient({ adapter: new PrismaPg(getPool()) });
}

function currentDb() {
  const cached: PrismaClient | undefined = globalForDb.prisma;
  if (cached instanceof PrismaClient) return cached;
  // Client périmé (rechargement à chaud ou `prisma generate`) : on le libère pour qu'il
  // retire son écouteur "error" du pool partagé, sinon MaxListenersExceededWarning.
  const stale = cached as { $disconnect?: () => Promise<void> } | undefined;
  void stale?.$disconnect?.().catch(() => undefined);
  const client = createPrismaClient();
  globalForDb.prisma = client;
  return client;
}

export const db = new Proxy({} as PrismaClient, {
  get(_target, property, receiver) {
    const client = currentDb();
    const value = Reflect.get(client, property, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

function isConnectionError(error: unknown) {
  const cause = error instanceof Error ? error.cause : undefined;
  const message = `${error instanceof Error ? error.message : String(error)} ${cause instanceof Error ? cause.message : ""}`;
  return /timeout|terminated|ECONNRESET|ECONNREFUSED|closed the connection|after calling end/i.test(message);
}

// Plusieurs requêtes parallèles peuvent échouer en même temps : on ne remplace le pool
// qu'une seule fois, et on laisse l'ancien se vider avant de le fermer pour ne pas
// casser les requêtes déjà en cours ("Cannot use a pool after calling end").
async function resetPool(failedPool: Pool | undefined) {
  if (!failedPool || globalForDb.pool !== failedPool) return; // déjà remplacé
  const client = globalForDb.prisma;
  globalForDb.pool = undefined;
  globalForDb.prisma = undefined;
  globalForDb.poolErrorBound = false;
  setTimeout(() => {
    void (async () => {
      await client?.$disconnect().catch(() => undefined);
      await failedPool.end().catch(() => undefined);
    })();
  }, 5_000);
}

export async function withDbRetry<T>(run: () => Promise<T>): Promise<T> {
  const pool = globalForDb.pool;
  try {
    return await run();
  } catch (error) {
    if (!isConnectionError(error)) throw error;
    console.error("Connexion Postgres interrompue. Nouvel essai.", error instanceof Error ? error.message : error);
    await resetPool(pool);
    return run();
  }
}
