import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { validEmail } = require("../utils/validation");

describe("Email Validation", () => {
  it("should accept a valid CSPC email", () => {
    expect(validEmail("student@my.cspc.edu.ph")).toBe(true);
  });

  it("should accept an email with uppercase letters", () => {
    expect(validEmail("STUDENT@MY.CSPC.EDU.PH")).toBe(true);
  });

  it("should accept an email with leading spaces", () => {
    expect(validEmail(" student@my.cspc.edu.ph")).toBe(true);
  });

  it("should accept an email with trailing spaces", () => {
    expect(validEmail("student@my.cspc.edu.ph ")).toBe(true);
  });

  it("should reject a Gmail address", () => {
    expect(validEmail("student@gmail.com")).toBe(false);
  });

  it("should reject an email with an incorrect domain", () => {
    expect(validEmail("student@cspc.edu.ph")).toBe(false);
  });

  it("should reject an email without an @ symbol", () => {
    expect(validEmail("studentmy.cspc.edu.ph")).toBe(false);
  });

  it("should reject an empty string", () => {
    expect(validEmail("")).toBe(false);
  });

  it("should reject null", () => {
    expect(validEmail(null)).toBe(false);
  });

  it("should reject an email without a username", () => {
    expect(validEmail("@my.cspc.edu.ph")).toBe(false);
  });
});