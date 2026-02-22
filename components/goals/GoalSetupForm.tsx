'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const PRESETS = [
  { label: '1 เดือน', months: 1 },
  { label: '3 เดือน', months: 3 },
  { label: '6 เดือน', months: 6 },
]

function addMonths(date: Date, months: number): string {
  const d = new Date(date)
  d.setMonth(d.getMonth() + months)
  return d.toISOString().split('T')[0]
}

function today(): string {
  return new Date().toISOString().split('T')[0]
}

function minDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return d.toISOString().split('T')[0]
}

interface GoalSetupFormProps {
  initialGoal?: {
    current_weight: number
    target_weight: number
    target_date: string
  } | null
}

export default function GoalSetupForm({ initialGoal }: GoalSetupFormProps) {
  const router = useRouter()
  const [currentWeight, setCurrentWeight] = useState(
    initialGoal?.current_weight?.toString() ?? ''
  )
  const [targetWeight, setTargetWeight] = useState(
    initialGoal?.target_weight?.toString() ?? ''
  )
  const [targetDate, setTargetDate] = useState(
    initialGoal?.target_date ?? addMonths(new Date(), 3)
  )
  const [selectedPreset, setSelectedPreset] = useState<number | null>(
    initialGoal ? null : 3
  )
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function handlePreset(months: number) {
    setSelectedPreset(months)
    setTargetDate(addMonths(new Date(), months))
  }

  function handleDateChange(val: string) {
    setTargetDate(val)
    setSelectedPreset(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const cw = parseFloat(currentWeight)
    const tw = parseFloat(targetWeight)

    if (isNaN(cw) || cw <= 0 || cw > 500) {
      setError('กรุณากรอกน้ำหนักปัจจุบันให้ถูกต้อง')
      return
    }
    if (isNaN(tw) || tw <= 0 || tw > 500) {
      setError('กรุณากรอกน้ำหนักเป้าหมายให้ถูกต้อง')
      return
    }
    if (targetDate <= today()) {
      setError('วันที่เป้าหมายต้องอยู่ในอนาคต')
      return
    }

    setLoading(true)
    const supabase = createClient()

    // ดึง user_id
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError('กรุณาเข้าสู่ระบบใหม่')
      setLoading(false)
      return
    }

    // Deactivate goals เก่า
    await supabase
      .from('goals')
      .update({ is_active: false })
      .eq('user_id', user.id)
      .eq('is_active', true)

    // Insert goal ใหม่
    const { error: insertError } = await supabase.from('goals').insert({
      user_id: user.id,
      current_weight: cw,
      target_weight: tw,
      target_date: targetDate,
      is_active: true,
    })

    setLoading(false)

    if (insertError) {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  const cw = parseFloat(currentWeight)
  const tw = parseFloat(targetWeight)
  const diff = !isNaN(cw) && !isNaN(tw) ? +(cw - tw).toFixed(2) : null
  const daysLeft =
    targetDate > today()
      ? Math.ceil(
          (new Date(targetDate).getTime() - new Date().getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : null

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Preview */}
      {diff !== null && diff !== 0 && daysLeft && daysLeft > 0 && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm">
          <p className="font-medium text-emerald-800">
            {diff > 0 ? '🔻 ลด' : '🔺 เพิ่ม'}{' '}
            <span className="text-base font-bold">{Math.abs(diff)} กก.</span>{' '}
            ใน {daysLeft} วัน
          </p>
          <p className="mt-0.5 text-emerald-600">
            ≈ {Math.abs(diff / daysLeft * 7).toFixed(2)} กก./สัปดาห์
          </p>
        </div>
      )}

      {/* Current Weight */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          น้ำหนักปัจจุบัน (กก.)
        </label>
        <input
          type="number"
          required
          min="1"
          max="500"
          step="0.1"
          value={currentWeight}
          onChange={(e) => setCurrentWeight(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          placeholder="เช่น 75.5"
        />
      </div>

      {/* Target Weight */}
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          น้ำหนักเป้าหมาย (กก.)
        </label>
        <input
          type="number"
          required
          min="1"
          max="500"
          step="0.1"
          value={targetWeight}
          onChange={(e) => setTargetWeight(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          placeholder="เช่น 65.0"
        />
      </div>

      {/* Target Date */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          ระยะเวลาเป้าหมาย
        </label>

        {/* Preset Buttons */}
        <div className="mb-3 grid grid-cols-3 gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.months}
              type="button"
              onClick={() => handlePreset(p.months)}
              className={`flex-1 rounded-lg border py-2 text-sm font-medium transition ${
                selectedPreset === p.months
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-gray-300 text-gray-600 hover:border-emerald-400 hover:bg-emerald-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Custom Date */}
        <div>
          <label className="mb-1 block text-xs text-gray-500">
            หรือเลือกวันที่เอง
          </label>
          <input
            type="date"
            min={minDate()}
            value={targetDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'กำลังบันทึก...' : initialGoal ? 'อัปเดตเป้าหมาย' : 'บันทึกเป้าหมาย'}
      </button>
    </form>
  )
}
