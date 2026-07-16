'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { MapPin, Clock, Route, Layers, Zap, Navigation } from 'lucide-react'
import { cn, formatNaira } from '@/lib/utils'
import { LAGOS_CENTER, getCommuteTime, commuteColor } from '@/lib/map'
import type { MapMode, PlaceOfInterest, Listing } from '@/types'

interface NesteloMapProps {
  listings?: Listing[]
  selectedListingId?: string
  onListingSelect?: (id: string) => void
  initialMode?: MapMode
  className?: string
  showModeToggle?: boolean
  focusLat?: number
  focusLng?: number
}

export default function NesteloMap({
  listings = [], selectedListingId, onListingSelect,
  initialMode = 'COMMUTE', className, showModeToggle = true,
  focusLat, focusLng,
}: NesteloMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstance = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<any[]>([])
  const [mode, setMode] = useState<MapMode>(initialMode)
  const [isLoaded, setIsLoaded] = useState(false)
  const [savedPlaces, setSavedPlaces] = useState<PlaceOfInterest[]>([])
  const [addingPlace, setAddingPlace] = useState(false)
  const [newPlaceLabel, setNewPlaceLabel] = useState('')
  const [commuteResults, setCommuteResults] = useState<Record<string, { durationMinutes: number; distanceKm: number }>>({})
  const [loadingCommute, setLoadingCommute] = useState(false)

  useEffect(() => {
    async function initMap() {
      if (!mapRef.current) return
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ml: any = await import('maplibre-gl')
      await import('maplibre-gl/dist/maplibre-gl.css')
      const key = process.env.NEXT_PUBLIC_MAPTILER_KEY || ''
      const style = key
        ? `https://api.maptiler.com/maps/streets-v2/style.json?key=${key}`
        : 'https://demotiles.maplibre.org/style.json'

      const map = new ml.Map({
        container: mapRef.current,
        style,
        center: (focusLng && focusLat) ? [focusLng, focusLat] : LAGOS_CENTER,
        zoom: (focusLat && focusLng) ? 14 : 11,
      })

      map.on('load', () => {
        mapInstance.current = map
        setIsLoaded(true)
        if (listings.length > 0) renderMarkers(ml, map)
      })

      map.on('click', (e: { lngLat: { lng: number; lat: number } }) => {
        if (!addingPlace) return
        const place: PlaceOfInterest = {
          id: Date.now().toString(),
          label: newPlaceLabel || 'My Place',
          lat: e.lngLat.lat, lng: e.lngLat.lng, type: 'OTHER',
        }
        setSavedPlaces(prev => [...prev, place])
        setAddingPlace(false)
        setNewPlaceLabel('')
        renderPlaceMarker(ml, map, place)
      })
    }
    initMap()
    return () => { if (mapInstance.current) mapInstance.current.remove() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function renderMarkers(ml: any, map: any) {
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []
    listings.forEach(listing => {
      const isSelected = listing.id === selectedListingId
      const el = document.createElement('div')
      el.style.cssText = `display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;border-radius:9999px;cursor:pointer;border:2px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.25);transition:all 0.2s;width:${isSelected ? '48px' : '40px'};height:${isSelected ? '48px' : '40px'};background:${isSelected ? '#E63946' : '#1A1A2E'};color:white;`
      el.innerText = formatNaira(Number(listing.priceNaira)).replace('₦', '')
      el.addEventListener('click', e => { e.stopPropagation(); onListingSelect?.(listing.id) })
      const popup = new ml.Popup({ offset: 25, closeButton: false, maxWidth: '220px' })
      popup.setHTML(`<div style="font-family:sans-serif;padding:4px"><div style="font-weight:700;font-size:13px;color:#1A1A2E">${listing.title}</div><div style="color:#E63946;font-weight:700;font-size:14px;margin-top:4px">${formatNaira(Number(listing.priceNaira))}/${listing.pricePeriod === 'PER_YEAR' ? 'yr' : 'mo'}</div><div style="font-size:11px;color:#6B7280;margin-top:2px">${listing.bedrooms} bed · ${listing.neighbourhood?.name ?? ''}</div>${listing.nesteloScore ? `<div style="font-size:11px;color:#16a34a;margin-top:4px">Nestelo Score: ${listing.nesteloScore}/100</div>` : ''}</div>`)
      // @ts-ignore
      const marker = new ml.Marker({ element: el }).setLngLat([listing.lng, listing.lat]).setPopup(popup).addTo(map)
      markersRef.current.push(marker)
    })
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function renderPlaceMarker(ml: any, map: any, place: PlaceOfInterest) {
    const el = document.createElement('div')
    el.style.cssText = 'display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:9999px;background:#7C3AED;color:white;font-size:16px;border:2px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.25);'
    el.innerHTML = '📍'; el.title = place.label
    // @ts-ignore
    new ml.Marker({ element: el }).setLngLat([place.lng, place.lat]).addTo(map)
  }

  const computeCommutes = useCallback(async () => {
    if (!savedPlaces.length || !listings.length) return
    setLoadingCommute(true)
    const place = savedPlaces[savedPlaces.length - 1]
    const results: Record<string, { durationMinutes: number; distanceKm: number }> = {}
    await Promise.all(listings.slice(0, 15).map(async l => {
      results[l.id] = await getCommuteTime(l.lng, l.lat, place.lng, place.lat)
    }))
    setCommuteResults(results)
    setLoadingCommute(false)
  }, [savedPlaces, listings])

  useEffect(() => {
    if (mode === 'COMMUTE' && savedPlaces.length > 0) computeCommutes()
  }, [mode, savedPlaces, computeCommutes])

  const MODES = [
    { id: 'COMMUTE' as MapMode, label: 'Commute', icon: Clock },
    { id: 'COMPARE' as MapMode, label: 'Compare', icon: Route },
    { id: 'WALKABILITY' as MapMode, label: 'Walk', icon: Layers },
  ]

  return (
    <div className={cn('relative flex flex-col rounded-2xl overflow-hidden border border-gray-100 shadow-sm bg-white', className)}>
      {showModeToggle && (
        <div className="flex items-center gap-1 p-2.5 border-b border-gray-100 bg-gray-50 z-10 flex-shrink-0">
          {MODES.map(m => (
            <button key={m.id} onClick={() => setMode(m.id)} className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all', mode === m.id ? 'bg-brand text-white' : 'text-gray-500 hover:bg-gray-100')}>
              <m.icon className="w-3 h-3" />{m.label}
            </button>
          ))}
          <div className="flex-1" />
          {mode === 'COMMUTE' && (
            <button onClick={() => setAddingPlace(true)} className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all', addingPlace ? 'bg-accent text-white border-accent' : 'bg-white text-brand border-gray-200 hover:border-brand')}>
              <MapPin className="w-3 h-3" />{addingPlace ? 'Click map to pin' : '+ Add Place'}
            </button>
          )}
        </div>
      )}
      {addingPlace && (
        <div className="flex items-center gap-2 px-3 py-2 bg-accent/5 border-b border-accent/20 z-10">
          <Navigation className="w-4 h-4 text-accent flex-shrink-0" />
          <input autoFocus value={newPlaceLabel} onChange={e => setNewPlaceLabel(e.target.value)}
            placeholder="Label this place (e.g. My Office)" onKeyDown={e => e.key === 'Escape' && setAddingPlace(false)}
            className="flex-1 text-xs outline-none bg-transparent text-brand placeholder:text-gray-400" />
          <button onClick={() => setAddingPlace(false)} className="text-xs text-gray-400">Cancel</button>
        </div>
      )}
      {savedPlaces.length > 0 && mode === 'COMMUTE' && (
        <div className="flex items-center gap-2 px-3 py-2 bg-purple-50 border-b border-purple-100 z-10 overflow-x-auto">
          <span className="text-xs text-purple-700 font-medium whitespace-nowrap">Pinned:</span>
          {savedPlaces.map(p => (
            <div key={p.id} className="flex items-center gap-1 bg-purple-100 text-purple-800 rounded-full px-2.5 py-1 text-xs whitespace-nowrap">
              📍 {p.label}
              <button onClick={() => setSavedPlaces(prev => prev.filter(x => x.id !== p.id))} className="ml-1 text-purple-400 hover:text-purple-800">×</button>
            </div>
          ))}
          {loadingCommute && <span className="text-xs text-gray-400 animate-pulse">Computing commutes…</span>}
        </div>
      )}
      {Object.keys(commuteResults).length > 0 && mode === 'COMMUTE' && (
        <div className="flex items-center gap-3 px-3 py-2 bg-brand/5 border-b border-gray-100 z-10">
          <Clock className="w-3.5 h-3.5 text-brand flex-shrink-0" />
          <span className="text-xs text-gray-500 whitespace-nowrap">From {savedPlaces[savedPlaces.length - 1]?.label}:</span>
          {[['< 20min', '#16a34a'], ['20–40min', '#d97706'], ['> 40min', '#dc2626']].map(([l, c]) => (
            <span key={l} className="text-xs font-medium whitespace-nowrap" style={{ color: c }}>● {l}</span>
          ))}
        </div>
      )}
      <div className="relative flex-1" style={{ minHeight: '380px' }}>
        <div ref={mapRef} className="absolute inset-0" />
        {!isLoaded && (
          <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-20">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs text-gray-500">Loading Lagos map…</p>
            </div>
          </div>
        )}
        <div className="absolute bottom-8 left-3 z-10 bg-white/90 backdrop-blur rounded-xl border border-gray-200 shadow-sm p-2.5">
          <div className="text-[10px] font-semibold text-gray-600 mb-2 flex items-center gap-1">
            <Zap className="w-3 h-3 text-yellow-500" /> Power Zones
          </div>
          {[['EKEDC (Island)', 'bg-blue-500'], ['IKEDC (Mainland)', 'bg-green-600'], ['Mixed / IPP', 'bg-purple-500']].map(([l, c]) => (
            <div key={l} className="flex items-center gap-1.5 text-[10px] text-gray-600 mb-1 last:mb-0">
              <span className={`w-2.5 h-2.5 rounded-sm ${c} flex-shrink-0`} />{l}
            </div>
          ))}
        </div>
        <div className="absolute bottom-2 right-2 z-10 text-[9px] text-gray-400 bg-white/80 px-1.5 py-0.5 rounded">
          © MapTiler © OpenStreetMap
        </div>
      </div>
    </div>
  )
}
