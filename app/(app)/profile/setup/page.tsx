import { createClient } from '@/lib/supabase/server'
import ProfileSetupForm from '@/components/profile/ProfileSetupForm'

export const metadata = {
  title: 'ข้อมูลส่วนตัว | Healthy Body Target',
}

export default async function ProfileSetupPage() {
  const supabase = await createClient()

  const [{ data: profile }, { data: goal }] = await Promise.all([
    supabase
      .from('profiles')
      .select('gender, height_cm')
      .single(),
    supabase
      .from('goals')
      .select('current_weight')
      .eq('is_active', true)
      .single(),
  ])

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">ข้อมูลส่วนตัว 📏</h1>
        <p className="mt-1 text-sm text-gray-500">
          ระบุเพศและส่วนสูงเพื่อคำนวณ BMI
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
        <ProfileSetupForm
          initialProfile={profile}
          currentWeight={goal?.current_weight ?? null}
        />
      </div>
    </div>
  )
}
