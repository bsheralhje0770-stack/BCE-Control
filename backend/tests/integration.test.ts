import { describe, test, expect } from "bun:test";
import { api, authenticatedApi, signUpTestUser, expectStatus } from "./helpers";

describe("API Integration Tests", () => {
  let authToken: string;
  let testUserId: string;

  test("Sign up test user", async () => {
    const { token, user } = await signUpTestUser();
    authToken = token;
    testUserId = user.id;
    expect(authToken).toBeDefined();
    expect(testUserId).toBeDefined();
  });

  test("GET /api/users/me - Get current user profile (authenticated)", async () => {
    const res = await authenticatedApi("/api/users/me", authToken);
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.user).toBeDefined();
    expect(data.user.id).toBe(testUserId);
    expect(data.user.email).toBeDefined();
  });

  test("GET /api/users/me - Unauthorized without token", async () => {
    const res = await api("/api/users/me");
    await expectStatus(res, 401);
  });

  test("GET /api/users/sessions - List active sessions (authenticated)", async () => {
    const res = await authenticatedApi("/api/users/sessions", authToken);
    await expectStatus(res, 200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
  });

  test("GET /api/users/sessions - Unauthorized without token", async () => {
    const res = await api("/api/users/sessions");
    await expectStatus(res, 401);
  });

  test("GET /api/users/accounts - Get linked OAuth accounts (authenticated)", async () => {
    const res = await authenticatedApi("/api/users/accounts", authToken);
    await expectStatus(res, 200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
  });

  test("GET /api/users/accounts - Unauthorized without token", async () => {
    const res = await api("/api/users/accounts");
    await expectStatus(res, 401);
  });
});
