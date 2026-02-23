interface ProgressBarProps {
  startWeight: number;
  currentWeight: number;
  targetWeight: number;
}

export default function ProgressBar({
  startWeight,
  currentWeight,
  targetWeight,
}: ProgressBarProps) {
  const isLoss = startWeight > targetWeight;
  const totalDiff = Math.abs(startWeight - targetWeight);

  // ความคืบหน้า: เปลี่ยนไปจาก start แล้วกี่ %
  const changed = isLoss
    ? startWeight - currentWeight
    : currentWeight - startWeight;

  const pct =
    totalDiff === 0
      ? 100
      : Math.min(Math.max((changed / totalDiff) * 100, 0), 100);

  const pctRounded = Math.round(pct * 10) / 10;
  const remaining = Math.abs(currentWeight - targetWeight).toFixed(1);
  const isDone = pct >= 100;

  // สี progress bar ตาม %
  const barColor = isDone
    ? "bg-emerald-500"
    : pct >= 66
      ? "bg-emerald-400"
      : pct >= 33
        ? "bg-yellow-400"
        : "bg-orange-400";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700">
          ความคืบหน้า {isLoss ? "🔻" : "🔺"}
        </p>
        <span
          className={`text-sm font-bold ${
            isDone ? "text-emerald-600" : "text-gray-800"
          }`}
        >
          {isDone ? "🎉 บรรลุเป้าหมาย!" : `${pctRounded}%`}
        </span>
      </div>

      {/* Bar */}
      <div className="relative h-4 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Labels */}
      <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
        <span>เริ่ม {startWeight} กก.</span>
        {!isDone && (
          <span className="text-gray-500 font-medium">
            เหลือ{" "}
            <span className="text-gray-700 font-semibold">{remaining} กก.</span>
          </span>
        )}
        <span>เป้า {targetWeight} กก.</span>
      </div>

      {/* Milestone markers */}
      <div className="mt-3 flex gap-2">
        {[25, 50, 75, 100].map((milestone) => (
          <div
            key={milestone}
            className={`flex-1 rounded-full py-1 text-center text-xs font-medium transition ${
              pct >= milestone
                ? "bg-emerald-100 text-emerald-700"
                : "bg-gray-100 text-gray-400"
            }`}
          >
            {milestone}%
          </div>
        ))}
      </div>
    </div>
  );
}
