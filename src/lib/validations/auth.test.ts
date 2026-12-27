import { describe, it, expect } from "vitest";
import { loginSchema, signupSchema, getSafeRedirectUrl } from "./auth";

describe("Authentication Validation Schemas", () => {
  describe("loginSchema", () => {
    it("accepts valid email and password", () => {
      const result = loginSchema.safeParse({
        email: "student@university.edu",
        password: "securepassword123",
      });
      expect(result.success).toBe(true);
    });

    it("rejects malformed email addresses", () => {
      const result = loginSchema.safeParse({
        email: "not-an-email",
        password: "password123",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors["email"]).toBeDefined();
      }
    });

    it("rejects passwords shorter than 6 characters", () => {
      const result = loginSchema.safeParse({
        email: "student@university.edu",
        password: "123",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors["password"]).toBeDefined();
      }
    });
  });

  describe("signupSchema", () => {
    it("accepts valid student registration payloads", () => {
      const result = signupSchema.safeParse({
        username: "algo_coder-99",
        email: "student@university.edu",
        password: "strongpassword2026",
        fullName: "Alex Chen",
      });
      expect(result.success).toBe(true);
    });

    it("enforces username character and length constraints", () => {
      // Too short
      expect(
        signupSchema.safeParse({
          username: "ab",
          email: "student@university.edu",
          password: "strongpassword2026",
        }).success
      ).toBe(false);

      // Illegal characters (spaces, special punctuation)
      expect(
        signupSchema.safeParse({
          username: "bad username!",
          email: "student@university.edu",
          password: "strongpassword2026",
        }).success
      ).toBe(false);
    });

    it("requires passwords to be at least 8 characters for signup", () => {
      const result = signupSchema.safeParse({
        username: "validuser",
        email: "student@university.edu",
        password: "short7",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("Open Redirect Protection (getSafeRedirectUrl)", () => {
    it("permits safe internal relative paths and preserves query params and hashes", () => {
      expect(getSafeRedirectUrl("/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("/sheets/blind-75")).toBe("/sheets/blind-75");
      expect(getSafeRedirectUrl("/problems?topic=Arrays&diff=easy#list")).toBe(
        "/problems?topic=Arrays&diff=easy#list"
      );
      expect(getSafeRedirectUrl("/problems/two-sum?next=%2Frevision")).toBe(
        "/problems/two-sum?next=%2Frevision"
      );
    });

    it("neutralizes protocol-relative external URLs", () => {
      expect(getSafeRedirectUrl("//evil.example", "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("//malicious.com/steal-session", "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("///evil.example", "/dashboard")).toBe("/dashboard");
    });

    it("neutralizes backslashes and encoded backslashes", () => {
      expect(getSafeRedirectUrl("/\\evil.example", "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("\\\\evil.example", "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("/%5cevil.example", "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("/%5Cevil.example", "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("/%255cevil.example", "/dashboard")).toBe("/dashboard");
    });

    it("neutralizes control characters and header injection attempts", () => {
      expect(getSafeRedirectUrl("/dashboard\r\nLocation: https://evil.example", "/dashboard")).toBe(
        "/dashboard"
      );
      expect(getSafeRedirectUrl("/\tevil.example", "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("/dashboard\u0000evil", "/dashboard")).toBe("/dashboard");
    });

    it("neutralizes absolute external URLs", () => {
      expect(getSafeRedirectUrl("https://evil.example/login", "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("http://evil.example", "/dashboard")).toBe("/dashboard");
    });

    it("neutralizes javascript:, data:, and malformed redirect inputs", () => {
      expect(getSafeRedirectUrl("javascript:alert(document.cookie)", "/dashboard")).toBe(
        "/dashboard"
      );
      expect(getSafeRedirectUrl("data:text/html,<script>alert(1)</script>", "/dashboard")).toBe(
        "/dashboard"
      );
      expect(getSafeRedirectUrl("/%E0%A4%A", "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("dashboard", "/dashboard")).toBe("/dashboard");
    });

    it("falls back gracefully when target is empty, whitespace, or null", () => {
      expect(getSafeRedirectUrl(null, "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl(undefined, "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("", "/dashboard")).toBe("/dashboard");
      expect(getSafeRedirectUrl("   ", "/dashboard")).toBe("/dashboard");
    });
  });
});
