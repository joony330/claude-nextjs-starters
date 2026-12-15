---
description: '검증(check-all, build)을 실행하고 실패 항목을 원인과 해결 방법으로 요약합니다'
argument-hint: '[--fix] [--dev]'
allowed-tools:
  [
    'Bash(npm run check-all:*)',
    'Bash(npm run build:*)',
    'Bash(npm run lint:fix:*)',
    'Bash(npm run format:*)',
    'Bash(npm run typecheck:*)',
    'Bash(npm run dev:*)',
    'Bash(curl:*)',
    'Bash(git status:*)',
  ]
---

# Claude 명령어: Check

`CLAUDE.md`의 작업 완료 체크리스트를 자동화하고, 결과를 한국어 리포트로 요약합니다.

## 사용법

```
/check             # check-all + build 실행 후 리포트
/check --fix       # 린트·포맷 오류를 자동 수정한 뒤 검증
/check --dev       # 위 검증 + dev 서버 콘솔 에러 확인
```

인자: $ARGUMENTS

## 프로세스

1. **자동 수정 (`--fix` 인자가 있을 때만)**
   - `npm run lint:fix`
   - `npm run format`
   - 수정된 파일 목록은 `git status --short`로 확인해 리포트에 포함합니다.

2. **정적 검사**
   - `npm run check-all` 실행 (typecheck → lint → format:check)
   - 실패하면 어느 단계에서 실패했는지 구분해서 기록합니다.
   - 한 단계가 실패해도 다음 단계 결과를 알기 위해 필요하면 `npm run typecheck`, `npm run lint`, `npm run format:check`를 개별 실행합니다.

3. **프로덕션 빌드**
   - `npm run build` 실행
   - 정적 검사가 실패했어도 빌드는 실행해서 결과를 함께 보고합니다.

4. **dev 서버 확인 (`--dev` 인자가 있을 때만)**
   - `npm run dev`를 백그라운드로 실행하고 준비될 때까지 기다립니다.
   - `curl`로 `/`, `/login`, `/signup`의 HTTP 상태 코드를 확인합니다.
   - 500 응답이 있으면 dev 서버 출력에서 에러 메시지를 읽어 원인을 기록합니다.
   - 이 단계에서 시작한 dev 서버는 작업이 끝나면 직접 종료합니다. 이미 실행 중이던 서버는 건드리지 않습니다.

## 리포트 형식

```
## 검증 결과

| 단계 | 결과 |
| --- | --- |
| typecheck | ✅ / ❌ |
| lint | ✅ / ❌ |
| format:check | ✅ / ❌ |
| build | ✅ / ❌ |
| dev (--dev일 때) | ✅ / ❌ |

## 실패 항목
- `파일경로:줄번호` — 원인 / 해결 방법

## 다음 단계
- 전부 통과: 커밋 가능 (`/commit`)
- 실패 있음: 수정이 필요한 항목 안내
```

## 규칙

- 모든 응답은 한국어로 작성합니다.
- 실패한 항목은 반드시 **원인과 해결 방법**을 함께 제시합니다.
- 코드는 `--fix`로 자동 수정되는 린트·포맷 범위를 넘어 임의로 고치지 않습니다. 타입 오류나 빌드 오류는 원인과 수정 제안만 보고합니다.
- 통과하지 못한 단계를 통과한 것처럼 보고하지 않습니다.
- 커밋은 하지 않습니다.
