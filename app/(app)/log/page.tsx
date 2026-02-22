import LogWeightForm from '@/components/logs/LogWeightForm'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'บันทึกน้ำหนัก | Healthy Body Target',
}

export default async function LogPage() {
  const supabase = await createClient()

  const { data: goal } = await supabase
    .from('goals')
    .select('target_weight')
    .eq('is_active', true)
    .single()

  if (!goal) {
    redirect('/goal/setup')
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">บันทึกน้ำหนัก ⚖️</h1>
          <p className="mt-1 text-sm text-gray-500">บันทึกวันนี้หรือย้อนหลังได้</p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 transition hover:bg-gray-50"
        >
          ← Dashboard
        </Link>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
        <LogWeightForm targetWeight={goal.target_weight} />
      </div>
    </div>
  )
}
