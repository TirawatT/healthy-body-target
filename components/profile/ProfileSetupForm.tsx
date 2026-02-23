"use client";

import { calcBMI, getBMICategory, getIdealWeightRange } from "@/lib/bmi";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface ProfileSetupFormProps {
  initialProfile?: {
    gender: string;
    height_cm: number;
  } | null;
  currentWeight?: number | null;
}

export default function ProfileSetupForm({
  initialProfile,
  currentWeight,
}: ProfileSetupFormProps) {
  const router = useRouter();
  const [gender, setGender] = useState(initialProfile?.gender ?? "");
  const [height, setHeight] = useState(
    initialProfile?.height_cm?.toString() ?? "",
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const h = parseFloat(height);
  const w = currentWeight ?? null;
  const bmi = w && h > 0 && !isNaN(h) ? calcBMI(w, h) : null;
  const bmiCat = bmi ? getBMICategory(bmi) : null;
  const ideal = h > 0 && !isNaN(h) ? getIdealWeightRange(h) : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!gender) {
      setError("กรุณาเลือกเพศ");
      return;
    }

    const hNum = parseFloat(height);
    if (isNaN(hNum) || hNum < 100 || hNum > 250) {
      setError("กรุณากรอกส่วนสูงระหว่าง 100 – 250 ซม.");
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

    const { error: upsertError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        gender,
        height_cm: hNum,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    setLoading(false);

    if (upsertError) {
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Gender */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          เพศ
        </label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: "male", label: "👨 ชาย" },
            { value: "female", label: "👩 หญิง" },
          ].map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => setGender(g.value)}
              className={`rounded-xl border py-3 text-sm font-medium transition ${
                gender === g.value
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-gray-300 text-gray-600 hover:border-emerald-400 hover:bg-emerald-50"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Height */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          ส่วนสูง (ซม.)
        </label>
        <input
          type="number"
          required
          min="100"
          max="250"
          step="0.1"
          value={height}
          onChange={(e) => setHeight(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          placeholder="เช่น 170"
        />
      </div>

      {/* BMI Preview */}
      {ideal && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            น้ำหนักปกติสำหรับส่วนสูงของคุณ
          </p>
          <p className="text-base font-semibold text-gray-800">
            {ideal.min} – {ideal.max} กก.
            <span className="ml-1 text-sm font-normal text-gray-400">
              (BMI 18.5–22.9)
            </span>
          </p>

          {bmi && bmiCat && (
            <div
              className={`mt-2 rounded-lg border ${bmiCat.borderColor} ${bmiCat.bgColor} px-4 py-3`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">BMI ปัจจุบัน</p>
                  <p className={`text-2xl font-bold ${bmiCat.color}`}>{bmi}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-semibold ${bmiCat.color}`}>
                    {bmiCat.emoji} {bmiCat.label}
                  </p>
                  <p className="text-xs text-gray-400">{bmiCat.range}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading
          ? "กำลังบันทึก..."
          : initialProfile
            ? "อัปเดตข้อมูล"
            : "บันทึกข้อมูล"}
      </button>
    </form>
  );
}
