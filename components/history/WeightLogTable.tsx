"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface WeightLog {
  id: string;
  logged_date: string;
  weight: number;
  note: string | null;
}

interface WeightLogTableProps {
  logs: WeightLog[];
  targetWeight: number;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("th-TH", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function WeightLogTable({
  logs: initialLogs,
  targetWeight,
}: WeightLogTableProps) {
  const router = useRouter();
  const [logs, setLogs] = useState(initialLogs);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWeight, setEditWeight] = useState("");
  const [editNote, setEditNote] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startEdit(log: WeightLog) {
    setEditingId(log.id);
    setEditWeight(log.weight.toString());
    setEditNote(log.note ?? "");
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditWeight("");
    setEditNote("");
    setError(null);
  }

  async function saveEdit(id: string) {
    const w = parseFloat(editWeight);
    if (isNaN(w) || w <= 0 || w > 500) {
      setError("กรุณากรอกน้ำหนักให้ถูกต้อง");
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("weight_logs")
      .update({ weight: w, note: editNote.trim() || null })
      .eq("id", id);

    setSaving(false);

    if (updateError) {
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่");
      return;
    }

    setLogs((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, weight: w, note: editNote.trim() || null } : l,
      ),
    );
    setEditingId(null);
    router.refresh();
  }

  async function deleteLog(id: string) {
    setDeletingId(id);
    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from("weight_logs")
      .delete()
      .eq("id", id);

    setDeletingId(null);

    if (deleteError) {
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่");
      return;
    }

    setLogs((prev) => prev.filter((l) => l.id !== id));
    router.refresh();
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
        <div className="mb-3 text-5xl">📋</div>
        <p className="font-medium text-gray-500">ยังไม่มีประวัติการบันทึก</p>
        <p className="mt-1 text-sm text-gray-400">
          เริ่มบันทึกน้ำหนักรายวันเพื่อดูประวัติ
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Desktop table */}
      <div className="hidden sm:block overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                วันที่
              </th>
              <th className="px-4 py-3 text-center font-medium text-gray-500">
                น้ำหนัก
              </th>
              <th className="px-4 py-3 text-center font-medium text-gray-500">
                vs เป้าหมาย
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                บันทึก
              </th>
              <th className="px-4 py-3 text-center font-medium text-gray-500">
                จัดการ
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logs.map((log) => {
              const diff = +(log.weight - targetWeight).toFixed(2);
              const isEditing = editingId === log.id;
              return (
                <tr
                  key={log.id}
                  className={isEditing ? "bg-emerald-50" : "hover:bg-gray-50"}
                >
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                    {formatDate(log.logged_date)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {isEditing ? (
                      <input
                        type="number"
                        min="1"
                        max="500"
                        step="0.1"
                        value={editWeight}
                        onChange={(e) => setEditWeight(e.target.value)}
                        className="w-24 rounded-lg border border-emerald-400 px-2 py-1 text-center text-sm outline-none focus:ring-2 focus:ring-emerald-100"
                        autoFocus
                      />
                    ) : (
                      <span className="font-semibold text-gray-800">
                        {log.weight} กก.
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        diff > 0
                          ? "bg-orange-100 text-orange-700"
                          : diff < 0
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {diff > 0 ? `+${diff}` : diff} กก.
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 max-w-[200px]">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder="บันทึก (ไม่บังคับ)"
                        className="w-full rounded-lg border border-emerald-400 px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-emerald-100"
                      />
                    ) : (
                      <span className="truncate block">{log.note || "—"}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => saveEdit(log.id)}
                            disabled={saving}
                            className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-medium text-white transition hover:bg-emerald-600 disabled:opacity-60"
                          >
                            {saving ? "..." : "บันทึก"}
                          </button>
                          <button
                            onClick={cancelEdit}
                            disabled={saving}
                            className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-100"
                          >
                            ยกเลิก
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEdit(log)}
                            className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            ✏️ แก้ไข
                          </button>
                          <button
                            onClick={() => deleteLog(log.id)}
                            disabled={deletingId === log.id}
                            className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                          >
                            {deletingId === log.id ? "..." : "🗑️ ลบ"}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-2 sm:hidden">
        {logs.map((log) => {
          const diff = +(log.weight - targetWeight).toFixed(2);
          const isEditing = editingId === log.id;
          return (
            <div
              key={log.id}
              className={`rounded-xl border bg-white p-4 shadow-sm ${isEditing ? "border-emerald-400" : "border-gray-200"}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-gray-400">
                    {formatDate(log.logged_date)}
                  </p>
                  {isEditing ? (
                    <input
                      type="number"
                      min="1"
                      max="500"
                      step="0.1"
                      value={editWeight}
                      onChange={(e) => setEditWeight(e.target.value)}
                      className="mt-1 w-32 rounded-lg border border-emerald-400 px-2 py-1 text-lg font-bold outline-none focus:ring-2 focus:ring-emerald-100"
                      autoFocus
                    />
                  ) : (
                    <p className="mt-0.5 text-xl font-bold text-gray-800">
                      {log.weight} กก.
                    </p>
                  )}
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    diff > 0
                      ? "bg-orange-100 text-orange-700"
                      : diff < 0
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {diff > 0 ? `+${diff}` : diff} กก.
                </span>
              </div>

              {isEditing ? (
                <input
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="บันทึก (ไม่บังคับ)"
                  className="mt-2 w-full rounded-lg border border-emerald-400 px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-emerald-100"
                />
              ) : (
                log.note && (
                  <p className="mt-1 text-sm text-gray-400">{log.note}</p>
                )
              )}

              <div className="mt-3 flex gap-2">
                {isEditing ? (
                  <>
                    <button
                      onClick={() => saveEdit(log.id)}
                      disabled={saving}
                      className="flex-1 rounded-lg bg-emerald-500 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:opacity-60"
                    >
                      {saving ? "กำลังบันทึก..." : "บันทึก"}
                    </button>
                    <button
                      onClick={cancelEdit}
                      disabled={saving}
                      className="flex-1 rounded-lg border border-gray-300 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                    >
                      ยกเลิก
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEdit(log)}
                      className="flex-1 rounded-lg border border-gray-300 py-1.5 text-sm font-medium text-gray-600 transition hover:border-emerald-400 hover:bg-emerald-50"
                    >
                      ✏️ แก้ไข
                    </button>
                    <button
                      onClick={() => deleteLog(log.id)}
                      disabled={deletingId === log.id}
                      className="flex-1 rounded-lg border border-gray-300 py-1.5 text-sm font-medium text-gray-600 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                    >
                      {deletingId === log.id ? "กำลังลบ..." : "🗑️ ลบ"}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
