export interface BranchLocation {
  id: string;
  shortName: string;
  name: string;
  role: string;
  address: string;
  hours: string;
  phone?: string;
  lat: number;
  lng: number;
  hasExpressLane: boolean;
  isFlagship?: boolean;
  /** Label alignment hint for our minimalist Laguna-Batangas SVG schematic map */
  mapLabelAnchor: 'left' | 'right' | 'top-left' | 'bottom-right';
  mapLabelOffset: { dx: number; dy: number };
}

export interface AreaPreset {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

export interface RankedBranch extends BranchLocation {
  distanceKm: number;
  isNearest: boolean;
}

/**
 * Verified Mer-Nel’s Cake House branches & pickup hubs across Laguna and Batangas.
 */
export const MER_NELS_BRANCHES: readonly BranchLocation[] = [
  {
    id: 'lopez-avenue',
    shortName: 'Lopez Ave. Flagship',
    name: 'Lopez Avenue Main Store (Los Baños Flagship — Est. 1996)',
    role: 'Flagship Bakery & Original Counter · Est. 1996',
    address: '10438–10442 Lopez Ave., Brgy. Batong Malake, Los Baños, Laguna (near UPLB Gate)',
    hours: '8:00 AM – 7:00 PM',
    phone: '(049) 536-1145',
    lat: 14.1674,
    lng: 121.2435,
    hasExpressLane: true,
    isFlagship: true,
    mapLabelAnchor: 'top-left',
    mapLabelOffset: { dx: 8, dy: -16 },
  },
  {
    id: 'maahas-place',
    shortName: 'Mer-Nel’s Place (Maahas)',
    name: 'Mer-Nel’s Place (Brgy. Maahas, Los Baños)',
    role: 'Bakery, Restaurant & 3-Story Events Venue',
    address:
      'Km. 65 National Highway, Brgy. Maahas, Los Baños, Laguna (Bakery, Restaurant & 3-Story Events Venue)',
    hours: '8:00 AM – 8:00 PM',
    phone: '(049) 536-4544',
    lat: 14.1708,
    lng: 121.2587,
    hasExpressLane: true,
    mapLabelAnchor: 'bottom-right',
    mapLabelOffset: { dx: 54, dy: 24 },
  },
  {
    id: 'sm-calamba',
    shortName: 'SM City Calamba',
    name: 'SM City Calamba Branch',
    role: 'Mall Counter & Express Pickup Hub',
    address: '3rd Floor, SM City Calamba, Real Rd., Crossing, Calamba City, Laguna',
    hours: '10:00 AM – 10:00 PM',
    lat: 14.2028,
    lng: 121.1558,
    hasExpressLane: true,
    mapLabelAnchor: 'left',
    mapLabelOffset: { dx: -14, dy: -4 },
  },
  {
    id: 'target-mall-sta-rosa',
    shortName: 'Target Mall Sta. Rosa',
    name: 'Target Mall Santa Rosa',
    role: 'Santa Rosa Counter & Pickup Outlet',
    address: 'Target Mall, Balibago Complex, Santa Rosa, Laguna',
    hours: '9:00 AM – 8:00 PM',
    lat: 14.2896,
    lng: 121.0977,
    hasExpressLane: false,
    mapLabelAnchor: 'right',
    mapLabelOffset: { dx: 14, dy: 4 },
  },
  {
    id: 'santo-tomas',
    shortName: 'Santo Tomas, Batangas',
    name: 'Santo Tomas, Batangas',
    role: 'Maharlika Highway Pickup Branch',
    address: 'Maharlika Highway, Santo Tomas, Batangas',
    hours: '8:30 AM – 7:30 PM',
    lat: 14.1079,
    lng: 121.1414,
    hasExpressLane: false,
    mapLabelAnchor: 'left',
    mapLabelOffset: { dx: -14, dy: 4 },
  },
  {
    id: 'lipa-city',
    shortName: 'Lipa City, Batangas',
    name: 'Lipa City, Batangas',
    role: 'Lipa City Pickup Outlet',
    address: 'Lipa City Pickup Outlet, Batangas',
    hours: '9:00 AM – 7:30 PM',
    lat: 13.9411,
    lng: 121.1631,
    hasExpressLane: false,
    mapLabelAnchor: 'right',
    mapLabelOffset: { dx: 14, dy: 4 },
  },
] as const;

/**
 * One-click area presets for instant nearest-branch sorting without needing browser geolocation.
 */
export const AREA_PRESETS: readonly AreaPreset[] = [
  { id: 'uplb', label: 'UPLB / Batong Malake', lat: 14.1652, lng: 121.2414 },
  { id: 'maahas', label: 'Maahas / Mayondon / Bay', lat: 14.1725, lng: 121.2625 },
  { id: 'calamba', label: 'Calamba', lat: 14.206, lng: 121.159 },
  { id: 'sta-rosa', label: 'Sta. Rosa', lat: 14.292, lng: 121.101 },
  { id: 'santo-tomas', label: 'Santo Tomas', lat: 14.1085, lng: 121.142 },
  { id: 'lipa', label: 'Lipa', lat: 13.9425, lng: 121.164 },
] as const;

export const MT_MAKILING_COORD = {
  lat: 14.136,
  lng: 121.195,
  elevationMeters: 1090,
} as const;

/**
 * Computes exact great-circle distance in kilometers using the Haversine formula.
 */
export function computeDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const EARTH_RADIUS_KM = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

/**
 * Ranks all branches by Haversine distance from an origin coordinate and tags the closest branch.
 */
export function rankBranchesByDistance(
  originLat: number,
  originLng: number,
  branches: readonly BranchLocation[] = MER_NELS_BRANCHES
): RankedBranch[] {
  const withDistance = branches.map((branch) => ({
    ...branch,
    distanceKm: computeDistanceKm(originLat, originLng, branch.lat, branch.lng),
    isNearest: false,
  }));

  withDistance.sort((a, b) => a.distanceKm - b.distanceKm);
  if (withDistance.length > 0) {
    withDistance[0] = { ...withDistance[0], isNearest: true };
  }
  return withDistance;
}

export function getBranchById(
  branchId: string,
  branches: readonly BranchLocation[] = MER_NELS_BRANCHES
): BranchLocation {
  return branches.find((b) => b.id === branchId) ?? branches[0];
}

/**
 * Deterministic Swiss-cartographic projection of Laguna & Batangas coordinates
 * into our 600x420 schematic SVG map viewport.
 */
export function projectLagunaCoord(lat: number, lng: number): { x: number; y: number } {
  const minLng = 121.03;
  const maxLng = 121.31;
  const minLat = 13.9;
  const maxLat = 14.34;

  const clampedLng = Math.min(maxLng, Math.max(minLng, lng));
  const clampedLat = Math.min(maxLat, Math.max(minLat, lat));

  const x = 68 + ((clampedLng - minLng) / (maxLng - minLng)) * 468;
  const y = 376 - ((clampedLat - minLat) / (maxLat - minLat)) * 326;
  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
  };
}

/**
 * Builds a clean arched SVG quadratic Bezier path between an origin coordinate and a branch node.
 */
export function buildRouteArcPath(
  from: { x: number; y: number },
  to: { x: number; y: number }
): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);

  // Even for very short Los Baños hops, draw a refined slight loft so the arc reads clearly
  if (dist < 12) {
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2 - 18;
    return `M ${from.x} ${from.y} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${to.x} ${to.y}`;
  }

  const lift = Math.min(58, Math.max(20, dist * 0.24));
  const midX = (from.x + to.x) / 2 - (dy / dist) * lift * 0.45;
  const midY = (from.y + to.y) / 2 - Math.abs(dx / dist) * lift * 0.55 - 12;

  return `M ${from.x} ${from.y} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${to.x} ${to.y}`;
}
