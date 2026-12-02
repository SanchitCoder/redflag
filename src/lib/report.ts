import { CATEGORY_LABELS, SCAM_TYPE_LABELS } from '../../server/constants'
import type { AnalyzeResponse } from '../../server/schema'
import { RISK_STYLES } from './risk'

/** Plain-text summary for the "Copy report" button. */
export function buildReport(result: AnalyzeResponse, message: string): string {
  const flags = result.flags.length
    ? result.flags.map(
        (flag, i) => `${i + 1}. ${flag.label} (${CATEGORY_LABELS[flag.category]}): "${flag.evidence}" - ${flag.explanation}`,
      )
    : ['None found.']

  return [
    'RedFlag report',
    '',
    `Risk score: ${result.risk_score}/100 (${RISK_STYLES[result.risk_level].word})`,
    `Verdict: ${result.verdict}`,
    `Scam type: ${SCAM_TYPE_LABELS[result.scam_type]}`,
    '',
    result.summary,
    '',
    'Message checked:',
    message,
    '',
    'Red flags:',
    ...flags,
    '',
    'What to do:',
    ...result.advice.map((step) => `- ${step}`),
    '- Call 1930 or report at https://cybercrime.gov.in',
    '',
    ...(result.demo ? ['Demo mode: this is a sample result, not a live analysis.'] : []),
    'RedFlag gives guidance, not a guarantee.',
  ].join('\n')
}

export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    // Clipboard API is unavailable on plain-http LAN addresses.
    const area = document.createElement('textarea')
    area.value = value
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}
