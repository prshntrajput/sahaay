import { Metadata } from "next";
import PhoneOtpForm from "./phone-otp";
import OAuthButton from "./oauth-button";

export const metadata: Metadata = {
  title: "Sign In — Sahaay",
};

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-[36px] font-bold text-primary tracking-tight leading-none mb-2">
            Sahaay
          </h1>
          <p className="text-sm text-muted-foreground">सहाय — Together, every step of the way</p>
        </div>

        {/* Card */}
        <div className="bg-card rounded-2xl shadow-md border border-border p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-card-foreground mb-1">Welcome back</h2>
            <p className="text-sm text-muted-foreground">
              Sign in to continue supporting your child's journey.
            </p>
          </div>

          <PhoneOtpForm />

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-3 text-muted-foreground font-semibold tracking-wider">or</span>
            </div>
          </div>

          <OAuthButton />

          <p className="text-xs text-center text-muted-foreground leading-relaxed">
            By signing in, you agree to our{" "}
            <a href="/privacy" className="text-primary font-medium hover:underline">
              Privacy Policy
            </a>{" "}
            and{" "}
            <a href="/terms" className="text-primary font-medium hover:underline">
              Terms of Service
            </a>
            . Children&apos;s data is protected under DPDP Act 2023.
          </p>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          New to Sahaay?{" "}
          <a href="/onboarding" className="text-primary font-semibold hover:underline">
            Create an account
          </a>
        </p>
      </div>
    </div>
  );
}
