"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface LogWeightFormProps {
  targetWeight?: number | null;
}

function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function LogWeightForm({ targetWeight }: LogWeightFormProps) {
  const router = useRouter();
  const todayStr = toLocalDateString(new Date());

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [weight, setWeight] = useState("");
  const [note, setNote] = useState("");
  const [existingLog, setExistingLog] = useState<{
    weight: number;
    note: string | null;
  } | null>(null);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // เมื่อเปลี่ยนวันที่ → fetch log ของวันนั้น
  useEffect(() => {
    async function fetchLog() {
      setFetching(true);
      setError(null);
      const supabase = createClient();
      const { data } = await supabase
        .from("weight_logs")
        .select("weight, note")
        .eq("logged_date", selectedDate)
        .single();
      setExistingLog(data ?? null);
      setWeight(data?.weight?.toString() ?? "");
      setNote(data?.note ?? "");
      setFetching(false);
    }
    fetchLog();
  }, [selectedDate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0 || w > 500) {
      setError("กรุณากรอกน้ำหนักให้ถูกต้อง");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setError("กรุณาเข้าสู่ระบบใหม่");
      setLoading(false);
      return;
    }

    const { error: upsertError } = await supabase.from("weight_logs").upsert(
      {
        user_id: user.id,
        weight: w,
        logged_date: selectedDate,
        note: note.trim() || null,
      },
      { onConflict: "user_id,logged_date" },
    );

    setLoading(false);

    if (upsertError) {
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  const w = parseFloat(weight);
  const diff =
    targetWeight && !isNaN(w) ? +(w - targetWeight).toFixed(2) : null;
  const isToday = selectedDate === todayStr;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Preview diff จาก target */}
      {diff !== null && !isNaN(w) && (
        <div
          className={`rounded-xl border px-5 py-3 text-sm ${
            diff > 0
              ? "border-orange-200 bg-orange-50 text-orange-700"
              : diff < 0
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {diff > 0
            ? `🔻 ยังต้องลดอีก ${diff} กก. ถึงเป้าหมาย`
            : diff < 0
              ? `🎉 ถึงเป้าหมายแล้ว! เกิน ${Math.abs(diff)} กก.`
              : "🎯 ถึงเป้าหมายพอดี!"}
        </div>
      )}

      {/* Date Picker */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          วันที่
        </label>
        <input
          type="date"
          value={selectedDate}
          max={todayStr}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
        {!isToday && (
          <p className="mt-1 text-xs text-amber-600">📅 กำลังบันทึกย้อนหลัง</p>
        )}
        {existingLog && (
          <p className="mt-1 text-xs text-blue-600">
            📋 มีข้อมูลของวันนี้แล้ว: {existingLog.weight} กก. —
            แก้ไขได้ด้านล่าง
          </p>
        )}
      </div>

      {/* Weight Input */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          น้ำหนัก (กก.)
        </label>
        <input
          type="number"
          required
          min="1"
          max="500"
          step="0.1"
          value={weight}
          disabled={fetching}
          onChange={(e) => {
            setWeight(e.target.value);
          }}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-50"
          placeholder="เช่น 74.2"
        />
      </div>

      {/* Note */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          บันทึกเพิ่มเติม{" "}
          <span className="font-normal text-gray-400">(ไม่บังคับ)</span>
        </label>
        <textarea
          value={note}
          disabled={fetching}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-50"
          placeholder="เช่น ออกกำลังกายวันนี้, กินเยอะหน่อย..."
        />
      </div>

      <button
        type="submit"
        disabled={loading || fetching}
        className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading
          ? "กำลังบันทึก..."
          : fetching
            ? "กำลังโหลด..."
            : existingLog
              ? "อัปเดตน้ำหนัก"
              : "บันทึกน้ำหนัก"}
      </button>
    </form>
  );
}
