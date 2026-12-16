"use client";

import { useEffect, useState } from "react";
import { Hub, BudgetTierKey } from "@/types/hub";
import {
  buildStaySearchUrl,
  buildEsimUrl,
  buildFlightSearchUrl,
} from "@/config/appConfig";
import { fetchLiveWeatherMood, WeatherResult } from "@/lib/weather";
import {
  FALLBACK_RATES,
  fetchCurrencyRates,
  CurrencyRates,
} from "@/lib/currency";
import { getCountryFlagUrl } from "@/lib/flags";
import { GlobalCityResult } from "@/lib/geocoding";
import {
  compareCosts,
  estimateGlobalCityBudgets,
} from "@/lib/costEstimator";

export type CurrencyMode = "USD" | "INR" | "EUR";

interface HubDetailProps {
  hub?: Hub;
  globalCity?: GlobalCityResult;
  homeCityLabel: string;
  homeBalancedUsd: number;
  homeLat: number;
  homeLng: number;
  monthlyBudgetUsd: number;
  currencyMode: CurrencyMode;
  rates: CurrencyRates;
  onBack: () => void;
}

const TIER_LABELS: { key: BudgetTierKey; label: string }[] = [
  { key: "backpacker", label: "Backpacker" },
  { key: "balanced", label: "Balanced" },
  { key: "comfort", label: "Comfort" },
];

function formatBudget(
  amountUsd: number,
  mode: CurrencyMode,
  rates: CurrencyRates
): string {
  if (mode === "INR") {
    const inr = Math.round((amountUsd * rates.INR) / 100) * 100;
    return `₹${inr.toLocaleString("en-IN")}`;
  }
  if (mode === "EUR") {
    const eur = Math.round(amountUsd * rates.EUR);
    return `€${eur.toLocaleString("en-US")}`;
  }
  return `$${amountUsd.toLocaleString("en-US")}`;
}

export default function HubDetail({
  hub,
  globalCity,
  homeCityLabel,
  homeBalancedUsd,
  homeLat,
  homeLng,
  monthlyBudgetUsd,
  currencyMode,
  rates,
  onBack,
}: HubDetailProps) {
  const [selectedTier, setSelectedTier] = useState<BudgetTierKey>("balanced");
  const [tempUnit, setTempUnit] = useState<"C" | "F">("C");
  const [daysAhead, setDaysAhead] = useState<number>(0);
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [timeframe, setTimeframe] = useState("2 weeks");
  const [emailStatus, setEmailStatus] = useState<string | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [weather, setWeather] = useState<WeatherResult>({
    moodState: hub ? hub.weatherFallback.moodState : "Crisp & Clear",
    tempC: hub ? hub.weatherFallback.tempC : 22,
    suggestion: "Comfortable for both focused work and evening exploring.",
    isLive: false,
  });
  const [homeWeather, setHomeWeather] = useState<WeatherResult>({
    moodState: "Crisp & Clear",
    tempC: 24,
    suggestion: "",
    isLive: false,
  });

  useEffect(() => {
    let active = true;
    const lat = hub ? hub.coordinates.lat : globalCity?.lat ?? 0;
    const lng = hub ? hub.coordinates.lng : globalCity?.lng ?? 0;
    const fallback = hub
      ? hub.weatherFallback
      : { moodState: "Crisp & Clear" as const, tempC: 22 };

    fetchLiveWeatherMood(lat, lng, fallback, daysAhead).then((res) => {
      if (active) setWeather(res);
    });
    fetchLiveWeatherMood(
      homeLat,
      homeLng,
      { moodState: "Crisp & Clear", tempC: 24 },
      daysAhead
    ).then((res) => {
      if (active) setHomeWeather(res);
    });
    return () => {
      active = false;
    };
  }, [hub, globalCity, homeLat, homeLng, daysAhead]);

  const title = hub
    ? `${hub.city}, ${hub.country}`
    : `${globalCity?.city}, ${globalCity?.country}`;
  const flagUrl = hub
    ? getCountryFlagUrl(hub.country)
    : `https://flagcdn.com/w40/${globalCity?.countryCode || "un"}.png`;

  const budgets = hub
    ? hub.budgetsMonthlyUSD
    : estimateGlobalCityBudgets(globalCity?.countryCode || "us");

  const budget = budgets[selectedTier];
  const runwayDiff = monthlyBudgetUsd - budget.total;
  const comparisonText = compareCosts(budgets.balanced.total, homeBalancedUsd);

  const displayTemp =
    tempUnit === "C"
      ? `${weather.tempC}°C`
      : `${Math.round((weather.tempC * 9) / 5 + 32)}°F`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3.5 py-2 bg-white border border-[#e2dfd7] rounded-lg text-sm font-medium text-[#111111] hover:bg-[#efede8] transition-colors"
        >
          Back to search
        </button>
        <button
          type="button"
          onClick={() => {
            const url = `${window.location.origin}/?to=${encodeURIComponent(title)}&budget=${monthlyBudgetUsd}`;
            navigator.clipboard?.writeText(url);
            setCopiedLink(true);
            setTimeout(() => setCopiedLink(false), 2000);
          }}
          className="min-h-[40px] px-3.5 py-2 bg-white border border-[#e2dfd7] rounded-lg text-xs font-medium text-[#111111] hover:bg-[#efede8] transition-colors"
        >
          {copiedLink ? "Link copied" : "Copy shareable link"}
        </button>
      </div>

      <div className="bg-white border border-[#e2dfd7] rounded-2xl p-6 space-y-6">
        <header className="space-y-3 border-b border-[#e2dfd7] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-block px-2.5 py-1 rounded-md bg-[#111111] text-white text-xs font-semibold uppercase tracking-wide">
              {hub ? "Verified Hub" : "Global City Estimate"}
            </span>
            {hub && (
              <span className="text-xs font-medium text-[#5c5b57]">
                {hub.countryMeta.istOffset}
              </span>
            )}
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] flex items-center gap-3">
            <img
              src={flagUrl}
              alt={`${title} flag`}
              width={32}
              height={24}
              className="w-8 h-6 object-cover rounded border border-[#e2dfd7]"
            />
            <span>{title}</span>
          </h2>

          <div className="bg-[#f5f4f0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center text-sm">
            <div>
              <span className="text-xs text-[#5c5b57] block">Home City</span>
              <span className="font-semibold text-[#111111]">
                {homeCityLabel} ({formatBudget(homeBalancedUsd, currencyMode, rates)}/mo)
              </span>
            </div>
            <div>
              <span className="text-xs text-[#5c5b57] block">Target (Balanced)</span>
              <span className="font-semibold text-[#111111]">
                {formatBudget(budgets.balanced.total, currencyMode, rates)}/mo
              </span>
            </div>
            <div className="sm:text-right">
              <span className="font-semibold text-[#e85d04]">{comparisonText}</span>
            </div>
          </div>
        </header>

        <section className="border border-[#e2dfd7] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-[#111111]">
              Monthly Living Cost ({currencyMode})
            </h3>
            <span className="text-xs text-[#5c5b57]">
              {currencyMode === "INR"
                ? `1 USD = ₹${rates.INR.toFixed(1)} (${
                    rates.isLive ? "Live" : "Reference"
                  })`
                : currencyMode === "EUR"
                ? `1 USD = €${rates.EUR.toFixed(2)} (${
                    rates.isLive ? "Live" : "Reference"
                  })`
                : hub
                ? "Curated estimate"
                : "Model-estimated"}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {TIER_LABELS.map((tier) => (
              <button
                key={tier.key}
                type="button"
                onClick={() => setSelectedTier(tier.key)}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedTier === tier.key
                    ? "bg-[#111111] text-white"
                    : "bg-[#f5f4f0] text-[#111111] hover:bg-[#e8e6df]"
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#f5f4f0] rounded-lg p-3">
              <div className="text-xs text-[#5c5b57]">Housing</div>
              <div className="text-base font-semibold tabular-nums text-[#111111]">
                {formatBudget(budget.housing, currencyMode, rates)}
              </div>
            </div>
            <div className="bg-[#f5f4f0] rounded-lg p-3">
              <div className="text-xs text-[#5c5b57]">Workspace</div>
              <div className="text-base font-semibold tabular-nums text-[#111111]">
                {formatBudget(budget.workspace, currencyMode, rates)}
              </div>
            </div>
            <div className="bg-[#f5f4f0] rounded-lg p-3">
              <div className="text-xs text-[#5c5b57]">Food</div>
              <div className="text-base font-semibold tabular-nums text-[#111111]">
                {formatBudget(budget.food, currencyMode, rates)}
              </div>
            </div>
            <div className="bg-[#f5f4f0] rounded-lg p-3">
              <div className="text-xs text-[#5c5b57]">Transit & SIM</div>
              <div className="text-base font-semibold tabular-nums text-[#111111]">
                {formatBudget(budget.transitAndSim, currencyMode, rates)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#e2dfd7]">
            <div>
              <span className="text-sm font-medium text-[#5c5b57] block">
                Total ({selectedTier})
              </span>
              <span className="text-xs text-[#5c5b57]">
                {runwayDiff >= 0
                  ? `Fits your budget (+${formatBudget(runwayDiff, currencyMode, rates)}/mo left)`
                  : `Over your budget by ${formatBudget(Math.abs(runwayDiff), currencyMode, rates)}/mo`}
              </span>
            </div>
            <span className="text-2xl font-bold tabular-nums text-[#e85d04]">
              {formatBudget(budget.total, currencyMode, rates)} / mo
            </span>
          </div>
        </section>

        <section className="bg-[#f5f4f0] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-[#5c5b57]">
                15-Day Arrival Weather Comparison
              </div>
              <div className="text-sm font-medium text-[#5c5b57] mt-0.5">
                {daysAhead === 0 ? "Today" : `Arriving in ${daysAhead} days`}
              </div>
            </div>
            <div className="inline-flex rounded-md border border-[#e2dfd7] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setTempUnit("C")}
                className={`px-2 py-0.5 text-xs font-semibold rounded ${
                  tempUnit === "C"
                    ? "bg-[#111111] text-white"
                    : "text-[#5c5b57]"
                }`}
              >
                C
              </button>
              <button
                type="button"
                onClick={() => setTempUnit("F")}
                className={`px-2 py-0.5 text-xs font-semibold rounded ${
                  tempUnit === "F"
                    ? "bg-[#111111] text-white"
                    : "text-[#5c5b57]"
                }`}
              >
                F
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "Today", days: 0 },
              { label: "+3 days", days: 3 },
              { label: "+7 days", days: 7 },
              { label: "+15 days", days: 15 },
            ].map((opt) => (
              <button
                key={opt.days}
                type="button"
                onClick={() => setDaysAhead(opt.days)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  daysAhead === opt.days
                    ? "bg-[#111111] text-white"
                    : "bg-white border border-[#e2dfd7] text-[#5c5b57] hover:bg-[#efede8]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white border border-[#e2dfd7] rounded-lg p-3">
              <div className="text-xs text-[#5c5b57]">{homeCityLabel} (Home)</div>
              <div className="text-sm font-semibold text-[#111111] mt-0.5">
                {homeWeather.moodState} (
                {tempUnit === "C"
                  ? `${homeWeather.tempC}°C`
                  : `${Math.round((homeWeather.tempC * 9) / 5 + 32)}°F`}
                )
              </div>
            </div>
            <div className="bg-white border border-[#e2dfd7] rounded-lg p-3">
              <div className="text-xs text-[#5c5b57]">{title} (Target)</div>
              <div className="text-sm font-semibold text-[#e85d04] mt-0.5">
                {weather.moodState} ({displayTemp})
              </div>
            </div>
          </div>

          <p className="text-xs text-[#111111] bg-white border border-[#e2dfd7] rounded-lg px-3 py-2">
            <strong>Tip:</strong> {weather.suggestion}
          </p>
        </section>

        {hub && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#f5f4f0] rounded-xl p-4 space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#5c5b57]">
                Indian-Passport Visa Note
              </div>
              <div className="text-sm font-semibold text-[#111111]">
                {hub.visaIndianPassport.summaryTag}
              </div>
              <p className="text-xs text-[#5c5b57] leading-relaxed">
                {hub.visaIndianPassport.note}
              </p>
            </div>
            <div className="bg-[#f5f4f0] rounded-xl p-4 space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#5c5b57]">
                Verified Wi-Fi Speed
              </div>
              <div className="text-sm font-semibold tabular-nums text-[#111111]">
                {hub.wifi.downloadMbpsRange} Mbps down /{" "}
                {hub.wifi.uploadMbpsRange} Mbps up
              </div>
            </div>
          </section>
        )}

        {hub && (
          <section className="space-y-3">
            <h3 className="text-base font-semibold text-[#111111]">
              Hangout & Workspace Picks
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {hub.hangoutAndWorkspacePicks.map((pick) => (
                <div
                  key={pick.name}
                  className="bg-[#f5f4f0] rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                >
                  <div>
                    <span className="font-semibold text-sm text-[#111111]">
                      {pick.name}
                    </span>
                    <span className="ml-2 text-xs px-2 py-0.5 rounded bg-white border border-[#e2dfd7] text-[#5c5b57]">
                      {pick.type}
                    </span>
                  </div>
                  <span className="text-xs text-[#5c5b57]">{pick.note}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="pt-2 space-y-3">
          <h3 className="text-base font-semibold text-[#111111]">
            Plan Next Step
          </h3>
          <div className="flex flex-wrap gap-3">
            <a
              href={buildStaySearchUrl(
                hub ? hub.outboundParams.stayQuery : title
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-lg bg-[#e85d04] text-white text-sm font-medium hover:opacity-95"
            >
              Search Stays
            </a>
            {hub && (
              <a
                href={buildEsimUrl(hub.outboundParams.esimCountrySlug)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-lg bg-white border border-[#111111] text-[#111111] text-sm font-medium hover:bg-[#f5f4f0]"
              >
                Get eSIM
              </a>
            )}
            <a
              href={buildFlightSearchUrl(
                hub
                  ? hub.outboundParams.flightDestinationCode
                  : globalCity?.city || ""
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-lg bg-[#f5f4f0] border border-[#e2dfd7] text-[#111111] text-sm font-medium hover:bg-[#e8e6df]"
            >
              Search Flights
            </a>
          </div>
        </section>

        <section className="bg-[#f5f4f0] rounded-xl p-4 sm:p-5 space-y-3 border border-[#e2dfd7]">
          <div>
            <h3 className="text-sm font-semibold text-[#111111]">
              Email Me This Trip Plan (Optional)
            </h3>
            <p className="text-xs text-[#5c5b57]">
              No password needed. Get a clean summary of {title} sent to your inbox.
            </p>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSendingEmail(true);
              setEmailStatus(null);
              try {
                const res = await fetch("/api/send-plan", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    name: nameInput.trim(),
                    email: emailInput,
                    timeframe,
                    homeCity: homeCityLabel,
                    targetCity: title,
                    balancedBudget: `${formatBudget(budgets.balanced.total, currencyMode, rates)}/mo`,
                    weatherSummary: `${weather.moodState} (${displayTemp})`,
                  }),
                });
                const data = await res.json();
                setEmailStatus(data.message || data.error || "Done.");
              } catch {
                setEmailStatus("Could not send right now.");
              } finally {
                setSendingEmail(false);
              }
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2.5"
          >
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="First name (optional)"
              className="min-h-[42px] px-3 py-2 bg-white border border-[#e2dfd7] rounded-lg text-sm text-[#111111]"
            />
            <input
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="you@example.com"
              className="min-h-[42px] px-3 py-2 bg-white border border-[#e2dfd7] rounded-lg text-sm text-[#111111]"
            />
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="min-h-[42px] px-3 py-2 bg-white border border-[#e2dfd7] rounded-lg text-sm text-[#111111]"
            >
              <option>2 weeks</option>
              <option>1 month</option>
              <option>Later</option>
            </select>
            <button
              type="submit"
              disabled={sendingEmail}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0284c7] text-white text-sm font-medium hover:opacity-95 disabled:opacity-50"
            >
              {sendingEmail ? "Sending..." : "Send Plan"}
            </button>
          </form>
          {emailStatus && (
            <p className="text-xs font-medium text-[#0284c7]">{emailStatus}</p>
          )}
        </section>
      </div>
    </div>
  );
}
