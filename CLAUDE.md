# 🤖 Claude Code 개발 지침

**claude-nextjs-starters**는 Next.js 15.5.3 + React 19 기반 모던 웹 애플리케이션 스타터 템플릿입니다.

## 🛠️ 핵심 기술 스택

- **Framework**: Next.js 15.5.3 (App Router + Turbopack)
- **Runtime**: React 19.1.0 + TypeScript 5
- **Styling**: TailwindCSS v4 + shadcn/ui (new-york style)
- **Forms**: React Hook Form + Zod + Server Actions
- **UI Components**: Radix UI + Lucide Icons
- **Development**: ESLint + Prettier + Husky + lint-staged

## 📚 개발 가이드

- **🗺️ 개발 로드맵**: `@/docs/ROADMAP.md`
- **📋 프로젝트 요구사항**: `@/docs/PRD.md`
- **📁 프로젝트 구조**: `@/docs/guides/project-structure.md`
- **🎨 스타일링 가이드**: `@/docs/guides/styling-guide.md`
- **🧩 컴포넌트 패턴**: `@/docs/guides/component-patterns.md`
- **⚡ Next.js 15.5.3 전문 가이드**: `@/docs/guides/nextjs-15.md`
- **📝 폼 처리 완전 가이드**: `@/docs/guides/forms-react-hook-form.md`

## ⚡ 자주 사용하는 명령어

```bash
# 개발
npm run dev         # 개발 서버 실행 (Turbopack)
npm run build       # 프로덕션 빌드
npm run check-all   # 모든 검사 통합 실행 (권장)

# UI 컴포넌트
npx shadcn@latest add button    # 새 컴포넌트 추가
```

## ✅ 작업 완료 체크리스트

```bash
npm run check-all   # 모든 검사 통과 확인
npm run build       # 빌드 성공 확인
```

## 🧪 테스트 규칙

- 코드 구현 또는 수정을 완료하면, 코드 리뷰 전에 `test-runner` 서브에이전트(`.claude/agents/dev/test-runner.md`)를 실행하여 관련 테스트를 검증합니다
- `package.json`에 `test` 스크립트가 없거나 문서만 변경한 경우에는 생략합니다

## 🔍 코드 리뷰 규칙

- 코드 구현 또는 수정을 완료하면, 완료 보고 전에 사용자의 요청이 없어도 `code-reviewer` 서브에이전트(`.claude/agents/dev/code-reviewer.md`)를 실행하여 변경된 코드를 리뷰합니다
- 심각도 높음 지적사항은 수정한 뒤 위 체크리스트를 다시 통과시키고, 리뷰 결과를 요약하여 보고합니다
- 문서만 변경했거나 코드 변경이 없는 작업은 리뷰를 생략합니다

💡 **상세 규칙은 위 개발 가이드 문서들을 참조하세요**
