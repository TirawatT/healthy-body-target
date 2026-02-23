import LogoutButton from "@/components/auth/LogoutButton";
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
      {/* Navbar */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto max-w-4xl px-4">
          {/* Top row: logo + logout */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">🎯</span>
              <span className="font-bold text-gray-900 text-sm sm:text-base">
                Healthy Body Target
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden text-sm text-gray-500 lg:block truncate max-w-[200px]">
                {user.email}
              </span>
              <LogoutButton />
            </div>
          </div>
          {/* Nav links row — visible on all screens */}
          <nav className="flex items-center gap-1 pb-2 overflow-x-auto scrollbar-none">
            <Link
              href="/dashboard"
              className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
            >
              📊 Dashboard
            </Link>
            <Link
              href="/log"
              className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
            >
              ⚖️ บันทึกน้ำหนัก
            </Link>
            <Link
              href="/history"
              className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
            >
              📋 ประวัติ
            </Link>
            <Link
              href="/goal/setup"
              className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
            >
              🎯 เป้าหมาย
            </Link>
            <Link
              href="/profile/setup"
              className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
            >
              📌 โปรไฟล์
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}
