"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarDays, Search, MessageCircle, Bell } from "lucide-react";

const ITEMS = [
  { href: "/children",      Icon: Home,          label: "Home" },
  { href: "/sessions",      Icon: CalendarDays,  label: "Sessions" },
  { href: "/discover",      Icon: Search,        label: "Discover" },
  { href: "/messages",      Icon: MessageCircle, label: "Messages" },
  { href: "/notifications", Icon: Bell,          label: "Inbox" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 w-full bg-card/95 backdrop-blur-md z-50 border-t border-border flex justify-around items-center px-2 pt-2"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      aria-label="Mobile navigation"
    >
      {ITEMS.map(({ href, Icon, label }) => {
        const active =
          href === "/children"
            ? pathname === "/children" || pathname.startsWith("/children/")
            : pathname === href || pathname.startsWith(href + "/");

        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl transition-all min-w-[56px] ${
              active ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={22} aria-hidden="true" strokeWidth={active ? 2.5 : 1.75} />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
