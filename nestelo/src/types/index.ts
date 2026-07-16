// ─────────────────────────────────────────────────────────────────────────────
// NESTELO LAGOS — Core Type Definitions
// ─────────────────────────────────────────────────────────────────────────────

export type Zone = 'ISLAND' | 'MAINLAND'
export type MetricType = 'ELECTRICITY' | 'FLOOD_RISK' | 'ROAD_ACCESS' | 'SECURITY' | 'AMENITY' | 'WATER_SUPPLY' | 'CLEANLINESS' | 'INTERNET'
export type PropertyType = 'FLAT' | 'DUPLEX' | 'BUNGALOW' | 'TERRACE' | 'DETACHED' | 'SEMI_DETACHED' | 'STUDIO' | 'ROOM_AND_PARLOUR' | 'SHOP' | 'OFFICE' | 'WAREHOUSE'
export type ListingType = 'RENT' | 'SALE' | 'SHORT_LET'
export type PricePeriod = 'PER_YEAR' | 'PER_MONTH' | 'OUTRIGHT'
export type UserRole = 'SEEKER' | 'AGENT' | 'DEVELOPER' | 'ADMIN'
export type ListingStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED'
export type ElectricityZone = 'EKEDC' | 'IKEDC' | 'IPP' | 'MIXED'

export interface Neighbourhood {
  id: string
  slug: string
  name: string
  zone: Zone
  lga: string
  description?: string
  centerLat: number
  centerLng: number
  compositeScore: number
  electricityZone: ElectricityZone
  electricityFeederId?: string
  lastUpdated: string
  nidMetrics?: NidMetric[]
  _count?: { listings: number }
}

export type NidRawData = Record<string, unknown>

export interface NidMetric {
  id: string
  neighbourhoodId: string
  metricType: MetricType
  score: number
  rawData: NidRawData
  source: string
  updatedAt: string
  createdAt?: string
}

export interface Listing {
  id: string
  title: string
  description: string
  propertyType: PropertyType
  listingType: ListingType
  bedrooms: number
  bathrooms: number
  toilets: number
  size?: number
  priceNaira: number
  pricePeriod: PricePeriod
  address: string
  street?: string
  neighbourhoodId: string
  neighbourhood?: Neighbourhood
  lat: number
  lng: number
  photoUrls: string[]
  videoUrl?: string
  amenities: string[]
  agentId: string
  agent?: User
  verificationStatus: ListingStatus
  aiQualityScore?: number
  aiFlags?: string[]
  nesteloScore?: number
  isActive: boolean
  viewCount: number
  inquiryCount: number
  createdAt: string
  updatedAt: string
}

export interface User {
  id: string
  email: string
  name?: string
  phone?: string
  role: UserRole
  avatar?: string
  createdAt: string
}

export type DecisionMode = 'VERDICT' | 'SCORE' | 'CHAT'

export interface UserDecisionContext {
  workplace?: { lat: number; lng: number; label: string }
  budget: number
  priorities: MetricType[]
  familySize?: number
  hasChildren?: boolean
  hasCar?: boolean
  workFromHome?: boolean
}

export interface DecisionVerdict {
  verdict: 'WORTH_IT' | 'NEGOTIATE' | 'SKIP'
  summary: string
  strengths: string[]
  concerns: string[]
  negotiationTips?: string[]
  fairPriceRange?: { min: number; max: number }
}

export interface DecisionScore {
  total: number
  breakdown: { metric: string; score: number; weight: number; explanation: string }[]
  recommendation: string
}

export type MapMode = 'COMMUTE' | 'COMPARE' | 'WALKABILITY'

export interface PlaceOfInterest {
  id: string
  label: string
  lat: number
  lng: number
  type: 'WORKPLACE' | 'SCHOOL' | 'FAMILY' | 'OTHER'
}

export interface SearchFilters {
  query?: string
  neighbourhoodIds?: string[]
  zone?: Zone
  listingType?: ListingType
  propertyType?: PropertyType
  minPrice?: number
  maxPrice?: number
  bedrooms?: number
  minNidScore?: number
  amenities?: string[]
  electricityZone?: ElectricityZone
  minElectricityHours?: number
  maxFloodRisk?: 'LOW' | 'MEDIUM' | 'HIGH'
}

export interface NidWeights {
  ELECTRICITY: number
  SECURITY: number
  FLOOD_RISK: number
  ROAD_ACCESS: number
  AMENITY: number
  WATER_SUPPLY: number
  CLEANLINESS: number
  INTERNET: number
}

export const DEFAULT_NID_WEIGHTS: NidWeights = {
  ELECTRICITY: 0.25,
  SECURITY: 0.20,
  FLOOD_RISK: 0.15,
  ROAD_ACCESS: 0.15,
  AMENITY: 0.10,
  WATER_SUPPLY: 0.07,
  CLEANLINESS: 0.05,
  INTERNET: 0.03,
}
