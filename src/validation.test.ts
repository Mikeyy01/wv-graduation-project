import { describe, expect, it } from "vitest";
import { validateInquiry, emptyInquiry } from "./validation";
describe("Inquiry validation", () => {
  it("explains every missing required field without requiring private account access", () => {
    expect(validateInquiry(emptyInquiry, false)).toEqual({
      name: "Enter your name.",
      email: "Enter your email address so we can reply.",
      role: "Choose the option that best describes you.",
    });
  });
  it("accepts a simple inquiry without an optional link or message", () => {
    expect(
      validateInquiry(
        {
          ...emptyInquiry,
          name: "Test participant",
          email: "test@example.com",
          role: "Content creator",
        },
        false,
      ),
    ).toEqual({});
  });
  it("rejects invalid email and unsafe channel protocols", () => {
    const errors = validateInquiry(
      {
        ...emptyInquiry,
        name: "Test",
        email: "not-an-email",
        role: "Agency",
        channel: "javascript:alert(1)",
      },
      false,
    );
    expect(errors.email).toBeTruthy();
    expect(errors.channel).toBeTruthy();
  });
  it("requires availability only when requesting a call", () => {
    const v = {
      ...emptyInquiry,
      name: "Test",
      email: "test@example.com",
      role: "Creator manager",
    };
    expect(validateInquiry(v, true).availability).toBeTruthy();
    expect(
      validateInquiry({ ...v, availability: "Tuesday afternoon, CET" }, true),
    ).toEqual({});
  });
});
