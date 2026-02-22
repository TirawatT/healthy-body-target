import GoalSetupForm from '@/components/goals/GoalSetupForm'
import { createClient } from '@/lib/supabase/server'

export const metadata = {
  title: 'ตั้งเป้าหมาย | Healthy Body Target',
}

export default async function GoalSetupPage() {
  const supabase = await createClient()

  const { data: goal } = await supabase
    .from('goals')
    .select('current_weight, target_weight, target_date')
    .eq('is_active', true)
    .single()

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {goal ? 'แก้ไขเป้าหมาย' : 'ตั้งเป้าหมาย'} 🎯
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          ระบุน้ำหนักปัจจุบัน เป้าหมาย และระยะเวลาที่ต้องการ
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
        <GoalSetupForm initialGoal={goal} />
      </div>
    </div>
  )
}
