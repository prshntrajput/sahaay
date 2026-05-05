"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Users, User } from "lucide-react";

const NAV_ITEMS = [
  { href: "/therapist/schedule", Icon: CalendarDays, label: "Schedule" },
  { href: "/therapist/clients",  Icon: Users,        label: "Clients" },
  { href: "/therapist/profile",  Icon: User,         label: "Profile" },
];

export default function TherapistBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 bg-card/90 backdrop-blur border-t border-border"
      aria-label="Therapist navigation"
    >
      <div className="max-w-2xl mx-auto flex">
        {NAV_ITEMS.map(({ href, Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 transition-colors ${
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={20} aria-hidden="true" strokeWidth={active ? 2.5 : 1.75} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
