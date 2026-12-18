# Claude Code 개발 지침

`claude-nextjs-starters`는 Next.js 15.5 (App Router + Turbopack) 웹 애플리케이션 스타터 템플릿입니다.

React 19 · TypeScript 5 (strict) · Tailwind CSS v4 · shadcn/ui (new-york, Radix, Lucide) · React Hook Form · Zod 4 · next-themes · Sonner

## 명령어

```bash
npm run dev         # 개발 서버 (Turbopack)
npm run check-all   # 타입체크 + 린트 + 포맷 검사 (빌드는 포함하지 않음)
npm run build       # 프로덕션 빌드
npm run lint:fix    # 린트 자동 수정
npm run format      # Prettier 자동 포맷
npx shadcn@latest add <component>   # UI 컴포넌트 추가
```

## 구조

- `src/app/` — 라우트: `/`, `/login`, `/signup`
- `src/components/ui/` — shadcn/ui 컴포넌트
- `src/components/{layout,navigation,sections,providers}/` — 레이아웃, 내비게이션, 홈 섹션, 테마 Provider
- `src/components/*.tsx` — 폼 등 단일 컴포넌트
- `src/lib/` — `utils.ts` (`cn`), `env.ts` (Zod 환경변수 검증), `schemas/` (폼 Zod 스키마)

## 현재 상태

- 로그인 폼(`login-form.tsx`)은 React Hook Form + Zod + Server Action(`src/app/login/actions.ts`)으로 구현되어 있습니다. 인증 백엔드는 없어 액션은 입력 검증 후 안내 문구만 반환합니다
- `signup-form.tsx`는 정적 UI입니다
- 새 폼은 로그인 폼을 참고해 React Hook Form + `ui/form.tsx` + Zod(`src/lib/schemas/`) + Server Action으로 작성합니다

## 컨벤션

- Server Component가 기본이며, 상태·이벤트·브라우저 API가 필요할 때만 `'use client'`
- 경로 별칭은 `@/*` → `src/*` 하나입니다
- 포맷은 Prettier 설정을 따릅니다 (세미콜론 없음, 작은따옴표). 커밋 시 lint-staged가 실행됩니다
- 환경변수는 `@/lib/env`의 `env`로 접근하고, 새 변수는 스키마에 추가합니다
- Tailwind v4는 설정 파일 없이 `src/app/globals.css`에서 설정합니다

## 가이드 문서

해당 작업을 할 때만 읽습니다. 예시 코드의 파일·컴포넌트는 실제로 없을 수 있으니 확인 후 사용합니다.

- 폴더 구조·네이밍: `docs/guides/project-structure.md`
- 스타일링·다크모드: `docs/guides/styling-guide.md`
- 컴포넌트 패턴: `docs/guides/component-patterns.md`
- Next.js 15: `docs/guides/nextjs-15.md`
- 폼 처리: `docs/guides/forms-react-hook-form.md`

## 작업 완료 절차

코드를 구현하거나 수정했다면 순서대로 진행합니다. 문서만 변경했거나 코드 변경이 없으면 생략합니다.

1. `npm run check-all`과 `npm run build` 통과 확인
2. `package.json`에 `test` 스크립트가 있으면 `test-runner` 서브에이전트(`.claude/agents/dev/test-runner.md`)로 관련 테스트 검증 (현재는 없음)
3. 사용자 요청이 없어도 `code-reviewer` 서브에이전트(`.claude/agents/dev/code-reviewer.md`)로 변경 코드 리뷰
4. 심각도 높음 지적사항은 수정 후 1번을 다시 통과시키고, 리뷰 결과를 요약해 보고
