import { ShieldAlert, ShieldCheck, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { RiskLevel } from '../../server/constants'

/** Every level has a word and an icon, so colour is never the only signal. */
export const RISK_STYLES: Record<RiskLevel, { word: string; text: string; border: string; icon: LucideIcon }> = {
  low: { word: 'Low risk', text: 'text-risk-low', border: 'border-risk-low', icon: ShieldCheck },
  medium: { word: 'Medium risk', text: 'text-risk-medium', border: 'border-risk-medium', icon: TriangleAlert },
  high: { word: 'High risk', text: 'text-risk-high', border: 'border-risk-high', icon: ShieldAlert },
}
