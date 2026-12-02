// Demo samples. They power demo mode (no API key) and the sample chips in the UI.
// This file is imported by the browser too, so it must stay free of server code.
import type { Verdict } from './schema.js'

export type Sample = {
  id: 'kyc' | 'job' | 'arrest' | 'parcel' | 'otp'
  chip: string
  message: string
  /** Words that suggest a pasted message resembles this sample. */
  keywords: RegExp[]
  /** If any of these match, the sample is never used for that message. */
  excludes?: RegExp[]
  result: Verdict
}

export const SAMPLES: Sample[] = [
  {
    id: 'kyc',
    chip: 'KYC SMS',
    message:
      'Dear Customer, your bank account will be BLOCKED within 24 hours. Complete KYC now: http://kyc-verify-update.in or call 98XXX XXX21. Do not share this message. – Customer Care',
    keywords: [/\bkyc\b/i, /\bblock(?:ed)?\b/i, /\bbank\b/i, /\baccount\b/i, /customer care/i, /\bverify\b/i],
    result: {
      risk_score: 92,
      risk_level: 'high',
      verdict: 'Likely scam',
      scam_type: 'kyc_bank',
      summary:
        'This is a classic KYC scam: it threatens to block your account and pushes you to an unofficial link and a mobile number.',
      flags: [
        {
          category: 'urgency',
          label: 'Urgency',
          evidence: 'within 24 hours',
          explanation: 'A tight deadline pushes you to act before you can check.',
        },
        {
          category: 'threat',
          label: 'Threat',
          evidence: 'will be BLOCKED',
          explanation: 'Fear of losing access to your money is used to rush you.',
        },
        {
          category: 'impersonation',
          label: 'Unknown number',
          evidence: '98XXX XXX21',
          explanation: 'This is a mobile number, not a bank helpline.',
        },
        {
          category: 'suspicious_link',
          label: 'Fake link',
          evidence: 'http://kyc-verify-update.in',
          explanation: 'This is not an official bank domain.',
        },
        {
          category: 'secrecy',
          label: 'Secrecy',
          evidence: 'Do not share this message',
          explanation: 'It tries to stop you asking someone who might spot the scam.',
        },
      ],
      advice: [
        "Don't click the link or call the number.",
        "Check your account in the bank's official app.",
        'Report it on 1930 or cybercrime.gov.in.',
      ],
      confidence: 'high',
    },
  },
  {
    id: 'job',
    chip: 'Job offer',
    message:
      "Hi! I'm Priya from Amazon HR. Earn ₹3,000–8,000 daily by liking YouTube videos. Part-time, no experience. Start now, limited seats! Contact on Telegram @amz_hr_jobs",
    keywords: [/part[\s-]?time/i, /work from home/i, /\bdaily\b/i, /youtube/i, /telegram/i, /\bHR\b/, /\bearn\b/i, /\bjob\b/i],
    result: {
      risk_score: 85,
      risk_level: 'high',
      verdict: 'Likely scam',
      scam_type: 'job_task',
      summary:
        'This is a task-based job scam: very high pay for trivial work, offered by a stranger who moves you to Telegram.',
      flags: [
        {
          category: 'urgency',
          label: 'Limited seats',
          evidence: 'Start now, limited seats!',
          explanation: 'It pushes you to join before you can check whether the job is real.',
        },
        {
          category: 'impersonation',
          label: 'Fake recruiter',
          evidence: "I'm Priya from Amazon HR",
          explanation: 'Real recruiters do not hire through unsolicited messages and Telegram handles.',
        },
        {
          category: 'too_good_to_be_true',
          label: 'Easy money',
          evidence: 'Earn ₹3,000–8,000 daily by liking YouTube videos',
          explanation: 'No real employer pays this much for liking videos.',
        },
      ],
      advice: [
        'Do not reply or message the Telegram account.',
        'Never pay a fee to get a job or unlock tasks.',
        'If you already sent money, call 1930 or report on cybercrime.gov.in.',
      ],
      confidence: 'high',
    },
  },
  {
    id: 'arrest',
    chip: 'Digital arrest',
    message:
      'This is Inspector Sharma, Mumbai Cyber Crime. A parcel in your name contains illegal items. You are under digital arrest. Stay on this video call and do not inform family. Transfer ₹50,000 to the RBI verification account to clear your name.',
    keywords: [/digital arrest/i, /\binspector\b/i, /cyber crime/i, /\bpolice\b/i, /\bCBI\b/i, /video call/i, /\billegal\b/i, /\barrest\b/i],
    result: {
      risk_score: 97,
      risk_level: 'high',
      verdict: 'Scam - do not pay',
      scam_type: 'digital_arrest',
      summary:
        'This is a "digital arrest" scam. Police do not arrest people over video calls or ask for money to clear a name.',
      flags: [
        {
          category: 'threat',
          label: 'Fake arrest',
          evidence: 'You are under digital arrest',
          explanation: 'There is no such thing as a digital arrest; it is used to frighten you.',
        },
        {
          category: 'impersonation',
          label: 'Fake police',
          evidence: 'This is Inspector Sharma, Mumbai Cyber Crime',
          explanation: 'Scammers pose as officers so that you obey without questioning.',
        },
        {
          category: 'money_request',
          label: 'Money transfer',
          evidence: 'Transfer ₹50,000 to the RBI verification account',
          explanation: 'The RBI holds no verification accounts for the public.',
        },
        {
          category: 'secrecy',
          label: 'Isolation tactic',
          evidence: 'Stay on this video call and do not inform family',
          explanation: 'Cutting you off from family stops anyone from warning you.',
        },
      ],
      advice: [
        'End the call and do not transfer any money.',
        'Tell a family member or friend right away.',
        'Report it on 1930 or cybercrime.gov.in.',
      ],
      confidence: 'high',
    },
  },
  {
    id: 'parcel',
    chip: 'Parcel fee',
    message:
      'India Post: Your parcel is on hold due to an incomplete address. Pay a ₹25 redelivery fee within 12 hours or it will be returned: http://indiapost-redelivery.example/pay',
    keywords: [/\bparcel\b/i, /\bcourier\b/i, /redeliver/i, /delivery/i, /india post/i, /shipment/i, /\bpackage\b/i],
    result: {
      risk_score: 78,
      risk_level: 'high',
      verdict: 'Likely scam',
      scam_type: 'delivery_refund',
      summary:
        'A tiny "redelivery fee" paid through an unofficial link is a common way to steal card or UPI details.',
      flags: [
        {
          category: 'urgency',
          label: 'Short deadline',
          evidence: 'within 12 hours',
          explanation: 'The deadline pushes you to pay without checking.',
        },
        {
          category: 'threat',
          label: 'Return warning',
          evidence: 'or it will be returned',
          explanation: 'Fear of losing a parcel is used to hurry you.',
        },
        {
          category: 'impersonation',
          label: 'Courier claim',
          evidence: 'India Post',
          explanation: 'The name of a trusted service is used, but the link does not belong to it.',
        },
        {
          category: 'money_request',
          label: 'Small fee',
          evidence: 'Pay a ₹25 redelivery fee',
          explanation: 'The small amount is bait to capture your payment details.',
        },
        {
          category: 'suspicious_link',
          label: 'Fake link',
          evidence: 'http://indiapost-redelivery.example/pay',
          explanation: 'It uses plain http and is not the official India Post website.',
        },
      ],
      advice: [
        'Do not open the link or pay the fee.',
        "Track your parcel on the courier's official website or app.",
        'If you entered card or UPI details, call your bank and 1930.',
      ],
      confidence: 'high',
    },
  },
  {
    id: 'otp',
    chip: 'Real bank OTP',
    message:
      '123456 is your OTP for login to your bank account. Valid for 5 minutes. Do not share this OTP with anyone. -XYZ Bank',
    keywords: [/\bOTP\b/i, /one[\s-]time password/i, /valid for/i, /do not share/i],
    // A message that asks you to act is not a plain OTP notice.
    excludes: [/https?:|www\./i, /\b(?:click|call|send|tell|pay|reply|forward|urgent|immediately|kyc)\b/i, /block|suspend|₹/i],
    result: {
      risk_score: 8,
      risk_level: 'low',
      verdict: 'Looks safe',
      scam_type: 'none',
      summary:
        'This reads like a normal bank OTP message. It asks for nothing and has no link; warning you not to share the OTP is standard safety advice.',
      flags: [],
      advice: [
        'Use the OTP only if you started this login yourself.',
        'Never read the OTP out to anyone who calls or messages you.',
        'If you did not try to log in, check your account in the official bank app.',
      ],
      confidence: 'high',
    },
  },
]

export const GENERIC_DEMO_RESULT: Verdict = {
  risk_score: 50,
  risk_level: 'medium',
  verdict: 'Be careful',
  scam_type: 'other',
  summary:
    'Demo mode cannot analyse this message for real, so it is shown as medium risk. Verify it before you act.',
  flags: [],
  advice: [
    "Don't click links or call numbers given in the message.",
    'Verify through the official app, website or a number you already trust.',
    'If you lost money or shared details, call 1930 or report on cybercrime.gov.in.',
  ],
  confidence: 'low',
}

const MIN_KEYWORD_HITS = 2

const squash = (value: string) => value.replace(/\s+/g, ' ').trim().toLowerCase()

/** Picks the canned verdict for the sample nearest to the message. */
export function matchDemo(message: string): Verdict {
  const exact = SAMPLES.find((sample) => squash(sample.message) === squash(message))
  if (exact) return exact.result

  let best: { sample: Sample; hits: number } | null = null
  for (const sample of SAMPLES) {
    if (sample.excludes?.some((pattern) => pattern.test(message))) continue
    const hits = sample.keywords.filter((pattern) => pattern.test(message)).length
    if (hits >= MIN_KEYWORD_HITS && (!best || hits > best.hits)) best = { sample, hits }
  }
  return best ? best.sample.result : GENERIC_DEMO_RESULT
}
