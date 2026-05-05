"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Users,
  Calendar,
  MessageSquare,
  TrendingUp,
  Search,
  Bell,
  Bot,
  Settings,
  LogOut,
} from "lucide-react";
import type { Profile } from "@/lib/db/schema";
import { cn } from "@/lib/utils/cn";
import { getSupabaseClient } from "@/lib/auth/supabase-client";
import { useRouter } from "next/navigation";

const NAV_ITEMS = [
  { href: "/children", label: "My Children", icon: Users },
  { href: "/discover", label: "Find Therapist", icon: Search },
  { href: "/sessions", label: "Sessions", icon: Calendar },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/saathi", label: "Saathi AI", icon: Bot },
  { href: "/notifications", label: "Notifications", icon: Bell },
];

export default function ParentNav({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await getSupabaseClient().auth.signOut();
    router.push("/sign-in");
  }

  return (
    <nav
      className="w-64 flex flex-col bg-background border-r shrink-0"
      aria-label="Main navigation"
    >
      <div className="p-4 border-b">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-primary font-bold text-lg">Sahaay</span>
          <span className="text-xs text-muted-foreground">सहाय</span>
        </Link>
      </div>

      <div className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname.startsWith(href)
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            aria-current={pathname.startsWith(href) ? "page" : undefined}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {label}
          </Link>
        ))}
      </div>

      <div className="p-3 border-t space-y-1">
        <div className="px-3 py-2 text-xs text-muted-foreground truncate">
          {profile.fullName ?? "User"}
        </div>
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          Settings
        </Link>
        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </nav>
  );
}
