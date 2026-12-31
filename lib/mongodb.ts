import "server-only";

import mongoose from "mongoose";

type CachedConnection = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseConnection?: CachedConnection;
};

const cached = (globalForMongoose.mongooseConnection ??= {
  connection: null,
  promise: null,
});

export async function connectToDatabase() {
  if (cached.connection) return cached.connection;

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB;

  if (!uri || !dbName) {
    throw new Error("Database configuration is missing.");
  }

  if (!cached.promise) {
    mongoose.set("autoIndex", true);
    cached.promise = mongoose
      .connect(uri, {
        dbName,
        serverSelectionTimeoutMS: 10_000,
      })
      .catch((error: unknown) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.connection = await cached.promise;
  return cached.connection;
}
