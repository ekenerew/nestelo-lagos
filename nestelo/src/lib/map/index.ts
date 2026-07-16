export const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? ''
export const LAGOS_CENTER: [number, number] = [3.3792, 6.5244]
export const LAGOS_BOUNDS: [number, number, number, number] = [3.0985, 6.3933, 3.7284, 6.7022]

export interface CommuteData {
  durationMinutes: number
  distanceKm: number
  mode: 'driving' | 'walking' | 'cycling'
}

export async function getCommuteTime(
  fromLng: number, fromLat: number,
  toLng: number, toLat: number,
  mode: 'driving-car' | 'foot-walking' | 'cycling-regular' = 'driving-car'
): Promise<CommuteData> {
  try {
    const res = await fetch('https://api.openrouteservice.org/v2/directions/' + mode, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': process.env.ORS_API_KEY ?? '' },
      body: JSON.stringify({ coordinates: [[fromLng, fromLat], [toLng, toLat]], units: 'km' }),
    })
    if (!res.ok) throw new Error('ORS failed')
    const data = await res.json()
    const s = data.routes?.[0]?.summary
    return {
      durationMinutes: Math.round((s?.duration ?? 0) / 60),
      distanceKm: Math.round((s?.distance ?? 0) * 10) / 10,
      mode: mode === 'driving-car' ? 'driving' : mode === 'foot-walking' ? 'walking' : 'cycling',
    }
  } catch {
    const dist = haversineKm(fromLat, fromLng, toLat, toLng)
    const speeds: Record<string, number> = { 'driving-car': 25, 'foot-walking': 5, 'cycling-regular': 12 }
    return {
      durationMinutes: Math.round((dist / speeds[mode]) * 60),
      distanceKm: Math.round(dist * 10) / 10,
      mode: mode === 'driving-car' ? 'driving' : mode === 'foot-walking' ? 'walking' : 'cycling',
    }
  }
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function toRad(d: number) { return (d * Math.PI) / 180 }

export const NEIGHBOURHOOD_COLORS: Record<string, string> = {
  'lekki-phase-1': '#E63946', 'victoria-island': '#457B9D', 'ikoyi': '#2A9D8F',
  'ajah': '#E9C46A', 'yaba': '#F4A261', 'ikeja-gra': '#264653',
  'surulere': '#8338EC', 'maryland': '#3A86FF', 'gbagada': '#06D6A0', 'ojodu-berger': '#FB5607',
}

export function commuteColor(minutes: number): string {
  if (minutes < 20) return '#16a34a'
  if (minutes < 40) return '#d97706'
  return '#dc2626'
}
