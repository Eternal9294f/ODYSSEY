export const APP_CONFIG = {
  appName: "Odyssey",
  honestScopeNotice:
    "Odyssey features 24 selected hubs right now across Southeast Asia (Thailand, Indonesia, Vietnam), Japan, India, and Western Europe, with more hubs added over time.",
  indiaBaselineKm2: 3287000,
  weatherApiBaseUrl: "https://api.open-meteo.com/v1/forecast",
  currencyApiBaseUrl: "https://api.frankfurter.app/latest",
  affiliates: {
    stayPartnerId: process.env.NEXT_PUBLIC_AFFILIATE_STAY_ID || "",
    esimPartnerId: process.env.NEXT_PUBLIC_AFFILIATE_ESIM_ID || "",
    flightPartnerId: process.env.NEXT_PUBLIC_AFFILIATE_FLIGHT_ID || "",
  },
} as const;

export function buildStaySearchUrl(stayQuery: string): string {
  const base = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(stayQuery)}`;
  if (APP_CONFIG.affiliates.stayPartnerId) {
    return `${base}&aid=${encodeURIComponent(APP_CONFIG.affiliates.stayPartnerId)}`;
  }
  return base;
}

export function buildEsimUrl(esimCountrySlug: string): string {
  const base = `https://www.airalo.com/${encodeURIComponent(esimCountrySlug)}-esim`;
  if (APP_CONFIG.affiliates.esimPartnerId) {
    return `${base}?ref=${encodeURIComponent(APP_CONFIG.affiliates.esimPartnerId)}`;
  }
  return base;
}

export function buildFlightSearchUrl(flightDestinationCode: string): string {
  const base = `https://www.google.com/travel/flights?q=Flights%20to%20${encodeURIComponent(flightDestinationCode)}`;
  if (APP_CONFIG.affiliates.flightPartnerId) {
    return `${base}&ref=${encodeURIComponent(APP_CONFIG.affiliates.flightPartnerId)}`;
  }
  return base;
}
