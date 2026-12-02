// Plain constants shared by the server and the browser. No dependencies.

/** The eight red-flag categories, in rubric order. */
export const CATEGORY_KEYS = [
  'urgency',
  'threat',
  'impersonation',
  'money_request',
  'suspicious_link',
  'data_request',
  'too_good_to_be_true',
  'secrecy',
] as const

export type CategoryKey = (typeof CATEGORY_KEYS)[number]

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  urgency: 'Urgency',
  threat: 'Threat',
  impersonation: 'Impersonation',
  money_request: 'Payment request',
  suspicious_link: 'Fake link',
  data_request: 'Data request',
  too_good_to_be_true: 'Too good to be true',
  secrecy: 'Secrecy',
}

export const SCAM_TYPES = [
  'kyc_bank',
  'digital_arrest',
  'job_task',
  'investment',
  'lottery_prize',
  'delivery_refund',
  'sextortion',
  'other',
  'none',
] as const

export type ScamType = (typeof SCAM_TYPES)[number]

export const SCAM_TYPE_LABELS: Record<ScamType, string> = {
  kyc_bank: 'KYC / bank block scam',
  digital_arrest: 'Digital arrest scam',
  job_task: 'Task-based job scam',
  investment: 'Investment scam',
  lottery_prize: 'Lottery / prize scam',
  delivery_refund: 'Delivery / refund scam',
  sextortion: 'Sextortion',
  other: 'Other scam',
  none: 'No scam pattern',
}

export const RISK_LEVELS = ['low', 'medium', 'high'] as const
export type RiskLevel = (typeof RISK_LEVELS)[number]

export const CONFIDENCE_LEVELS = ['low', 'medium', 'high'] as const

export const INPUT_MIN_CHARS = 10
export const INPUT_MAX_CHARS = 4000

/** Score bands: 0-34 low, 35-69 medium, 70-100 high. */
export const MEDIUM_FROM = 35
export const HIGH_FROM = 70

export function riskLevelFor(score: number): RiskLevel {
  if (score >= HIGH_FROM) return 'high'
  if (score >= MEDIUM_FROM) return 'medium'
  return 'low'
}

export const DEFAULT_VERDICTS: Record<RiskLevel, string> = {
  low: 'Looks safe',
  medium: 'Be careful',
  high: 'Likely scam',
}
