// Claude Code 훅: 권한 요청(Notification)과 작업 완료(Stop)를 Slack 웹훅으로 알린다.
// 설정: 프로젝트 루트 .env의 SLACK_WEBHOOK_URL (선택: SLACK_MENTION_ID)
// 수동 테스트: node .claude/hooks/slack-notify.mjs --test
// 종료 코드 2는 Stop 이벤트를 차단하므로 실패 시에도 1만 사용한다.
import { existsSync, readFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { parseEnv } from 'node:util'

const requestTimeoutMs = 5000
const projectDir =
  process.env.CLAUDE_PROJECT_DIR || resolve(import.meta.dirname, '../..')

/**
 * stderr로 로그를 남긴다. (stdout은 Claude Code가 훅 출력으로 해석한다)
 * @param {string} message 로그 메시지
 */
function log(message) {
  process.stderr.write(`[slack-notify] ${message}\n`)
}

/**
 * 환경변수와 프로젝트 루트 .env에서 설정을 읽는다. 환경변수가 우선한다.
 * @returns {{ webhookUrl: string, mentionId: string }} Slack 설정
 */
function loadConfig() {
  const envPath = join(projectDir, '.env')
  const fileEnv = existsSync(envPath)
    ? parseEnv(readFileSync(envPath, 'utf8'))
    : {}
  const read = key => (process.env[key] || fileEnv[key] || '').trim()
  return {
    webhookUrl: read('SLACK_WEBHOOK_URL'),
    mentionId: read('SLACK_MENTION_ID'),
  }
}

/**
 * Slack 제어 문자를 이스케이프한다. (<!channel> 같은 의도치 않은 멘션 방지)
 * @param {string} text 원본 문자열
 * @returns {string} 이스케이프된 문자열
 */
function escapeSlack(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

/**
 * 훅 입력을 알림 제목과 내용으로 변환한다.
 * @param {Record<string, any>} input 훅 stdin JSON
 * @returns {{ title: string, detail: string } | undefined} 알림 대상이 아니면 undefined
 */
function describeEvent(input) {
  if (input.hook_event_name === 'Notification') {
    return {
      title: '🔔 권한 요청',
      detail: input.message || 'Claude Code가 승인을 기다리고 있습니다.',
    }
  }
  if (input.hook_event_name === 'Stop') {
    const runningCount = (input.background_tasks ?? []).filter(
      task => task.status === 'running'
    ).length
    return {
      title: '✅ 작업 완료',
      detail:
        runningCount > 0
          ? `응답을 마쳤습니다. (백그라운드 작업 ${runningCount}개 진행 중)`
          : 'Claude Code가 작업을 완료했습니다.',
    }
  }
  return undefined
}

/**
 * Slack 메시지 본문을 만든다. 첫 줄이 모바일 푸시 미리보기에 표시된다.
 * @param {{ title: string, detail: string }} event 알림 제목과 내용
 * @param {string} mentionId 멘션할 Slack 멤버 ID (없으면 빈 문자열)
 * @returns {string} 메시지 본문
 */
function buildText(event, mentionId) {
  const mention = /^[UW][A-Z0-9]+$/.test(mentionId) ? `<@${mentionId}> ` : ''
  const projectName = escapeSlack(basename(projectDir))
  const time = new Date().toLocaleString('ko-KR')
  return [
    `${mention}${event.title} | ${projectName}`,
    escapeSlack(event.detail),
    `🕐 ${time}`,
  ].join('\n')
}

/**
 * Slack Incoming Webhook으로 메시지를 전송한다.
 * @param {string} webhookUrl 웹훅 URL
 * @param {string} text 메시지 본문
 * @returns {Promise<void>}
 */
async function sendToSlack(webhookUrl, text) {
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(requestTimeoutMs),
  })
  const body = await response.text()
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${body.slice(0, 200)}`)
  }
}

/**
 * 진입점. 훅 모드에서는 stdin을 읽고, --test 모드에서는 테스트 메시지를 보낸다.
 * @returns {Promise<void>}
 */
async function main() {
  const isTest = process.argv.includes('--test')
  const { webhookUrl, mentionId } = loadConfig()

  if (!webhookUrl) {
    // 훅 모드에서 미설정이면 작업을 방해하지 않도록 조용히 종료한다
    if (isTest) {
      log('SLACK_WEBHOOK_URL이 비어 있습니다. .env에 웹훅 URL을 입력하세요.')
      process.exitCode = 1
    }
    return
  }
  // URL 자체가 비밀값이므로 오류 메시지에 노출되지 않게 먼저 검사한다
  if (!URL.canParse(webhookUrl)) {
    log('SLACK_WEBHOOK_URL 형식이 올바르지 않습니다. .env를 확인하세요.')
    process.exitCode = 1
    return
  }

  const event = isTest
    ? { title: '🧪 테스트 알림', detail: 'Slack 웹훅 연결에 성공했습니다.' }
    : describeEvent(JSON.parse(readFileSync(0, 'utf8')))
  if (!event) return

  try {
    await sendToSlack(webhookUrl, buildText(event, mentionId))
    if (isTest) log('전송 성공. Slack 앱을 확인하세요.')
  } catch (error) {
    const code = error.cause?.code ? ` (${error.cause.code})` : ''
    const reason = `${error.message}${code}`.replaceAll(webhookUrl, '***')
    log(`전송 실패: ${reason}`)
    process.exitCode = 1
  }
}

await main()
