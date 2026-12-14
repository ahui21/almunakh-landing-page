// The illustrative scenario behind the globe story. Every figure here is invented
// and labeled as such in the UI. The page copy and the 3D scene both read from this
// file so the numbers on screen always match what is drawn.

export type LatLon = [lat: number, lon: number]

export const HUB: LatLon = [27.97, -82.53]
export const HUB2: LatLon = [32.9, -97.04]

// Forecast track of the storm, east to west. The last point is inland of the hub.
export const TRACK: LatLon[] = [[14.5, -49], [17, -58], [20.5, -66.5], [23.6, -74.5], [26.2, -79.8], [27.97, -82.53], [30.6, -84.2]]

const D: Record<string, LatLon> = {
  nyc: [40.64, -73.78], bos: [42.36, -71.01], dca: [38.85, -77.04], ord: [41.98, -87.9], yyz: [43.68, -79.63],
  sju: [18.44, -66], sdq: [18.43, -69.67], kin: [17.94, -76.79], cun: [21.04, -86.87], pty: [9.07, -79.38],
  bog: [4.7, -74.15], lim: [-12.02, -77.11], gru: [-23.43, -46.47], lhr: [51.47, -0.45], mad: [40.49, -3.57],
  lax: [33.94, -118.41], sfo: [37.62, -122.38], sea: [47.45, -122.31], den: [39.86, -104.67], phx: [33.43, -112.01],
  mex: [19.44, -99.07], yvr: [49.19, -123.18], msp: [44.88, -93.22], las: [36.08, -115.15], atl: [33.64, -84.43],
}

export type Route = { from: LatLon; to: LatLon; kind: 'safe' | 'risk' | 'trunk' | 'reroute'; cost?: number }

// Every route that touches the primary hub sits inside the forecast cone.
// `cost` (relative) sizes the exposure column drawn at that destination.
const fromHub: [string, number][] = [['nyc', .5], ['bos', .3], ['dca', .34], ['ord', .4], ['yyz', .22], ['sju', .3], ['sdq', 0], ['kin', 0],
  ['cun', .26], ['pty', 0], ['bog', .2], ['lim', 0], ['gru', .24], ['lhr', .36], ['mad', 0], ['lax', .3]]
const fromHub2 = ['lax', 'sfo', 'sea', 'den', 'phx', 'ord', 'nyc', 'mex', 'yvr', 'msp', 'las', 'atl']
const rerouted = ['bos', 'dca', 'yyz', 'cun', 'bog', 'lhr', 'gru']

export const ROUTES: Route[] = [
  ...fromHub.map(([k, cost]): Route => ({ from: HUB, to: D[k], kind: 'risk', cost })),
  { from: HUB, to: HUB2, kind: 'trunk' },
  ...fromHub2.map((k): Route => ({ from: HUB2, to: D[k], kind: 'safe' })),
  ...rerouted.map((k): Route => ({ from: HUB2, to: D[k], kind: 'reroute' })),
]

const scheduled = ROUTES.filter(r => r.kind !== 'reroute')
export const FIG = {
  days: 5,
  routes: scheduled.length,
  routesAtRisk: scheduled.filter(r => r.kind !== 'safe').length,
  exposure: 6.8, // $M over three days if nothing changes
  mitigated: 2.9, // $M if the recommended plan is followed
  breakdown: [['Cancellations', 3.1], ['Delays and crew', 2.2], ['Rebooking and passenger care', 1.5]] as [string, number][],
  aircraft: 6,
  precancel: 42,
}
