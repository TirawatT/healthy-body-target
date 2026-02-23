import WeightChart from "@/components/dashboard/WeightChart";
import WeightLogTable from "@/components/history/WeightLogTable";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = {
  title: "ประวัติน้ำหนัก | Healthy Body Target",
};

export default async function HistoryPage() {
  const supabase = await createClient();

  const [{ data: goal }, { data: logsData }] = await Promise.all([
    supabase
      .from("goals")
      .select("target_weight, current_weight")
      .eq("is_active", true)
      .single(),
    supabase
      .from("weight_logs")
      .select("id, logged_date, weight, note")
      .order("logged_date", { ascending: false }),
  ]);

  if (!goal) {
    redirect("/goal/setup");
  }

  const logs = logsData ?? [];
  const logsAsc = [...logs].reverse(); // สำหรับ chart

  // Stats
  const weights = logs.map((l) => l.weight);
  const minWeight = weights.length ? Math.min(...weights) : null;
  const maxWeight = weights.length ? Math.max(...weights) : null;
  const avgWeight = weights.length
    ? Math.round((weights.reduce((a, b) => a + b, 0) / weights.length) * 10) /
      10
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            ประวัติน้ำหนัก 📋
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            บันทึกทั้งหมด {logs.length} รายการ
          </p>
        </div>
        <Link
          href="/log"
          className="shrink-0 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
        >
          + บันทึกวันนี้
        </Link>
      </div>

      {/* Summary Stats */}
      {weights.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm text-center">
            <p className="text-xs font-medium text-gray-400">สูงสุด</p>
            <p className="mt-1 text-xl font-bold text-orange-600">
              {maxWeight}
            </p>
            <p className="text-xs text-gray-400">กก.</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm text-center">
            <p className="text-xs font-medium text-gray-400">เฉลี่ย</p>
            <p className="mt-1 text-xl font-bold text-gray-700">{avgWeight}</p>
            <p className="text-xs text-gray-400">กก.</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm text-center">
            <p className="text-xs font-medium text-gray-400">ต่ำสุด</p>
            <p className="mt-1 text-xl font-bold text-emerald-600">
              {minWeight}
            </p>
            <p className="text-xs text-gray-400">กก.</p>
          </div>
        </div>
      )}

      {/* Chart */}
      {logsAsc.length > 0 && (
        <WeightChart
          logs={logsAsc}
          targetWeight={goal.target_weight}
          startWeight={goal.current_weight}
        />
      )}

      {/* Table */}
      <WeightLogTable logs={logs} targetWeight={goal.target_weight} />
    </div>
  );
}
