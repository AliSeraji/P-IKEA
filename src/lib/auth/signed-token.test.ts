import { describe, expect, it } from "vitest";
import {
  createSignedToken,
  verifySignedToken,
  type SessionTokenPayload,
} from "./signed-token";

const SECRET = "test-secret-that-is-long-enough-123456";
const payload: SessionTokenPayload = {
  typ: "session",
  sid: "s",
  uid: "u",
  role: "customer",
  exp: 2_000,
};

describe("signed tokens", () => {
  it("round-trips a valid token", () => {
    const token = createSignedToken(payload, SECRET);
    expect(verifySignedToken(token, "session", SECRET, 1_000)).toEqual(payload);
  });

  it("rejects expired tokens", () => {
    expect(
      verifySignedToken(
        createSignedToken(payload, SECRET),
        "session",
        SECRET,
        2_000,
      ),
    ).toBeNull();
  });

  it("rejects a different secret, type or a tampered payload", () => {
    const token = createSignedToken(payload, SECRET);
    expect(verifySignedToken(token, "session", `${SECRET}x`, 1_000)).toBeNull();
    expect(verifySignedToken(token, "auth_flow", SECRET, 1_000)).toBeNull();

    const forged = Buffer.from(
      JSON.stringify({ ...payload, role: "admin" }),
    ).toString("base64url");
    expect(
      verifySignedToken(
        `${forged}.${token.split(".")[1]}`,
        "session",
        SECRET,
        1_000,
      ),
    ).toBeNull();
  });

  it("rejects missing or malformed input", () => {
    expect(verifySignedToken(undefined, "session", SECRET)).toBeNull();
    expect(verifySignedToken("a.b.c", "session", SECRET)).toBeNull();
    expect(
      verifySignedToken(
        createSignedToken(payload, SECRET),
        "session",
        undefined,
        1_000,
      ),
    ).toBeNull();
  });
});
