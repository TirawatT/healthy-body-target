'use client'

import {
	CartesianGrid,
	Line,
	LineChart,
	ReferenceLine,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis
} from 'recharts'

interface WeightLog {
  logged_date: string
  weight: number
}

interface WeightChartProps {
  logs: WeightLog[]
  targetWeight: number
  startWeight: number
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
}

export default function WeightChart({ logs, targetWeight, startWeight }: WeightChartProps) {
  if (logs.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white">
        <div className="text-center">
          <div className="mb-2 text-4xl">📈</div>
          <p className="font-medium text-gray-500">ยังไม่มีข้อมูลกราฟ</p>
          <p className="mt-1 text-sm text-gray-400">บันทึกน้ำหนักรายวันเพื่อดูกราฟ</p>
        </div>
      </div>
    )
  }

  const data = logs.map((log) => ({
    date: formatDate(log.logged_date),
    weight: log.weight,
  }))

  const weights = logs.map((l) => l.weight)
  const minW = Math.min(...weights, targetWeight, startWeight)
  const maxW = Math.max(...weights, targetWeight, startWeight)
  const padding = 2
  const yMin = Math.floor(minW - padding)
  const yMax = Math.ceil(maxW + padding)

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-gray-800">กราฟน้ำหนัก 📈</h2>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={[yMin, yMax]}
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}`}
            width={40}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            }}
            formatter={(value) => [`${value} กก.`, 'น้ำหนัก']}
          />
          <ReferenceLine
            y={targetWeight}
            stroke="#10b981"
            strokeDasharray="6 3"
            strokeWidth={1.5}
            label={{
              value: `เป้าหมาย ${targetWeight} กก.`,
              position: 'insideTopRight',
              fontSize: 11,
              fill: '#10b981',
            }}
          />
          <Line
            type="monotone"
            dataKey="weight"
            stroke="#6366f1"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#6366f1', strokeWidth: 0 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
