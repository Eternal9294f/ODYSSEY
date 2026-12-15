export interface GlobalCityResult {
  id: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  admin1?: string;
  population?: number;
}

export async function searchGlobalCities(
  query: string
): Promise<GlobalCityResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        q
      )}&count=6&language=en&format=json`,
      { signal: controller.signal }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const results = data?.results;
    if (!Array.isArray(results)) return [];

    return results
      .map(
        (item: {
          id: number;
          name: string;
          country?: string;
          country_code?: string;
          latitude: number;
          longitude: number;
          admin1?: string;
          population?: number;
        }) => ({
          id: `global-${item.id}`,
          city: item.name,
          country: item.country || "Unknown",
          countryCode: (item.country_code || "un").toLowerCase(),
          lat: item.latitude,
          lng: item.longitude,
          admin1: item.admin1,
          population: item.population || 0,
        })
      )
      .sort((a, b) => (b.population || 0) - (a.population || 0));
  } catch {
    return [];
  } finally {
    clearTimeout(timeoutId);
  }
}
