"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/auth/supabase-client";
import { Icon } from "@/components/ui/icon";

function VerifyForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const p = searchParams.get("phone");
    if (p) setPhone(decodeURIComponent(p));
  }, [searchParams]);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!phone) { setError("Phone number missing. Please sign in again."); return; }
    setError("");
    setLoading(true);

    const { error } = await getSupabaseClient().auth.verifyOtp({
      phone,
      token: otp,
      type: "sms",
    });

    setLoading(false);
    if (error) { setError(error.message); return; }
    router.replace("/");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm bg-card rounded-2xl shadow-md border border-border p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-primary mb-1">Sahaay</h1>
          <h2 className="text-xl font-semibold text-card-foreground mb-1">Verify your number</h2>
          {phone && (
            <p className="text-sm text-muted-foreground">
              Enter the OTP sent to <strong>{phone}</strong>
            </p>
          )}
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="otp" className="text-sm font-semibold text-foreground">
              One-time password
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
              autoFocus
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
            {loading ? "Verifying…" : "Verify & Continue"}
          </button>

          <a
            href="/sign-in"
            className="block w-full text-sm text-muted-foreground hover:text-primary font-medium text-center transition-colors"
          >
            ← Back to sign in
          </a>
        </form>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Icon name="refresh" className="animate-spin text-primary" /></div>}>
      <VerifyForm />
    </Suspense>
  );
}
