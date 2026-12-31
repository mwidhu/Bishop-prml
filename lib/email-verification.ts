import "server-only";

import mongoose from "mongoose";
import { EmailVerificationToken, User } from "@/lib/models";
import { sendVerificationEmail } from "@/lib/email";
import {
  createVerificationToken,
  verifyEmailTokenWithStore,
} from "@/lib/email-verification-core";

export class EmailVerificationSetupError extends Error {
  constructor() {
    super(
      "Your account was created, but email verification could not be completed. Please request another verification email.",
    );
    this.name = "EmailVerificationSetupError";
  }
}

export async function issueVerificationEmail(user: {
  id: mongoose.Types.ObjectId;
  name: string;
  email: string;
}) {
  const token = createVerificationToken();
  await EmailVerificationToken.findOneAndUpdate(
    { userId: user.id },
    {
      $set: {
        tokenHash: token.tokenHash,
        expiresAt: token.expiresAt,
        createdAt: token.createdAt,
      },
      $setOnInsert: { userId: user.id },
    },
    { upsert: true, new: true, runValidators: true },
  ).exec();

  try {
    await sendVerificationEmail(user.email, user.name, token.token);
  } catch (error) {
    try {
      await EmailVerificationToken.deleteOne({
        userId: user.id,
        tokenHash: token.tokenHash,
      }).exec();
    } catch (cleanupError) {
      console.error(
        "Verification token cleanup failed",
        cleanupError instanceof Error ? cleanupError.name : "UnknownError",
      );
    }
    throw error;
  }
}

export async function verifyStoredEmailToken(token: string) {
  return verifyEmailTokenWithStore(token, async (tokenHash, now) => {
    const session = await mongoose.startSession();
    try {
      let verified = false;
      await session.withTransaction(async () => {
        verified = false;
        const storedToken = await EmailVerificationToken.findOneAndDelete({
          tokenHash,
          expiresAt: { $gt: now },
        })
          .session(session)
          .exec();
        if (!storedToken) return;

        const result = await User.updateOne(
          { _id: storedToken.userId, emailVerified: { $ne: true } },
          { $set: { emailVerified: true, emailVerifiedAt: now } },
          { session },
        ).exec();
        if (result.modifiedCount !== 1) {
          throw new Error("Verification token user update failed.");
        }
        verified = true;
      });
      return verified;
    } finally {
      await session.endSession();
    }
  });
}

export async function resendVerificationEmail(email: string) {
  const user = await User.findOne({
    email,
    emailVerified: { $ne: true },
  })
    .select("_id name email")
    .exec();
  if (!user) return;

  await issueVerificationEmail({
    id: user._id,
    name: user.name,
    email: user.email,
  });
}
