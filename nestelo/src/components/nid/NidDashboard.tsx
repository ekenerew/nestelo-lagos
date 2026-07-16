'use client'
import { useState } from 'react'
import { Zap, Shield, Droplets, Wifi, Trash2, ShoppingBag, Car, Waves, ChevronDown, ChevronUp, Info } from 'lucide-react'
import { cn, scoreColor, scoreLabel } from '@/lib/utils'
import { METRIC_CONFIG, formatMetricDetail } from '@/lib/nid/calculator'
import type { NidMetric, MetricType } from '@/types'

const METRIC_ICONS: Record<MetricType, React.ElementType> = {
  ELECTRICITY: Zap, FLOOD_RISK: Waves, ROAD_ACCESS: Car, SECURITY: Shield,
  AMENITY: ShoppingBag, WATER_SUPPLY: Droplets, CLEANLINESS: Trash2, INTERNET: Wifi,
}

const ELEC_BADGE: Record<string, { label: string; color: string; bg: string }> = {
  EKEDC:  { label: 'EKEDC',  color: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200' },
  IKEDC:  { label: 'IKEDC',  color: 'text-green-700',  bg: 'bg-green-50 border-green-200' },
  IPP:    { label: 'IPP',    color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
  MIXED:  { label: 'MIXED',  color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' },
}

function ScoreArc({ score, size = 80 }: { score: number; size?: number }) {
  const color = scoreColor(score), r = size * 0.38, cx = size / 2, cy = size / 2
  const circ = 2 * Math.PI * r, dash = (score / 10) * circ
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F3F4F6" strokeWidth={size * 0.06} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={size * 0.06}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} className="nid-ring" />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize={size * 0.22} fontWeight="800" fill={color}>{score.toFixed(1)}</text>
      <text x={cx} y={cy + size * 0.16} textAnchor="middle" fontSize={size * 0.11} fill="#9CA3AF">/10</text>
    </svg>
  )
}

function MetricCard({ metric, compact }: { metric: NidMetric; compact: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const config = METRIC_CONFIG[metric.metricType]
  const Icon = METRIC_ICONS[metric.metricType]
  const color = scoreColor(metric.score)
  const label = scoreLabel(metric.score)
  const details = formatMetricDetail(metric.metricType, metric.rawData as Record<string, unknown>)

  if (compact) return (
    <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
      <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}15` }}>
        <Icon className="w-4 h-4" style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-gray-600 truncate">{config.label}</span>
          <span className="text-xs font-bold ml-2 flex-shrink-0" style={{ color }}>{metric.score}/10</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${metric.score * 10}%`, backgroundColor: color }} />
        </div>
      </div>
    </div>
  )

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-gray-200 hover:shadow-sm transition-all">
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 flex items-center gap-3 text-left">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}15` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-semibold text-brand">{config.label}</span>
            <div className="flex items-center gap-2 flex-shrink-0 ml-2">
              <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ color, backgroundColor: `${color}15` }}>{label}</span>
              <span className="text-sm font-bold" style={{ color }}>{metric.score.toFixed(1)}</span>
            </div>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-1.5 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${metric.score * 10}%`, backgroundColor: color }} />
          </div>
          <p className="text-xs text-gray-400 truncate">{config.description}</p>
        </div>
        <div className="flex-shrink-0 ml-2 text-gray-300">{expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</div>
      </button>
      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-50">
          <div className="space-y-1.5 mt-3">
            {details.map((d, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-gray-600">
                <div className="w-1 h-1 rounded-full bg-gray-300 mt-1.5 flex-shrink-0" />{d}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-400">
            <Info className="w-3 h-3" />
            Source: {metric.source} · Updated {new Date(metric.updatedAt).toLocaleDateString('en-NG', { month: 'short', year: 'numeric' })}
          </div>
        </div>
      )}
    </div>
  )
}

interface NidDashboardProps {
  metrics: NidMetric[]
  compositeScore: number
  neighbourhoodName: string
  electricityZone: string
  compact?: boolean
}

export default function NidDashboard({ metrics, compositeScore, neighbourhoodName, electricityZone, compact = false }: NidDashboardProps) {
  const badge = ELEC_BADGE[electricityZone] ?? ELEC_BADGE.MIXED
  const color = scoreColor(compositeScore)
  const label = scoreLabel(compositeScore)
  const ORDER: MetricType[] = ['ELECTRICITY','SECURITY','FLOOD_RISK','ROAD_ACCESS','AMENITY','WATER_SUPPLY','CLEANLINESS','INTERNET']
  const sorted = [...metrics].sort((a, b) => ORDER.indexOf(a.metricType) - ORDER.indexOf(b.metricType))

  if (compact) return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-brand">Neighbourhood Score</span>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${badge.bg} ${badge.color}`}>{badge.label}</span>
          <span className="text-sm font-bold" style={{ color }}>{compositeScore}/10</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">{sorted.map(m => <MetricCard key={m.metricType} metric={m} compact />)}</div>
    </div>
  )

  return (
    <div>
      <div className="bg-brand rounded-2xl p-5 mb-5 flex items-center gap-5">
        <ScoreArc score={compositeScore} size={88} />
        <div className="flex-1 min-w-0">
          <div className="text-white/60 text-xs font-medium mb-1">NID Composite Score</div>
          <div className="text-white text-xl font-bold mb-2">{neighbourhoodName}</div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ color: '#fff', backgroundColor: color }}>{label}</span>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${badge.bg} ${badge.color}`}>{badge.label} Zone</span>
          </div>
          <p className="text-white/50 text-xs mt-2 leading-relaxed">
            {compositeScore >= 7.5 ? 'Strong across most metrics. A solid Nestelo pick.' : compositeScore >= 6 ? 'Decent overall — check electricity and flood specifics.' : 'Significant concerns. Review each metric carefully.'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 mb-4 p-3 bg-gray-50 rounded-xl">
        <Info className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <p className="text-xs text-gray-500">Metrics weighted by Lagos resident priorities: Electricity (25%), Security (20%), Flood (15%), Roads (15%), Amenities (10%), Water (7%), Cleanliness (5%), Internet (3%).</p>
      </div>
      <div className="space-y-3">{sorted.map(m => <MetricCard key={m.metricType} metric={m} compact={false} />)}</div>
      <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-2">
        <Info className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700">Electricity hours are averages — individual feeders within a neighbourhood vary. Verify with current building tenants before committing.</p>
      </div>
    </div>
  )
}
