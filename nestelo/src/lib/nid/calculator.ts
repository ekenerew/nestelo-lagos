import type { NidMetric, NidWeights, MetricType } from '@/types'
import { DEFAULT_NID_WEIGHTS } from '@/types'

export function calculateCompositeScore(
  metrics: NidMetric[],
  weights: NidWeights = DEFAULT_NID_WEIGHTS
): number {
  if (!metrics.length) return 0
  let total = 0, weightSum = 0
  metrics.forEach(m => {
    const w = weights[m.metricType as keyof NidWeights] ?? 0
    total += m.score * w
    weightSum += w
  })
  return weightSum === 0 ? 0 : Math.round((total / weightSum) * 10) / 10
}

export function scoreLabel(score: number): { label: string; color: string; description: string } {
  if (score >= 8.5) return { label: 'Excellent', color: '#16a34a', description: 'Top-tier living conditions across all metrics' }
  if (score >= 7.0) return { label: 'Good', color: '#65a30d', description: 'Strong across most metrics with minor gaps' }
  if (score >= 5.5) return { label: 'Average', color: '#d97706', description: 'Mixed conditions — research specific concerns before committing' }
  if (score >= 4.0) return { label: 'Below Average', color: '#ea580c', description: 'Significant challenges in multiple areas' }
  return { label: 'Poor', color: '#dc2626', description: 'Major infrastructure and livability concerns' }
}

export const METRIC_CONFIG: Record<MetricType, {
  label: string; icon: string; higherIsBetter: boolean; description: string; unit?: string
}> = {
  ELECTRICITY:  { label: 'Electricity',   icon: '⚡', higherIsBetter: true,  unit: 'hrs/day', description: 'Average EKEDC/IKEDC supply hours per day' },
  FLOOD_RISK:   { label: 'Flood Risk',    icon: '🌊', higherIsBetter: true,  description: 'Flooding risk during rainy season (May–October)' },
  ROAD_ACCESS:  { label: 'Road & Traffic',icon: '🛣️', higherIsBetter: true,  description: 'Road condition and peak-hour traffic index' },
  SECURITY:     { label: 'Security',      icon: '🔒', higherIsBetter: true,  description: 'Reported incidents, lighting, and gating' },
  AMENITY:      { label: 'Amenities',     icon: '🏪', higherIsBetter: true,  description: 'Proximity to supermarkets, hospitals, schools, banks' },
  WATER_SUPPLY: { label: 'Water Supply',  icon: '💧', higherIsBetter: true,  description: 'LWC coverage and borehole dependency' },
  CLEANLINESS:  { label: 'Cleanliness',   icon: '🧹', higherIsBetter: true,  description: 'LAWMA collection frequency and litter index' },
  INTERNET:     { label: 'Internet',      icon: '📶', higherIsBetter: true,  unit: 'Mbps',    description: 'Fibre availability and average download speed' },
}

export function formatMetricDetail(metricType: MetricType, rawData: Record<string, unknown>): string[] {
  switch (metricType) {
    case 'ELECTRICITY': return [
      `Provider: ${rawData.provider}`,
      `Avg supply: ${rawData.avgHoursPerDay} hrs/day`,
      rawData.hasIpp ? `IPP available: ${rawData.ippProvider ?? 'Yes'}` : 'No estate IPP',
      rawData.notes as string ?? '',
    ].filter(Boolean)
    case 'FLOOD_RISK': return [
      `Risk level: ${rawData.riskLevel}`,
      `Drainage: ${rawData.drainageQuality}`,
      (rawData.floodProneStreets as string[])?.length
        ? `Prone streets: ${(rawData.floodProneStreets as string[]).join(', ')}`
        : 'No significantly prone streets',
      rawData.notes as string ?? '',
    ].filter(Boolean)
    case 'ROAD_ACCESS': return [
      `Main roads: ${rawData.mainRoadCondition}`,
      `Inner streets: ${rawData.innerStreetCondition}`,
      `Peak traffic: ${rawData.peakTrafficIndex}/10`,
      rawData.notes as string ?? '',
    ].filter(Boolean)
    case 'SECURITY': return [
      rawData.isGated ? 'Gated area' : 'Open access',
      `Incidents (6 months): ${rawData.reportedIncidentsLast6Mo}`,
      rawData.hasPolicePost ? 'Police post present' : 'No police post',
      rawData.notes as string ?? '',
    ].filter(Boolean)
    case 'AMENITY': return [
      `Supermarkets: ${rawData.supermarketCount} (nearest ${rawData.closestSupermarketKm}km)`,
      `Hospitals: ${rawData.hospitalCount} (nearest ${rawData.closestHospitalKm}km)`,
      `Banks: ${rawData.bankCount} | Schools: ${rawData.schoolCount}`,
      `Restaurants: ${rawData.restaurantCount} | Gyms: ${rawData.gymCount}`,
    ].filter(Boolean)
    case 'WATER_SUPPLY': return [
      rawData.lwcCoverage ? 'Lagos Water Corp: Connected' : 'LWC: Not connected',
      `Borehole dependency: ${rawData.boreholeDependency}`,
      `Quality: ${rawData.waterQuality}`,
      rawData.dailySupplyHours ? `Piped supply: ${rawData.dailySupplyHours} hrs/day` : '',
      rawData.notes as string ?? '',
    ].filter(Boolean)
    case 'CLEANLINESS': return [
      `LAWMA collection: ${(rawData.lawmaFrequency as string)?.replace(/_/g, ' ')}`,
      `Open drains: ${rawData.openDrainDensity}`,
      `Litter index: ${rawData.litterIndex}/10 (lower is cleaner)`,
    ].filter(Boolean)
    case 'INTERNET': return [
      rawData.fiberAvailable ? 'Fibre internet available' : 'No fibre — mobile data only',
      `Providers: ${(rawData.providers as string[])?.join(', ')}`,
      `Avg speed: ${rawData.avgDownloadMbps} Mbps`,
      `Mobile signal: ${rawData.mobileSignalStrength}`,
    ].filter(Boolean)
    default: return []
  }
}
