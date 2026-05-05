import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import TopAppBar from "@/components/domain/dashboard/top-app-bar";
import BottomNav from "@/components/domain/dashboard/bottom-nav";

export default async function ParentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let auth: Awaited<ReturnType<typeof requireRole>>;
  try {
    auth = await requireRole(["parent"]);
  } catch {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-background">
      <TopAppBar profile={auth.profile} />
      <main className="max-w-7xl mx-auto px-6 py-6 mb-32 md:mb-12">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
