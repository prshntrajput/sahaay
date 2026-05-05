import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/guards";
import Link from "next/link";

export default async function RootPage() {
  const { user, profile } = await getCurrentUser();

  // Redirect authenticated users to their dashboard
  if (user && profile) {
    if (!profile.onboardedAt) redirect("/onboarding");
    if (profile.role === "parent") redirect("/children");
    if (profile.role === "therapist" || profile.role === "doctor" || profile.role === "special_educator") {
      redirect("/therapist/schedule");
    }
    if (profile.role === "admin") redirect("/admin/therapists");
  }

  // Marketing home for unauthenticated visitors
  return (
    <main className="min-h-screen bg-gradient-to-b from-accent to-background">
      <header className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-primary font-bold text-xl">Sahaay</span>
          <span className="text-muted-foreground text-sm">सहाय</span>
        </div>
        <Link
          href="/sign-in"
          className="text-sm font-medium px-4 py-2 rounded-lg bg-primary text-primary-foreground"
        >
          Sign in
        </Link>
      </header>

      <section className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
          Care for your child,{" "}
          <span className="text-primary">without the fragmentation</span>
        </h1>
        <p className="max-w-xl mx-auto text-lg text-muted-foreground">
          Sahaay unifies therapy, medical consultation, progress tracking, and
          AI-assisted guidance for families of children with special needs.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link
            href="/sign-in"
            className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium"
          >
            Get started — it&apos;s free
          </Link>
          <Link
            href="#how-it-works"
            className="px-6 py-3 rounded-xl border font-medium hover:bg-muted transition-colors"
          >
            How it works
          </Link>
        </div>
      </section>

      <section
        id="how-it-works"
        className="max-w-5xl mx-auto px-4 py-16 grid sm:grid-cols-3 gap-6"
      >
        {[
          {
            icon: "🧩",
            title: "Unified care record",
            body: "Therapists, doctors, and parents share one longitudinal record — no more siloed notes.",
          },
          {
            icon: "📈",
            title: "Evidence-based progress",
            body: "Track mood, milestones, and behaviours daily. See trends over weeks and months.",
          },
          {
            icon: "🤝",
            title: "AI guidance, any time",
            body: "Saathi helps with daily challenges — grounded in your child's own data and clinical evidence.",
          },
        ].map((feature) => (
          <div key={feature.title} className="rounded-2xl border bg-background p-6 space-y-3">
            <span className="text-3xl" role="img" aria-label="">
              {feature.icon}
            </span>
            <h3 className="font-semibold">{feature.title}</h3>
            <p className="text-sm text-muted-foreground">{feature.body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
