"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSupabaseClient } from "@/lib/auth/supabase-client";
import { useRouter } from "next/navigation";
import type { Profile } from "@/lib/db/schema";
import { Bell, CircleUser } from "lucide-react";

const NAV_LINKS = [
  { href: "/children", label: "Home",      matchPrefix: "/children" },
  { href: "/sessions", label: "Sessions",  matchPrefix: "/sessions" },
  { href: "/discover", label: "Discover",  matchPrefix: "/discover" },
  { href: "/messages", label: "Messages",  matchPrefix: "/messages" },
];

export default function TopAppBar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await getSupabaseClient().auth.signOut();
    router.push("/sign-in");
  }

  return (
    <header
      className="bg-card border-b border-border shadow-sm sticky top-0 z-40"
      aria-label="Main header"
    >
      <div className="flex justify-between items-center w-full px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-8">
          <Link href="/children" className="text-2xl font-bold text-primary tracking-tight">
            Sahaay
          </Link>
          <nav className="hidden md:flex gap-1" aria-label="Primary navigation">
            {NAV_LINKS.map(({ href, label, matchPrefix }) => {
              const active = pathname === href || pathname.startsWith(matchPrefix + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  className={`px-3 py-2 rounded-lg text-sm transition-colors duration-200 ${
                    active
                      ? "text-primary font-semibold bg-primary/10"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/notifications"
            className="p-2 text-muted-foreground hover:bg-muted rounded-full transition-all active:scale-95"
            aria-label="Notifications"
          >
            <Bell size={20} aria-hidden="true" />
          </Link>

          <button
            onClick={signOut}
            className="flex items-center justify-center w-9 h-9 rounded-full bg-primary/10 text-primary text-sm font-semibold hover:bg-primary/20 transition-all active:scale-95"
            aria-label="Sign out"
            title={`Signed in as ${profile.fullName ?? "User"} — click to sign out`}
          >
            {profile.fullName?.[0]?.toUpperCase() ?? (
              <CircleUser size={16} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
