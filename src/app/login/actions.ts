'use server'

import { loginSchema } from '@/lib/schemas/auth'

export type LoginResult = {
  success: boolean
  message: string
}

/**
 * 로그인 요청을 서버에서 다시 검증합니다.
 * 자격증명은 로그에 남기지 않습니다.
 * @param values 클라이언트가 보낸 폼 값
 * @returns 처리 결과와 안내 문구
 */
export async function loginAction(values: unknown): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(values)

  if (!parsed.success) {
    return { success: false, message: '입력값을 다시 확인해 주세요.' }
  }

  // TODO: 인증 백엔드를 연결하면 여기에서 인증을 처리합니다
  return { success: false, message: '인증 기능은 아직 연결되지 않았습니다.' }
}
