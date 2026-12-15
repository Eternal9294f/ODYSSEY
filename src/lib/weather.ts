import { WeatherMoodState } from "@/types/hub";
import { APP_CONFIG } from "@/config/appConfig";

export interface WeatherResult {
  moodState: WeatherMoodState;
  tempC: number;
  suggestion: string;
  isLive: boolean;
}

function mapMetricsToMood(
  tempC: number,
  humidity: number,
  weatherCode: number
): WeatherMoodState {
  if (weatherCode >= 51) {
    return "Monsoon & Misty";
  }
  if (tempC >= 33) {
    return "Hot & Intense";
  }
  if (tempC >= 26 && humidity >= 68) {
    return "Humid & Tropical";
  }
  if (tempC >= 24 && humidity < 68) {
    return weatherCode <= 1 ? "Dry & Sunny" : "Warm & Breezy";
  }
  if (tempC >= 16) {
    return weatherCode <= 2 ? "Crisp & Clear" : "Cool & Overcast";
  }
  return "Chilly & Brisk";
}

export function getWeatherSuggestion(mood: WeatherMoodState): string {
  switch (mood) {
    case "Monsoon & Misty":
      return "Expect rain. Great for indoor coworking cafes; pack a light rain shell.";
    case "Hot & Intense":
      return "High heat. Plan outdoor errands early morning and work from AC spaces midday.";
    case "Humid & Tropical":
      return "Warm and humid. Breathable clothing and shaded cafes work best.";
    case "Dry & Sunny":
      return "Clear skies. Ideal for outdoor walks, cycling, and open-air cafes.";
    case "Warm & Breezy":
      return "Pleasant warmth. Comfortable for both focused work and evening exploring.";
    case "Crisp & Clear":
      return "Fresh, balanced air. Great all-day walking and outdoor seating weather.";
    case "Cool & Overcast":
      return "Mild and cloudy. Pack a light layer for evening walks.";
    case "Chilly & Brisk":
      return "Cool temperatures. Bring a warm jacket and enjoy cozy indoor cafes.";
  }
}

export async function fetchLiveWeatherMood(
  lat: number,
  lng: number,
  fallback: { moodState: WeatherMoodState; tempC: number },
  daysAhead = 0
): Promise<WeatherResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);
  const clampedDays = Math.max(0, Math.min(15, daysAhead));

  try {
    if (clampedDays === 0) {
      const url = `${APP_CONFIG.weatherApiBaseUrl}?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error("Weather API non-200");
      const data = await res.json();
      const current = data?.current;
      if (
        typeof current?.temperature_2m !== "number" ||
        typeof current?.relative_humidity_2m !== "number" ||
        typeof current?.weather_code !== "number"
      ) {
        throw new Error("Incomplete weather payload");
      }

      const tempC = Math.round(current.temperature_2m);
      const moodState = mapMetricsToMood(
        tempC,
        current.relative_humidity_2m,
        current.weather_code
      );
      return {
        moodState,
        tempC,
        suggestion: getWeatherSuggestion(moodState),
        isLive: true,
      };
    }

    const url = `${APP_CONFIG.weatherApiBaseUrl}?latitude=${lat}&longitude=${lng}&daily=temperature_2m_max,weather_code&forecast_days=16&timezone=auto`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error("Forecast API non-200");
    const data = await res.json();
    const temps = data?.daily?.temperature_2m_max;
    const codes = data?.daily?.weather_code;
    if (!Array.isArray(temps) || !Array.isArray(codes) || temps.length <= clampedDays) {
      throw new Error("Incomplete forecast payload");
    }

    const tempC = Math.round(temps[clampedDays]);
    const code = codes[clampedDays];
    const moodState = mapMetricsToMood(tempC, 60, code);
    return {
      moodState,
      tempC,
      suggestion: getWeatherSuggestion(moodState),
      isLive: true,
    };
  } catch {
    return {
      moodState: fallback.moodState,
      tempC: fallback.tempC,
      suggestion: getWeatherSuggestion(fallback.moodState),
      isLive: false,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
