'use client'
import { useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { Bed, Bath, Home, MapPin, CheckCircle, Zap, Phone, MessageSquare, ChevronLeft, Eye, Heart, Share2, AlertCircle } from 'lucide-react'
import { cn, formatNairaFull, bedroomLabel, pricePeriodLabel, scoreColor, scoreLabel } from '@/lib/utils'
import NidDashboard from '@/components/nid/NidDashboard'
import PropertyDecisionPanel from '@/components/ai/PropertyDecisionPanel'
import type { Listing } from '@/types'

const NesteloMap = dynamic(() => import('@/components/map/NesteloMap'), { ssr: false })

const DEMO: Listing = {
  id: '1', title: '2 Bedroom Flat — Admiralty Way, Lekki Phase 1',
  description: "Well-maintained 2-bedroom flat in the heart of Lekki Phase 1. Features a spacious living room, modern kitchen, and two en-suite bathrooms. The estate has 24/7 security and CCTV. Generator runs 20+ hours daily. Water is provided by a communal borehole with storage tank. Perfect for young professionals seeking a secure, well-serviced home close to VI.",
  propertyType: 'FLAT', listingType: 'RENT', bedrooms: 2, bathrooms: 2, toilets: 2, size: 95,
  priceNaira: 2200000, pricePeriod: 'PER_YEAR', address: '14 Admiralty Way, Lekki Phase 1, Lagos',
  street: 'Admiralty Way', neighbourhoodId: 'n-1', lat: 6.4474, lng: 3.4715,
  photoUrls: [], amenities: ['generator', 'security', '24hr_water', 'cctv', 'intercom', 'parking'],
  agentId: 'a1', verificationStatus: 'VERIFIED', aiQualityScore: 8.2, aiFlags: [], nesteloScore: 78,
  isActive: true, viewCount: 142, inquiryCount: 18, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  agent: { id: 'a1', email: 'agent@nestelo.ng', name: 'Chukwudi Emmanuel', phone: '+2348012345678', role: 'AGENT', createdAt: new Date().toISOString() },
  neighbourhood: {
    id: 'n-1', slug: 'lekki-phase-1', name: 'Lekki Phase 1', zone: 'ISLAND', lga: 'Eti-Osa',
    centerLat: 6.4474, centerLng: 3.4715, compositeScore: 7.2,
    electricityZone: 'EKEDC', electricityFeederId: 'EKEDC-LEKKI-BD-01', lastUpdated: new Date().toISOString(),
    nidMetrics: [
      { id: 'm1', neighbourhoodId: 'n-1', metricType: 'ELECTRICITY', score: 7.5, rawData: { provider: 'EKEDC', feederId: 'EKEDC-LEKKI-BD-01', avgHoursPerDay: 11, hasIpp: true, ippProvider: 'Mojec (some estates)', hasSolarBackup: false, notes: 'Admiralty Way averages 14+ hrs. Inner streets 8–10 hrs.' }, source: 'field-research-v1', updatedAt: new Date().toISOString() },
      { id: 'm2', neighbourhoodId: 'n-1', metricType: 'FLOOD_RISK', score: 6.0, rawData: { riskLevel: 'MEDIUM', drainageQuality: 'FAIR', floodProneStreets: ['Freedom Way (low areas)', 'Kusenla Road'], safeStreets: ['Admiralty Way', 'Chevron Drive'], notes: 'Rainy season causes temporary flooding on inner streets.' }, source: 'field-research-v1', updatedAt: new Date().toISOString() },
      { id: 'm3', neighbourhoodId: 'n-1', metricType: 'SECURITY', score: 8.0, rawData: { isGated: false, hasPolicePost: true, hasSecurityLighting: true, reportedIncidentsLast6Mo: 8, neighbourhoodWatch: true, riskLevel: 'LOW' }, source: 'field-research-v1', updatedAt: new Date().toISOString() },
      { id: 'm4', neighbourhoodId: 'n-1', metricType: 'AMENITY', score: 9.0, rawData: { supermarketCount: 12, pharmacyCount: 18, hospitalCount: 6, bankCount: 15, schoolCount: 22, restaurantCount: 80, gymCount: 14, closestHospitalKm: 0.8, closestSupermarketKm: 0.3 }, source: 'field-research-v1', updatedAt: new Date().toISOString() },
      { id: 'm5', neighbourhoodId: 'n-1', metricType: 'ROAD_ACCESS', score: 6.5, rawData: { mainRoadCondition: 'GOOD', innerStreetCondition: 'FAIR', peakTrafficIndex: 7, alternativeRoutes: 2, notes: 'Lekki-Epe Expressway severely congested 7–9am and 5–8pm.' }, source: 'field-research-v1', updatedAt: new Date().toISOString() },
      { id: 'm6', neighbourhoodId: 'n-1', metricType: 'WATER_SUPPLY', score: 5.5, rawData: { lwcCoverage: false, boreholeDependency: 'HIGH', waterQuality: 'FAIR', dailySupplyHours: 0, notes: 'Almost entirely borehole-dependent.' }, source: 'field-research-v1', updatedAt: new Date().toISOString() },
      { id: 'm7', neighbourhoodId: 'n-1', metricType: 'CLEANLINESS', score: 7.0, rawData: { lawmaFrequency: 'TWICE_WEEKLY', openDrainDensity: 'MEDIUM', litterIndex: 4 }, source: 'field-research-v1', updatedAt: new Date().toISOString() },
      { id: 'm8', neighbourhoodId: 'n-1', metricType: 'INTERNET', score: 9.5, rawData: { fiberAvailable: true, providers: ['Spectranet', 'SWIFT Fibre', 'MTN Fibre', 'Smile'], avgDownloadMbps: 28, mobileSignalStrength: 'EXCELLENT' }, source: 'field-research-v1', updatedAt: new Date().toISOString() },
    ],
  },
}

const AMENITY_LABELS: Record<string, string> = {
  generator: '⚡ Generator', security: '🔒 Security', '24hr_water': '💧 24hr Water',
  cctv: '📷 CCTV', intercom: '🔔 Intercom', parking: '🚗 Parking',
  gym: '💪 Gym', pool: '🏊 Pool', boys_quarter: '🏠 BQ', solar: '☀️ Solar',
  prepaid_meter: '🔌 Prepaid Meter', internet: '📶 Internet',
}

export default function PropertyDetailPage() {
  const [listing] = useState<Listing>(DEMO)
  const [saved, setSaved] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'nid' | 'decision' | 'map'>('overview')
  const n = listing.neighbourhood
  const nidScore = n?.compositeScore ?? 0

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link href="/search" className="flex items-center gap-1.5 text-gray-500 hover:text-brand text-sm"><ChevronLeft className="w-4 h-4" /> Back</Link>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-xs text-gray-400"><Eye className="w-3.5 h-3.5" /> {listing.viewCount} views</div>
          <button onClick={() => setSaved(v => !v)} className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand border border-gray-200 rounded-lg px-3 py-1.5">
            <Heart className={cn('w-4 h-4', saved && 'fill-accent text-accent')} /> Save
          </button>
          <button className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5"><Share2 className="w-4 h-4" /> Share</button>
        </div>
      </nav>
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Photo */}
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
              <div className="aspect-[16/9] bg-gradient-to-br from-brand/10 to-brand/5 flex items-center justify-center relative">
                <div className="text-center"><Home className="w-16 h-16 text-brand/20 mx-auto mb-2" /><p className="text-xs text-gray-400">Photos coming soon</p></div>
                {listing.verificationStatus === 'VERIFIED' && (
                  <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-green-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow">
                    <CheckCircle className="w-3.5 h-3.5" /> Nestelo Verified
                  </div>
                )}
                {listing.nesteloScore && (
                  <div className="absolute top-4 right-4 bg-white rounded-xl px-3 py-1.5 shadow-md">
                    <div className="text-[10px] text-gray-500 font-medium">Nestelo Score</div>
                    <div className="text-lg font-black" style={{ color: scoreColor(listing.nesteloScore / 10) }}>{listing.nesteloScore}</div>
                  </div>
                )}
              </div>
            </div>
            {/* Title */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h1 className="text-xl font-bold text-brand leading-snug mb-1">{listing.title}</h1>
                  <div className="flex items-center gap-1.5 text-sm text-gray-500"><MapPin className="w-4 h-4 text-accent flex-shrink-0" />{listing.address}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-2xl font-black text-brand">{formatNairaFull(Number(listing.priceNaira))}</div>
                  <div className="text-sm text-gray-500">{pricePeriodLabel(listing.pricePeriod)}</div>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-1.5 text-sm text-gray-700"><Bed className="w-4 h-4 text-gray-400" /><span className="font-medium">{bedroomLabel(listing.bedrooms)}</span></div>
                <div className="flex items-center gap-1.5 text-sm text-gray-700"><Bath className="w-4 h-4 text-gray-400" /><span className="font-medium">{listing.bathrooms} Bath</span></div>
                {listing.size && <div className="text-sm text-gray-700 font-medium">{listing.size} sqm</div>}
                <div className="flex items-center gap-1 ml-auto"><Zap className="w-4 h-4 text-yellow-500" /><span className="text-xs font-medium text-gray-600">{n?.electricityZone}</span></div>
              </div>
              {listing.aiFlags && listing.aiFlags.length > 0 && (
                <div className="mt-3 flex items-start gap-2 p-3 bg-amber-50 rounded-xl border border-amber-100">
                  <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div><div className="text-xs font-semibold text-amber-700 mb-1">AI Review Flags</div>{listing.aiFlags.map((f, i) => <div key={i} className="text-xs text-amber-600">{f}</div>)}</div>
                </div>
              )}
            </div>
            {/* Tabs */}
            <div className="flex gap-1 bg-white rounded-xl p-1 border border-gray-100">
              {[{ id: 'overview', label: 'Overview' }, { id: 'nid', label: '📊 NID Data' }, { id: 'decision', label: '🧠 AI Decision' }, { id: 'map', label: '🗺️ Map' }].map(t => (
                <button key={t.id} onClick={() => setActiveTab(t.id as typeof activeTab)}
                  className={cn('flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors', activeTab === t.id ? 'bg-brand text-white' : 'text-gray-500 hover:bg-gray-50')}>
                  {t.label}
                </button>
              ))}
            </div>
            {activeTab === 'overview' && (
              <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-5">
                <div><h3 className="font-semibold text-brand mb-2">Description</h3><p className="text-sm text-gray-600 leading-relaxed">{listing.description}</p></div>
                {listing.amenities.length > 0 && (
                  <div><h3 className="font-semibold text-brand mb-3">Amenities</h3>
                    <div className="flex flex-wrap gap-2">{listing.amenities.map(a => <span key={a} className="bg-brand/5 text-brand text-xs font-medium px-3 py-1.5 rounded-full border border-brand/10">{AMENITY_LABELS[a] ?? a.replace(/_/g, ' ')}</span>)}</div>
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-brand mb-3">Estimated Cost Breakdown</h3>
                  <div className="space-y-2 text-sm">
                    {[
                      ['Annual rent', formatNairaFull(Number(listing.priceNaira))],
                      ['Agency fee (10%)', formatNairaFull(Number(listing.priceNaira) * 0.1)],
                      ['Agreement fee (10%)', formatNairaFull(Number(listing.priceNaira) * 0.1)],
                      ['Caution deposit', 'Negotiable (₦50k–₦200k typical)'],
                      ['EKEDC prepaid + gen fuel', '~₦30k–₦80k/month est.'],
                    ].map(([l, v]) => (
                      <div key={l} className="flex items-center justify-between py-2 border-b border-gray-50">
                        <span className="text-gray-500">{l}</span><span className="font-medium text-brand">{v}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">* Confirm exact amounts with the agent before signing.</p>
                </div>
              </div>
            )}
            {activeTab === 'nid' && n && (
              <div className="bg-white rounded-2xl p-5 border border-gray-100">
                <NidDashboard metrics={n.nidMetrics ?? []} compositeScore={n.compositeScore} neighbourhoodName={n.name} electricityZone={n.electricityZone} />
              </div>
            )}
            {activeTab === 'decision' && <PropertyDecisionPanel listing={listing} />}
            {activeTab === 'map' && (
              <div className="h-[480px]"><NesteloMap listings={[listing]} focusLat={listing.lat} focusLng={listing.lng} showModeToggle className="h-full w-full" /></div>
            )}
          </div>
          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 sticky top-20">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-brand flex items-center justify-center text-white font-bold text-lg">{listing.agent?.name?.[0] ?? 'A'}</div>
                <div>
                  <div className="font-semibold text-brand text-sm">{listing.agent?.name ?? 'Agent'}</div>
                  <div className="flex items-center gap-1 mt-0.5"><CheckCircle className="w-3 h-3 text-green-500" /><span className="text-xs text-green-600 font-medium">KYC Verified</span></div>
                </div>
              </div>
              <div className="space-y-3">
                <a href={`tel:${listing.agent?.phone}`} className="flex items-center justify-center gap-2 w-full bg-brand text-white font-semibold py-3 rounded-xl text-sm hover:bg-accent transition-colors"><Phone className="w-4 h-4" /> Call Agent</a>
                <button className="flex items-center justify-center gap-2 w-full border-2 border-brand text-brand font-semibold py-3 rounded-xl text-sm hover:bg-brand hover:text-white transition-colors"><MessageSquare className="w-4 h-4" /> Send Message</button>
              </div>
              <p className="text-[11px] text-gray-400 text-center mt-3">Nestelo-verified agents are KYC-approved. Report issues to support.</p>
            </div>
            {n && (
              <div className="bg-white rounded-2xl p-4 border border-gray-100">
                <div className="text-xs font-semibold text-gray-500 mb-3">Neighbourhood Score</div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="text-3xl font-black" style={{ color: scoreColor(nidScore) }}>{nidScore}</div>
                  <div><div className="text-sm font-semibold text-brand">{n.name}</div><div className="text-xs font-medium" style={{ color: scoreColor(nidScore) }}>{scoreLabel(nidScore)}</div></div>
                </div>
                <Link href={`/neighbourhood/${n.slug}`} className="text-xs text-brand font-medium underline">View full neighbourhood report →</Link>
              </div>
            )}
            <div className="bg-brand rounded-2xl p-4 cursor-pointer hover:bg-brand/90 transition-colors" onClick={() => setActiveTab('decision')}>
              <div className="text-white font-semibold text-sm mb-1">🧠 Is this worth it?</div>
              <p className="text-white/70 text-xs mb-3">Let Nestelo AI analyse this property and give you a verdict.</p>
              <div className="bg-accent text-white text-xs font-bold px-3 py-1.5 rounded-lg inline-block">Get AI Verdict</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
