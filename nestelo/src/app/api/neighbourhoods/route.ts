import { NextResponse } from 'next/server'
import { NEIGHBOURHOODS, NID_SCORES, NID_BASELINE } from '@/data/neighbourhoods'
import type { MetricType } from '@/types'

export async function GET() {
  const enriched = NEIGHBOURHOODS.map((n, i) => {
    const scores = NID_SCORES[n.slug] ?? {}
    const baseline = NID_BASELINE[n.slug] ?? {}

    const nidMetrics = Object.entries(scores).map(([type, score]) => ({
      id: `${n.slug}-${type}`,
      neighbourhoodId: n.slug,
      metricType: type as MetricType,
      score: score as number,
      rawData: (baseline[type] ?? {}) as Record<string, unknown>,
      source: 'field-research-v1',
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    }))

    return { ...n, id: `n-${i + 1}`, nidMetrics, _count: { listings: 0 } }
  })

  return NextResponse.json(enriched)
}
