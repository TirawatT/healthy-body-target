import LogoutButton from "@/components/auth/LogoutButton";
import { BottomNav, MobileMenu, TopNav } from "@/components/layout/NavBar";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          {/* Left: Hamburger (mobile only) + Logo */}
          <div className="flex items-center gap-2">
            <MobileMenu />
            <Link href="/dashboard" className="flex items-center gap-2">
              <span className="text-xl"></span>
              <span className="font-bold text-gray-900 text-sm sm:text-base">
                Healthy Body Target
              </span>
            </Link>
          </div>

          {/* Desktop nav links  hidden on mobile */}
          <TopNav />

          {/* Right: email + logout */}
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-gray-400 lg:block truncate max-w-[180px]">
              {user.email}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-6 pb-24 sm:py-8 sm:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
