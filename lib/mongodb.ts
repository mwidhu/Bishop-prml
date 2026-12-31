import "server-only";

import mongoose from "mongoose";

type CachedConnection = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  seedPromise: Promise<void> | null;
};

export class DatabaseConfigurationError extends Error {
  constructor() {
    super("Database configuration is incomplete.");
    this.name = "DatabaseConfigurationError";
  }
}

export class DatabaseUnavailableError extends Error {
  constructor() {
    super("Database is temporarily unavailable.");
    this.name = "DatabaseUnavailableError";
  }
}

export class DatabaseSeedError extends Error {
  constructor() {
    super("Database starter content could not be initialized.");
    this.name = "DatabaseSeedError";
  }
}

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseConnection?: CachedConnection;
};

const cached = (globalForMongoose.mongooseConnection ??= {
  connection: null,
  promise: null,
  seedPromise: null,
});

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;
  const configuredDbName = process.env.MONGODB_DB?.trim();

  if (!uri) throw new DatabaseConfigurationError();

  let uriDbName: string;
  let uriContainsCredentials: boolean;
  try {
    const parsedUri = new URL(uri);
    uriDbName = decodeURIComponent(parsedUri.pathname.replace(/^\/+/, ""));
    uriContainsCredentials = Boolean(parsedUri.username || parsedUri.password);
  } catch {
    throw new DatabaseConfigurationError();
  }

  const dbName = configuredDbName || uriDbName;
  const username = process.env.MONGODB_USERNAME;
  const password = process.env.MONGODB_PASSWORD;
  if (!dbName || Boolean(username) !== Boolean(password)) {
    throw new DatabaseConfigurationError();
  }

  if (!cached.connection && !cached.promise) {
    mongoose.set("autoIndex", true);
    cached.promise = Promise.resolve()
      .then(() =>
        mongoose.connect(uri, {
          dbName,
          ...(!uriContainsCredentials && username && password
            ? { user: username, pass: password }
            : {}),
          serverSelectionTimeoutMS: 10_000,
        }),
      )
      .catch((error: unknown) => {
        cached.promise = null;
        console.error(
          "MongoDB connection failed",
          error instanceof Error ? error.name : "UnknownError",
        );
        throw new DatabaseUnavailableError();
      });
  }

  if (!cached.connection && cached.promise) {
    cached.connection = await cached.promise;
  }

  if (!cached.seedPromise) {
    cached.seedPromise = Promise.resolve()
      .then(async () => {
        const { seedContent } = await import("@/lib/seed-content");
        await seedContent();
      })
      .catch((error: unknown) => {
        cached.seedPromise = null;
        console.error(
          "Automatic database seeding failed",
          error instanceof Error ? error.name : "UnknownError",
        );
        throw new DatabaseSeedError();
      });
  }

  await cached.seedPromise;
  return cached.connection;
}
