import { z } from "zod";

export const phoneSchema = z.string().regex(/^\+91[6-9]\d{9}$/, {
  message: "Enter a valid Indian mobile number (+91XXXXXXXXXX)",
});

export const otpSchema = z.string().length(6, "OTP must be 6 digits").regex(/^\d+$/);

export const emailSchema = z.string().email("Enter a valid email address");

export const SignInWithPhoneSchema = z.object({
  phone: phoneSchema,
});

export const VerifyOtpSchema = z.object({
  phone: phoneSchema,
  token: otpSchema,
});

export const SignInWithEmailSchema = z.object({
  email: emailSchema,
});
