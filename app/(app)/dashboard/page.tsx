import BMICard from "@/components/dashboard/BMICard";
import ProgressBar from "@/components/dashboard/ProgressBar";
import StreakCard from "@/components/dashboard/StreakCard";
import WeightChart from "@/components/dashboard/WeightChart";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export const metadata = {
  title: "Dashboard | Healthy Body Target",
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const today = new Date().toISOString().split("T")[0];

  const [
    {
      data: { user },
    },
    { data: goal },
    { data: logsData },
    { data: profile },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("goals")
      .select("current_weight, target_weight, target_date, created_at")
      .eq("is_active", true)
      .single(),
    supabase
      .from("weight_logs")
      .select("weight, logged_date")
      .order("logged_date", { ascending: true }),
    supabase.from("profiles").select("gender, height_cm").single(),
  ]);

  const logs = logsData ?? [];
  const latestLog = logs.length > 0 ? logs[logs.length - 1] : null;

  // คำนวณ Streak
  const loggedDates = new Set(logs.map((l) => l.logged_date));
  const loggedToday = loggedDates.has(today);

  function calcStreak(dates: Set<string>) {
    let streak = 0;
    const d = new Date();
    // ถ้าวันนี้ยังไม่บันทึก → เริ่มนับจากเมื่อวาน
    if (!dates.has(today)) d.setDate(d.getDate() - 1);
    while (true) {
      const key = d.toISOString().split("T")[0];
      if (!dates.has(key)) break;
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function calcLongestStreak(dates: Set<string>) {
    if (dates.size === 0) return 0;
    const sorted = [...dates].sort();
    let longest = 1,
      current = 1;
    for (let i = 1; i < sorted.length; i++) {
      const prev = new Date(sorted[i - 1]);
      const curr = new Date(sorted[i]);
      const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
      if (diff === 1) {
        current++;
        longest = Math.max(longest, current);
      } else current = 1;
    }
    return longest;
  }

  const currentStreak = calcStreak(loggedDates);
  const longestStreak = calcLongestStreak(loggedDates);

  const daysLeft = goal
    ? Math.ceil(
        (new Date(goal.target_date).getTime() - new Date().getTime()) /
          (1000 * 60 * 60 * 24),
      )
    : null;
  const diff = goal
    ? +(goal.current_weight - goal.target_weight).toFixed(2)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Dashboard 📊
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-gray-500 truncate max-w-[200px] sm:max-w-none">
            {user?.email}
          </p>
        </div>
        <Link
          href="/goal/setup"
          className="shrink-0 rounded-lg border border-gray-300 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-gray-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
        >
          {goal ? "✏️ แก้ไข" : "🎯 ตั้งเป้าหมาย"}
        </Link>
      </div>

      {!goal ? (
        /* ยังไม่มี goal */
        <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50 p-12 text-center">
          <div className="mb-3 text-5xl">🎯</div>
          <p className="text-lg font-semibold text-emerald-800">
            ยังไม่มีเป้าหมาย
          </p>
          <p className="mt-1 text-sm text-emerald-600">
            เริ่มต้นโดยการตั้งเป้าหมายน้ำหนักของคุณ
          </p>
          <Link
            href="/goal/setup"
            className="mt-4 inline-block rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            ตั้งเป้าหมายเลย
          </Link>
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-500">น้ำหนักล่าสุด</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {latestLog ? latestLog.weight : goal.current_weight}
                <span className="ml-1 text-base font-normal text-gray-400">
                  กก.
                </span>
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {latestLog
                  ? latestLog.logged_date === today
                    ? "บันทึกวันนี้แล้ว ✅"
                    : `บันทึกล่าสุด ${new Date(latestLog.logged_date).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}`
                  : "น้ำหนักเริ่มต้น"}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:p-6 shadow-sm">
              <p className="text-sm font-medium text-emerald-700">เป้าหมาย</p>
              <p className="mt-2 text-3xl font-bold text-emerald-800">
                {goal.target_weight}
                <span className="ml-1 text-base font-normal text-emerald-500">
                  กก.
                </span>
              </p>
              {diff !== null && (
                <p className="mt-1 text-xs text-emerald-600">
                  {diff > 0
                    ? `ลด ${diff} กก.`
                    : diff < 0
                      ? `เพิ่ม ${Math.abs(diff)} กก.`
                      : "คงเดิม"}
                </p>
              )}
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-500">เหลือเวลา</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {daysLeft && daysLeft > 0 ? daysLeft : 0}
                <span className="ml-1 text-base font-normal text-gray-400">
                  วัน
                </span>
              </p>
              <p className="mt-1 text-xs text-gray-400">
                ถึง{" "}
                {new Date(goal.target_date).toLocaleDateString("th-TH", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <ProgressBar
            startWeight={goal.current_weight}
            currentWeight={latestLog?.weight ?? goal.current_weight}
            targetWeight={goal.target_weight}
          />

          {/* Streak */}
          <StreakCard
            currentStreak={currentStreak}
            longestStreak={longestStreak}
            totalDays={logs.length}
            loggedToday={loggedToday}
          />

          {/* Log Today CTA */}
          {latestLog?.logged_date !== today && (
            <Link
              href="/log"
              className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-4 transition hover:bg-emerald-100"
            >
              <div>
                <p className="font-semibold text-emerald-800">
                  บันทึกน้ำหนักวันนี้ ⚖️
                </p>
                <p className="text-sm text-emerald-600">
                  ยังไม่ได้บันทึกน้ำหนักวันนี้
                </p>
              </div>
              <span className="text-emerald-500">→</span>
            </Link>
          )}

          {/* BMI Card */}
          {profile && (
            <BMICard
              weight={latestLog?.weight ?? goal.current_weight}
              heightCm={profile.height_cm}
              gender={profile.gender}
            />
          )}
          {!profile && (
            <Link
              href="/profile/setup"
              className="flex items-center justify-between rounded-xl border border-dashed border-purple-300 bg-purple-50 px-6 py-4 transition hover:bg-purple-100"
            >
              <div>
                <p className="font-semibold text-purple-800">คำนวณ BMI 📏</p>
                <p className="text-sm text-purple-600">
                  ระบุเพศและส่วนสูงเพื่อดูค่า BMI
                </p>
              </div>
              <span className="text-purple-400">→</span>
            </Link>
          )}

          {/* Weight Chart */}
          <WeightChart
            logs={logs}
            targetWeight={goal.target_weight}
            startWeight={goal.current_weight}
          />
        </>
      )}
    </div>
  );
}
