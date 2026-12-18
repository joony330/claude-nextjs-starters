import { Metadata } from 'next'

import { LoginForm } from '@/components/login-form'

export const metadata: Metadata = {
  title: '로그인',
  description: '계정에 로그인하여 서비스를 이용하세요',
}

/** 로그인 카드를 화면 중앙에 배치하는 페이지 */
export default function LoginPage() {
  return (
    <main className="bg-background flex min-h-svh items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </main>
  )
}
