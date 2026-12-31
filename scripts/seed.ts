import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";

loadEnvConfig(process.cwd());

connectToDatabase()
  .catch((error: unknown) => {
    console.error(
      "Seed failed",
      error instanceof Error ? error.name : "UnknownError",
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
