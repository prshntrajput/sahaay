import Link from "next/link";
import { requireRole } from "@/lib/auth/guards";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["admin"]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 bg-card border-b border-border shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-6">
          <span className="text-primary font-bold text-lg">Sahaay</span>
          <span className="text-xs text-muted-foreground bg-destructive/10 text-destructive px-2 py-0.5 rounded-full font-medium">
            Admin
          </span>
          <nav className="flex items-center gap-1 ml-4">
            <Link
              href="/admin/therapists"
              className="text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-muted transition-colors text-foreground"
            >
              Therapists
            </Link>
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
