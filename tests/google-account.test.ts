import assert from "node:assert/strict";
import test from "node:test";
import {
  decideGoogleAccount,
  parseGoogleProfile,
} from "../lib/google-account-core";

test("Google profiles require a verified email and normalize supported claims", () => {
  assert.deepEqual(
    parseGoogleProfile({
      sub: "google-subject",
      email: " Student@Example.org ",
      email_verified: true,
      name: " Ada Lovelace ",
      picture: "https://images.example.org/ada.png",
    }),
    {
      sub: "google-subject",
      email: "student@example.org",
      emailVerified: true,
      name: "Ada Lovelace",
      image: "https://images.example.org/ada.png",
    },
  );
  assert.equal(
    parseGoogleProfile({
      sub: "google-subject",
      email: "student@example.org",
      email_verified: false,
      name: "Ada Lovelace",
    }),
    null,
  );
  assert.equal(
    parseGoogleProfile({
      sub: "google-subject",
      email: "not-an-email",
      email_verified: true,
      name: "Ada Lovelace",
    }),
    null,
  );
});

test("Google identities cannot silently attach to an existing password account", () => {
  const emailOwner = { id: "user-1" };
  assert.deepEqual(
    decideGoogleAccount({
      subjectOwner: null,
      emailOwner,
      currentSessionUserId: null,
    }),
    { type: "link-required" },
  );
  assert.deepEqual(
    decideGoogleAccount({
      subjectOwner: null,
      emailOwner,
      currentSessionUserId: "user-1",
    }),
    { type: "link", userId: "user-1" },
  );
});

test("Google identities reuse an existing subject and reject conflicting links", () => {
  assert.deepEqual(
    decideGoogleAccount({
      subjectOwner: { id: "user-2", googleSubject: "subject-1" },
      emailOwner: { id: "user-2", googleSubject: "subject-1" },
      currentSessionUserId: null,
    }),
    { type: "use", userId: "user-2" },
  );
  assert.deepEqual(
    decideGoogleAccount({
      subjectOwner: null,
      emailOwner: { id: "user-1", googleSubject: "different-subject" },
      currentSessionUserId: "user-1",
    }),
    { type: "already-linked" },
  );
  assert.deepEqual(
    decideGoogleAccount({
      subjectOwner: null,
      emailOwner: null,
      currentSessionUserId: null,
    }),
    { type: "create" },
  );
});
