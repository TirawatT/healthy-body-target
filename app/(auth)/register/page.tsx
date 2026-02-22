import RegisterForm from '@/components/auth/RegisterForm'

export const metadata = {
  title: 'สมัครสมาชิก | Healthy Body Target',
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mb-3 text-4xl sm:text-5xl">🎯</div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Healthy Body Target</h1>
          <p className="mt-1 text-sm text-gray-500">สร้างบัญชีเพื่อเริ่มติดตามเป้าหมายของคุณ</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="mb-6 text-lg font-semibold text-gray-800">สมัครสมาชิก</h2>
          <RegisterForm />
        </div>
      </div>
    </div>
  )
}
