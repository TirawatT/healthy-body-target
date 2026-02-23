interface StreakCardProps {
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
  loggedToday: boolean;
}

function StreakFlame({ count }: { count: number }) {
  if (count === 0) return <span className="text-4xl">💤</span>;
  if (count >= 30) return <span className="text-4xl">🔥</span>;
  if (count >= 7) return <span className="text-4xl">⚡</span>;
  return <span className="text-4xl">🌱</span>;
}

export default function StreakCard({
  currentStreak,
  longestStreak,
  totalDays,
  loggedToday,
}: StreakCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">
      <p className="mb-3 text-sm font-medium text-gray-700">Streak 🔥</p>

      <div className="flex items-center gap-4">
        {/* Streak count */}
        <div className="flex flex-col items-center">
          <StreakFlame count={currentStreak} />
          <p className="mt-1 text-3xl font-bold text-gray-900">
            {currentStreak}
          </p>
          <p className="text-xs text-gray-400">วันติดต่อกัน</p>
        </div>

        <div className="flex-1 space-y-2">
          {/* Today status */}
          <div
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              loggedToday
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            <span>{loggedToday ? "✅" : "⏳"}</span>
            <span className="font-medium">
              {loggedToday ? "บันทึกวันนี้แล้ว" : "ยังไม่ได้บันทึกวันนี้"}
            </span>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-gray-50 px-3 py-2 text-center">
              <p className="text-base font-bold text-gray-800">
                {longestStreak}
              </p>
              <p className="text-xs text-gray-400">สูงสุด</p>
            </div>
            <div className="rounded-lg bg-gray-50 px-3 py-2 text-center">
              <p className="text-base font-bold text-gray-800">{totalDays}</p>
              <p className="text-xs text-gray-400">รวมทั้งหมด</p>
            </div>
          </div>
        </div>
      </div>

      {/* Streak message */}
      {currentStreak > 0 && (
        <p className="mt-3 text-xs text-gray-400 text-center">
          {currentStreak >= 30
            ? "🏆 ยอดเยี่ยมมาก! 30 วันติดต่อกัน"
            : currentStreak >= 14
              ? "🎖️ เก่งมาก! ต่อเนื่อง 2 สัปดาห์ขึ้นไป"
              : currentStreak >= 7
                ? "⚡ ดีมาก! บันทึกครบ 1 สัปดาห์"
                : "🌱 เริ่มต้นดี! รักษา streak ไว้นะ"}
        </p>
      )}
    </div>
  );
}
