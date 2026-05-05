"use client";

import { useState } from "react";
import { getSupabaseClient } from "@/lib/auth/supabase-client";
import { Icon } from "@/components/ui/icon";

type Step = "phone" | "otp";

export default function PhoneOtpForm() {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const supabase = getSupabaseClient();

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formatted = phone.startsWith("+91") ? phone : `+91${phone}`;
    const { error } = await supabase.auth.signInWithOtp({ phone: formatted });

    setLoading(false);
    if (error) { setError(error.message); return; }
    setPhone(formatted);
    setStep("otp");
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.verifyOtp({ phone, token: otp, type: "sms" });

    setLoading(false);
    if (error) { setError(error.message); return; }
    window.location.href = "/";
  }

  if (step === "otp") {
    return (
      <form onSubmit={verifyOtp} className="space-y-4">
        <div className="flex items-center gap-3 p-3 bg-secondary/10 rounded-xl">
          <Icon name="send" className="text-secondary" />
          <p className="text-sm text-secondary">
            OTP sent to <strong>{phone}</strong>
          </p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="otp" className="text-sm font-semibold text-foreground">
            Enter OTP
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            pattern="\d{6}"
            maxLength={6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-2xl font-bold tracking-[0.4em] text-foreground text-center focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
            placeholder="· · · · · ·"
            aria-label="One-time password"
          />
        </div>
        {error && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-xl text-destructive text-sm">
            <Icon name="error" size={16} />
            {error}
          </div>
        )}
        <button
          type="submit"
          disabled={loading || otp.length < 6}
          className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click"
        >
          {loading ? "Verifying…" : "Verify & Sign In"}
        </button>
        <button
          type="button"
          onClick={() => { setStep("phone"); setOtp(""); setError(""); }}
          className="w-full text-sm text-muted-foreground hover:text-primary font-medium transition-colors"
        >
          ← Change number
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={sendOtp} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="phone" className="text-sm font-semibold text-foreground">
          Mobile number
        </label>
        <div className="flex gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-input bg-muted px-3 py-3 text-sm font-semibold text-foreground shrink-0">
            <span className="text-base">🇮🇳</span>
            <span>+91</span>
          </div>
          <input
            id="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            className="flex-1 rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
            placeholder="9876543210"
            maxLength={10}
            aria-label="Mobile number"
          />
        </div>
      </div>
      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-xl text-destructive text-sm">
          <Icon name="error" size={16} />
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={loading || phone.length < 10}
        className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click"
      >
        {loading ? "Sending OTP…" : "Send OTP"}
      </button>
    </form>
  );
}
