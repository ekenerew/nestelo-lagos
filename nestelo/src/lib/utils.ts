import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNaira(amount: number | bigint): string {
  const n = Number(amount)
  if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `₦${(n / 1_000).toFixed(0)}k`
  return `₦${n.toLocaleString()}`
}

export function formatNairaFull(amount: number | bigint): string {
  return `₦${Number(amount).toLocaleString()}`
}

export function scoreColor(score: number): string {
  if (score >= 8.5) return '#16a34a'
  if (score >= 7.0) return '#65a30d'
  if (score >= 5.5) return '#d97706'
  if (score >= 4.0) return '#ea580c'
  return '#dc2626'
}

export function scoreLabel(score: number): string {
  if (score >= 8.5) return 'Excellent'
  if (score >= 7.0) return 'Good'
  if (score >= 5.5) return 'Average'
  if (score >= 4.0) return 'Below Avg'
  return 'Poor'
}

export function bedroomLabel(n: number): string {
  if (n === 0) return 'Studio'
  return `${n} Bed`
}

export function pricePeriodLabel(period: string): string {
  switch (period) {
    case 'PER_YEAR': return '/yr'
    case 'PER_MONTH': return '/mo'
    case 'OUTRIGHT': return ' (outright)'
    default: return ''
  }
}
