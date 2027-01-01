export type GoogleProfile = {
  sub: string;
  email: string;
  emailVerified: true;
  name: string;
  image: string | null;
};

export type GoogleAccountOwner = {
  id: string;
  googleSubject?: string | null;
};

export type GoogleAccountDecision =
  | { type: "use"; userId: string }
  | { type: "link"; userId: string }
  | { type: "create" }
  | { type: "link-required" }
  | { type: "already-linked" };

export function parseGoogleProfile(
  profile: Record<string, unknown> | undefined,
): GoogleProfile | null {
  if (
    !profile ||
    profile.email_verified !== true ||
    typeof profile.sub !== "string" ||
    !profile.sub ||
    typeof profile.email !== "string"
  ) {
    return null;
  }

  const email = profile.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;

  const image =
    typeof profile.picture === "string" &&
    profile.picture.length <= 2048 &&
    profile.picture.startsWith("https://")
      ? profile.picture
      : null;

  return {
    sub: profile.sub,
    email,
    emailVerified: true,
    name:
      typeof profile.name === "string" && profile.name.trim()
        ? profile.name.trim().slice(0, 120)
        : email.slice(0, email.indexOf("@")),
    image,
  };
}

export function decideGoogleAccount({
  subjectOwner,
  emailOwner,
  currentSessionUserId,
}: {
  subjectOwner: GoogleAccountOwner | null;
  emailOwner: GoogleAccountOwner | null;
  currentSessionUserId: string | null;
}): GoogleAccountDecision {
  if (subjectOwner) return { type: "use", userId: subjectOwner.id };
  if (!emailOwner) return { type: "create" };
  if (emailOwner.googleSubject) return { type: "already-linked" };
  if (currentSessionUserId === emailOwner.id) {
    return { type: "link", userId: emailOwner.id };
  }
  return { type: "link-required" };
}
