import {
  BMI_CATEGORIES,
  calcBMI,
  getBMICategory,
  getIdealWeightRange,
} from "@/lib/bmi";
import Link from "next/link";

interface BMICardProps {
  weight: number;
  heightCm: number;
  gender: string;
}

export default function BMICard({ weight, heightCm, gender }: BMICardProps) {
  const bmi = calcBMI(weight, heightCm);
  const cat = getBMICategory(bmi);
  const ideal = getIdealWeightRange(heightCm);

  // BMI scale bar — แสดงตำแหน่ง bmi ใน range 14–35
  const SCALE_MIN = 14;
  const SCALE_MAX = 36;
  const pct = Math.min(
    Math.max(((bmi - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100, 2),
    98,
  );

  return (
    <div
      className={`rounded-xl border ${cat.borderColor} ${cat.bgColor} p-4 sm:p-6 shadow-sm`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm font-medium text-gray-500">ดัชนีมวลกาย (BMI)</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-4xl font-bold ${cat.color}`}>{bmi}</span>
            <span className="text-sm text-gray-400">kg/m²</span>
          </div>
        </div>
        <div className={`rounded-xl px-3 py-1.5 ${cat.textBg}`}>
          <p className={`text-sm font-semibold ${cat.color}`}>
            {cat.emoji} {cat.label}
          </p>
          <p className="text-xs text-gray-400 text-right mt-0.5">{cat.range}</p>
        </div>
      </div>

      {/* Scale bar */}
      <div className="mb-4">
        {/* Bar + ticks */}
        <div className="relative h-3 w-full rounded-full bg-gradient-to-r from-blue-400 via-emerald-400 via-yellow-300 via-orange-400 to-red-500">
          {/* ขีดแบ่งช่วง: 18.5, 23, 25, 30 */}
          {[18.5, 23, 25, 30].map((val) => {
            const tickPct = ((val - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
            return (
              <div
                key={val}
                className="absolute top-0 h-full w-0.5 bg-white/70"
                style={{ left: `${tickPct}%` }}
              />
            );
          })}
          {/* ตัวชี้ตำแหน่ง BMI ปัจจุบัน */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full border-2 border-white bg-gray-800 shadow-md transition-all"
            style={{ left: `${pct}%` }}
          />
        </div>
        {/* Labels ใต้แถบ */}
        <div className="relative mt-1 h-4 text-xs text-gray-400">
          {[
            { val: 14, label: "14" },
            { val: 18.5, label: "18.5" },
            { val: 23, label: "23" },
            { val: 25, label: "25" },
            { val: 30, label: "30" },
            { val: 36, label: "36" },
          ].map(({ val, label }) => {
            const lPct = ((val - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
            return (
              <span
                key={val}
                className="absolute -translate-x-1/2 text-[10px]"
                style={{ left: `${lPct}%` }}
              >
                {label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Category legend */}
      <div className="mb-4 grid grid-cols-1 gap-1 sm:grid-cols-5">
        {BMI_CATEGORIES.map((c) => (
          <div
            key={c.label}
            className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs ${
              c.label === cat.label
                ? `${c.textBg} ${c.color} font-semibold`
                : "text-gray-400"
            }`}
          >
            <span>{c.emoji}</span>
            <span className="truncate">{c.label}</span>
          </div>
        ))}
      </div>

      {/* Ideal weight */}
      <div className="border-t border-gray-200 pt-3 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500">
            น้ำหนักปกติสำหรับส่วนสูงของคุณ
          </p>
          <p className="text-sm font-semibold text-gray-700 mt-0.5">
            {ideal.min} – {ideal.max} กก.
          </p>
        </div>
        <Link
          href="/profile/setup"
          className="text-xs text-emerald-600 hover:underline"
        >
          แก้ไขข้อมูล →
        </Link>
      </div>
    </div>
  );
}
