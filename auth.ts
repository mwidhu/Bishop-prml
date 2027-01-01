import "server-only";

import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/lib/models";
import { getLegacySessionUser } from "@/lib/session";
import {
  decideGoogleAccount,
  parseGoogleProfile,
} from "@/lib/google-account-core";

const accountLinkRequired = "/login?error=account_link_required";
const unverifiedGoogleEmail = "/login?error=google_email_unverified";

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export const { handlers, auth, signIn } = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7,
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Google({
      authorization: {
        params: { scope: "openid email profile" },
      },
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider !== "google") return false;

      const googleProfile = parseGoogleProfile(
        profile as Record<string, unknown> | undefined,
      );
      if (!googleProfile) return unverifiedGoogleEmail;

      const currentUser = await getLegacySessionUser();
      if (currentUser && currentUser.email !== googleProfile.email) {
        return "/login?error=google_email_mismatch";
      }

      await connectToDatabase();
      const subjectOwner = await User.findOne({
        googleSubject: googleProfile.sub,
      })
        .select("_id googleSubject")
        .lean();
      const emailOwner = await User.findOne({ email: googleProfile.email })
        .select("_id googleSubject emailVerified")
        .lean();
      const decision = decideGoogleAccount({
        subjectOwner: subjectOwner
          ? {
              id: subjectOwner._id.toString(),
              googleSubject: subjectOwner.googleSubject,
            }
          : null,
        emailOwner: emailOwner
          ? {
              id: emailOwner._id.toString(),
              googleSubject: emailOwner.googleSubject,
            }
          : null,
        currentSessionUserId: currentUser?.id ?? null,
      });

      if (decision.type === "use") {
        user.id = decision.userId;
        return true;
      }
      if (decision.type === "already-linked") {
        return "/login?error=already-linked";
      }
      if (decision.type === "link-required") {
        return accountLinkRequired;
      }
      if (decision.type === "link") {
        let modifiedCount = 0;
        try {
          const result = await User.updateOne(
            {
              _id: decision.userId,
              $or: [
                { googleSubject: { $exists: false } },
                { googleSubject: null },
              ],
            },
            {
              $set: {
                googleSubject: googleProfile.sub,
                ...(emailOwner?.emailVerified === true
                  ? {}
                  : {
                      emailVerified: true,
                      emailVerifiedAt: new Date(),
                    }),
                ...(googleProfile.image
                  ? { "profile.avatarUrl": googleProfile.image }
                  : {}),
              },
            },
          ).exec();
          modifiedCount = result.modifiedCount;
        } catch (error) {
          if (!isDuplicateKeyError(error)) throw error;
          const linkedOwner = await User.findOne({
            googleSubject: googleProfile.sub,
          })
            .select("_id")
            .lean();
          if (linkedOwner?._id.toString() !== decision.userId) {
            return "/login?error=already-linked";
          }
        }
        if (modifiedCount !== 1) {
          const linkedUser = await User.findOne({
            googleSubject: googleProfile.sub,
          })
            .select("_id")
            .lean();
          if (linkedUser?._id.toString() !== decision.userId) {
            return accountLinkRequired;
          }
        }
        user.id = decision.userId;
        return true;
      }

      try {
        const createdUser = await User.create({
          name: googleProfile.name,
          email: googleProfile.email,
          googleSubject: googleProfile.sub,
          emailVerified: true,
          emailVerifiedAt: new Date(),
          ...(googleProfile.image
            ? { profile: { avatarUrl: googleProfile.image } }
            : {}),
        });
        user.id = createdUser._id.toString();
        return true;
      } catch (error) {
        if (!isDuplicateKeyError(error)) throw error;

        const racedSubjectOwner = await User.findOne({
          googleSubject: googleProfile.sub,
        })
          .select("_id")
          .lean();
        if (racedSubjectOwner) {
          user.id = racedSubjectOwner._id.toString();
          return true;
        }
        const racedEmailOwner = await User.exists({
          email: googleProfile.email,
        });
        if (racedEmailOwner) return accountLinkRequired;
        throw error;
      }
    },
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});
