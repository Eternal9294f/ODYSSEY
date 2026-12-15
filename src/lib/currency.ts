import { APP_CONFIG } from "@/config/appConfig";

export const FALLBACK_RATES = {
  INR: 84.5,
  EUR: 0.92,
} as const;

export interface CurrencyRates {
  INR: number;
  EUR: number;
  isLive: boolean;
}

export async function fetchCurrencyRates(): Promise<CurrencyRates> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(
      `${APP_CONFIG.currencyApiBaseUrl}?from=USD&to=INR,EUR`,
      { signal: controller.signal }
    );
    if (!res.ok) {
      throw new Error("Currency API non-200");
    }
    const data = await res.json();
    const inr = data?.rates?.INR;
    const eur = data?.rates?.EUR;
    if (
      typeof inr !== "number" ||
      inr <= 0 ||
      typeof eur !== "number" ||
      eur <= 0
    ) {
      throw new Error("Invalid currency rates");
    }
    return { INR: inr, EUR: eur, isLive: true };
  } catch {
    return {
      INR: FALLBACK_RATES.INR,
      EUR: FALLBACK_RATES.EUR,
      isLive: false,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
