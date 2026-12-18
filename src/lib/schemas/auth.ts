import { z } from 'zod'

// 클라이언트 폼과 Server Action이 함께 사용하는 로그인 스키마
export const loginSchema = z.object({
  email: z.email({
    error: issue =>
      issue.input === ''
        ? '이메일을 입력해 주세요.'
        : '올바른 이메일 주소를 입력해 주세요.',
  }),
  password: z
    .string()
    .min(1, '비밀번호를 입력해 주세요.')
    .min(8, '비밀번호는 최소 8자 이상이어야 합니다.'),
  rememberMe: z.boolean(),
})

export type LoginValues = z.infer<typeof loginSchema>
