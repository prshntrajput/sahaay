import { describe, it, expect } from "vitest";
import { CreateChildSchema } from "@/lib/validation/children";
import { RequestSessionSchema } from "@/lib/validation/sessions";
import { SignInWithPhoneSchema } from "@/lib/validation/auth";

describe("CreateChildSchema", () => {
  it("accepts valid input", () => {
    expect(() =>
      CreateChildSchema.parse({
        fullName: "Arjun Sharma",
        dateOfBirth: "2019-04-15",
        gender: "male",
        primaryConditions: ["autism"],
      })
    ).not.toThrow();
  });

  it("rejects short name", () => {
    expect(() =>
      CreateChildSchema.parse({ fullName: "A", dateOfBirth: "2019-04-15" })
    ).toThrow();
  });
});

describe("RequestSessionSchema", () => {
  it("accepts valid session request", () => {
    expect(() =>
      RequestSessionSchema.parse({
        childId: "550e8400-e29b-41d4-a716-446655440000",
        therapistId: "550e8400-e29b-41d4-a716-446655440001",
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
        sessionType: "therapy",
      })
    ).not.toThrow();
  });
});

describe("SignInWithPhoneSchema", () => {
  it("accepts valid Indian number", () => {
    expect(() =>
      SignInWithPhoneSchema.parse({ phone: "+919876543210" })
    ).not.toThrow();
  });

  it("rejects invalid number", () => {
    expect(() =>
      SignInWithPhoneSchema.parse({ phone: "9876543210" })
    ).toThrow();
  });
});
