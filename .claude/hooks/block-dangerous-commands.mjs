// PreToolUse 훅: Bash/PowerShell로 실행되는 위험 명령을 실행 전에 차단한다.
// 문자열 패턴 기반의 실수 방지 장치이며, 완전한 보안 경계는 아니다.
// 한계: 따옴표를 해석하지 않아 커밋 메시지 속 문자열 등은 오탐될 수 있다.
import { readFileSync } from 'node:fs'

// 명령 구분자(; & | 줄바꿈)를 넘지 않는 범위에서 검사한다
const rules = [
  {
    reason: 'rm 재귀 + 강제 삭제',
    test: segment =>
      /(^|[\s({`/\\])rm\s/.test(segment) &&
      /\s(-[a-zA-Z]*[rR]|--recursive)/.test(segment) &&
      /\s(-[a-zA-Z]*f|--force)/.test(segment),
  },
  {
    reason: 'Remove-Item 재귀 + 강제 삭제',
    test: segment =>
      /(^|[\s({`/\\])(Remove-Item|ri|rm|rmdir|rd|del|erase)\s/i.test(segment) &&
      /\s-r(e(c(u(r(se?)?)?)?)?)?\b/i.test(segment) &&
      /\s-fo(r(ce?)?)?\b/i.test(segment),
  },
  {
    reason: 'git 강제 푸시 (필요하면 --force-with-lease 사용)',
    test: segment =>
      /\bgit\b.*\bpush\b.*\s(--force(?![-\w])|-[a-zA-Z]*f|\+\S)/.test(segment),
  },
  {
    reason: 'git reset --hard',
    test: segment => /\bgit\b.*\breset\b.*\s--hard\b/.test(segment),
  },
  {
    reason: 'git clean 강제 삭제',
    test: segment =>
      /\bgit\b.*\bclean\b.*\s(-[a-zA-Z]*f|--force)/.test(segment),
  },
]

/**
 * 명령 문자열에서 처음 걸리는 차단 사유를 찾는다.
 * @param {string} command 실행 예정 명령
 * @returns {string | undefined} 차단 사유 (없으면 undefined)
 */
function findBlockReason(command) {
  for (const segment of command.replace(/[\\`]\r?\n/g, ' ').split(/[;&|\n]+/)) {
    const rule = rules.find(({ test }) => test(segment))
    if (rule) return rule.reason
  }
  return undefined
}

const input = JSON.parse(readFileSync(0, 'utf8'))
const reason = findBlockReason(input.tool_input?.command ?? '')

if (reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: `위험 명령 차단: ${reason}. 꼭 필요하면 사용자에게 직접 실행을 요청하세요.`,
      },
    })
  )
}
