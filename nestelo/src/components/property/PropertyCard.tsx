'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Heart, Zap, Shield, Waves, MapPin, Bed, Bath, CheckCircle, AlertCircle } from 'lucide-react'
import { cn, formatNaira, pricePeriodLabel, bedroomLabel, scoreColor } from '@/lib/utils'
import type { Listing } from '@/types'

interface PropertyCardProps {
  listing: Listing
  commuteMinutes?: number
  className?: string
  onSave?: (id: string) => void
  isSaved?: boolean
}

export default function PropertyCard({ listing, commuteMinutes, className, onSave, isSaved = false }: PropertyCardProps) {
  const [saved, setSaved] = useState(isSaved)
  const [imgError, setImgError] = useState(false)
  const n = listing.neighbourhood
  const elecScore = n?.nidMetrics?.find(m => m.metricType === 'ELECTRICITY')?.score
  const floodScore = n?.nidMetrics?.find(m => m.metricType === 'FLOOD_RISK')?.score
  const secScore = n?.nidMetrics?.find(m => m.metricType === 'SECURITY')?.score
  const pricePerYear = listing.pricePeriod === 'PER_MONTH' ? Number(listing.priceNaira) * 12 : Number(listing.priceNaira)
  const elecDot: Record<string, string> = { EKEDC: 'bg-blue-500', IKEDC: 'bg-green-600', MIXED: 'bg-purple-500', IPP: 'bg-orange-500' }

  return (
    <Link href={`/property/${listing.id}`} className={cn('nestelo-card block bg-white rounded-2xl border border-gray-100 overflow-hidden', className)}>
      <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
        {!imgError && listing.photoUrls?.[0] ? (
          <img src={listing.photoUrls[0]} alt={listing.title} className="w-full h-full object-cover" onError={() => setImgError(true)} loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand/10 to-brand/5">
            <MapPin className="w-10 h-10 text-brand/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {listing.verificationStatus === 'VERIFIED' && (
            <span className="flex items-center gap-1 bg-green-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
              <CheckCircle className="w-2.5 h-2.5" /> Verified
            </span>
          )}
          <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full text-white', listing.listingType === 'RENT' ? 'bg-brand' : listing.listingType === 'SALE' ? 'bg-accent' : 'bg-purple-600')}>
            {listing.listingType === 'SHORT_LET' ? 'Short Let' : listing.listingType}
          </span>
        </div>
        <button onClick={e => { e.preventDefault(); setSaved(v => !v); onSave?.(listing.id) }}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 hover:bg-white shadow-sm">
          <Heart className={cn('w-4 h-4', saved ? 'fill-accent text-accent' : 'text-gray-400')} />
        </button>
        <div className="absolute bottom-3 left-3">
          <span className="text-white font-bold text-lg drop-shadow">{formatNaira(pricePerYear)}</span>
          <span className="text-white/80 text-xs ml-1">{pricePeriodLabel(listing.pricePeriod)}</span>
        </div>
        {commuteMinutes !== undefined && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur rounded-full px-2 py-1">
            <MapPin className="w-3 h-3 text-accent" />
            <span className="text-[10px] font-bold text-brand">{commuteMinutes}min</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-brand text-sm leading-snug truncate">{listing.title}</h3>
        <div className="flex items-center gap-1 mt-0.5 mb-2">
          <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
          <span className="text-xs text-gray-500 truncate">{n?.name ?? 'Lagos'}</span>
        </div>
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center gap-1 text-xs text-gray-600"><Bed className="w-3.5 h-3.5 text-gray-400" />{bedroomLabel(listing.bedrooms)}</div>
          <div className="flex items-center gap-1 text-xs text-gray-600"><Bath className="w-3.5 h-3.5 text-gray-400" />{listing.bathrooms} Bath</div>
          {listing.size && <span className="text-xs text-gray-500">{listing.size}sqm</span>}
        </div>
        <div className="flex items-center gap-2 pt-3 border-t border-gray-50">
          <div className="flex items-center gap-1 flex-1 min-w-0">
            <div className={cn('w-2 h-2 rounded-full flex-shrink-0', elecDot[n?.electricityZone ?? 'EKEDC'])} />
            <Zap className="w-3 h-3 text-yellow-500 flex-shrink-0" />
            <span className="text-[11px] text-gray-600 truncate">{elecScore ? `${elecScore}/10` : n?.electricityZone}</span>
          </div>
          {floodScore !== undefined && (
            <div className="flex items-center gap-1">
              <Waves className="w-3 h-3 text-blue-400 flex-shrink-0" />
              <span className="text-[11px] text-gray-600">{floodScore >= 7 ? 'Safe' : floodScore >= 5 ? 'Mod' : 'Risk'}</span>
            </div>
          )}
          {secScore !== undefined && (
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span className="text-[11px] text-gray-600">{secScore}/10</span>
            </div>
          )}
          {n?.compositeScore !== undefined && (
            <div className="ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ color: scoreColor(n.compositeScore), backgroundColor: `${scoreColor(n.compositeScore)}15` }}>
              NID {n.compositeScore}
            </div>
          )}
        </div>
        {listing.aiFlags && listing.aiFlags.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5 p-2 bg-amber-50 rounded-lg">
            <AlertCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
            <span className="text-[11px] text-amber-700 truncate">{listing.aiFlags[0]}</span>
          </div>
        )}
      </div>
    </Link>
  )
}
