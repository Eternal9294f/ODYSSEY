"use client";

import { useEffect, useMemo, useState } from "react";
import { HUBS } from "@/data/hubs";
import { Hub, Region } from "@/types/hub";
import { APP_CONFIG } from "@/config/appConfig";
import HubDetail, { CurrencyMode } from "@/components/HubDetail";
import GlobeView from "@/components/GlobeView";
import { getCountryFlagUrl } from "@/lib/flags";
import { GlobalCityResult, searchGlobalCities } from "@/lib/geocoding";
import QuoteOverlay from "@/components/QuoteOverlay";
import {
  compareCosts,
  estimateGlobalCityBudgets,
} from "@/lib/costEstimator";
import {
  CurrencyRates,
  FALLBACK_RATES,
  fetchCurrencyRates,
} from "@/lib/currency";

const REGIONS: ("All" | Region)[] = [
  "All",
  "Southeast Asia",
  "Japan",
  "India",
  "Western Europe",
];

function formatCardAmount(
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

export default function HubExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<"All" | Region>("All");
  const [viewMode, setViewMode] = useState<"explorer" | "globe">("explorer");
  const [currencyMode, setCurrencyMode] = useState<CurrencyMode>("USD");
  const [rates, setRates] = useState<CurrencyRates>({
    INR: FALLBACK_RATES.INR,
    EUR: FALLBACK_RATES.EUR,
    isLive: false,
  });

  const [homeQuery, setHomeQuery] = useState("Bengaluru, India");
  const [homeCity, setHomeCity] = useState({
    label: "Bengaluru, India",
    balancedUsd: 1090,
    lat: 12.9716,
    lng: 77.5946,
  });
  const [homeSuggestions, setHomeSuggestions] = useState<GlobalCityResult[]>([]);
  const [showHomeDropdown, setShowHomeDropdown] = useState(false);

  const [monthlyBudgetUsd, setMonthlyBudgetUsd] = useState(1500);
  const [selectedHub, setSelectedHub] = useState<Hub | null>(null);
  const [globalResults, setGlobalResults] = useState<GlobalCityResult[]>([]);
  const [selectedGlobalCity, setSelectedGlobalCity] =
    useState<GlobalCityResult | null>(null);

  const [quickTargetId, setQuickTargetId] = useState(HUBS[0].id);
  const [quickName, setQuickName] = useState("");
  const [quickEmail, setQuickEmail] = useState("");
  const [quickTimeframe, setQuickTimeframe] = useState("2 weeks");
  const [quickStatus, setQuickStatus] = useState<string | null>(null);
  const [quickSending, setQuickSending] = useState(false);

  useEffect(() => {
    fetchCurrencyRates().then(setRates);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setGlobalResults([]);
      return;
    }
    const timer = setTimeout(() => {
      searchGlobalCities(q).then(setGlobalResults);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const q = homeQuery.trim();
    if (!showHomeDropdown || q.length < 2) {
      setHomeSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      searchGlobalCities(q).then(setHomeSuggestions);
    }, 250);
    return () => clearTimeout(timer);
  }, [homeQuery, showHomeDropdown]);

  const filteredHubs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HUBS.filter((hub) => {
      const matchesRegion =
        selectedRegion === "All" || hub.region === selectedRegion;
      const matchesQuery =
        !q ||
        hub.city.toLowerCase().includes(q) ||
        hub.country.toLowerCase().includes(q);
      return matchesRegion && matchesQuery;
    });
  }, [searchQuery, selectedRegion]);

  const activeQuickTarget = useMemo(() => {
    if (searchQuery.trim().length > 0) {
      if (filteredHubs.length > 0) {
        const h = filteredHubs[0];
        return {
          label: `${h.city}, ${h.country}`,
          balancedUsd: h.budgetsMonthlyUSD.balanced.total,
          weatherSummary: `${h.weatherFallback.moodState} (${h.weatherFallback.tempC}°C)`,
        };
      }
      if (globalResults.length > 0) {
        const g = globalResults[0];
        const est = estimateGlobalCityBudgets(
          g.countryCode,
          g.population
        ).balanced.total;
        return {
          label: `${g.city}, ${g.country}`,
          balancedUsd: est,
          weatherSummary: "Live weather available in detail view",
        };
      }
    }
    const h = HUBS.find((item) => item.id === quickTargetId) || HUBS[0];
    return {
      label: `${h.city}, ${h.country}`,
      balancedUsd: h.budgetsMonthlyUSD.balanced.total,
      weatherSummary: `${h.weatherFallback.moodState} (${h.weatherFallback.tempC}°C)`,
    };
  }, [searchQuery, filteredHubs, globalResults, quickTargetId]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f4f0] text-[#111111]">
      <header className="bg-white border-b border-[#e2dfd7]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 space-y-2">
          <div className="flex flex-col items-center gap-2.5 sm:grid sm:grid-cols-3 sm:items-center sm:gap-3">
            <h1 className="order-1 sm:order-2 text-xl sm:text-2xl font-bold tracking-[0.2em] uppercase text-center text-[#111111] flex items-center justify-center gap-2">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0284c7"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
              </svg>
              <span>{APP_CONFIG.appName}</span>
            </h1>

            <div className="order-2 sm:order-1 w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2">
              <div className="inline-flex rounded-lg border border-[#e2dfd7] bg-[#f5f4f0] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("explorer")}
                  className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    viewMode === "explorer"
                      ? "bg-[#111111] text-white"
                      : "text-[#5c5b57] hover:text-[#111111]"
                  }`}
                >
                  Explorer
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("globe")}
                  className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    viewMode === "globe"
                      ? "bg-[#111111] text-white"
                      : "text-[#5c5b57] hover:text-[#111111]"
                  }`}
                >
                  Globe
                </button>
              </div>

              <div className="sm:hidden inline-flex rounded-lg border border-[#e2dfd7] bg-[#f5f4f0] p-0.5">
                {(["USD", "INR", "EUR"] as CurrencyMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setCurrencyMode(mode)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      currencyMode === mode
                        ? "bg-[#111111] text-white"
                        : "text-[#5c5b57] hover:text-[#111111]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="hidden sm:flex sm:order-3 items-center justify-end">
              <div className="inline-flex rounded-lg border border-[#e2dfd7] bg-[#f5f4f0] p-0.5">
                {(["USD", "INR", "EUR"] as CurrencyMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setCurrencyMode(mode)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      currencyMode === mode
                        ? "bg-[#111111] text-white"
                        : "text-[#5c5b57] hover:text-[#111111]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#5c5b57] text-center">
            Pick where you are from and search anywhere you want to go.<br />
            Compare living costs, monthly runway, and 15-day arrival weather with zero signup.
          </p>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        {selectedHub ? (
          <HubDetail
            hub={selectedHub}
            homeCityLabel={homeCity.label}
            homeBalancedUsd={homeCity.balancedUsd}
            homeLat={homeCity.lat}
            homeLng={homeCity.lng}
            monthlyBudgetUsd={monthlyBudgetUsd}
            currencyMode={currencyMode}
            rates={rates}
            onBack={() => setSelectedHub(null)}
          />
        ) : selectedGlobalCity ? (
          <HubDetail
            globalCity={selectedGlobalCity}
            homeCityLabel={homeCity.label}
            homeBalancedUsd={homeCity.balancedUsd}
            homeLat={homeCity.lat}
            homeLng={homeCity.lng}
            monthlyBudgetUsd={monthlyBudgetUsd}
            currencyMode={currencyMode}
            rates={rates}
            onBack={() => setSelectedGlobalCity(null)}
          />
        ) : viewMode === "globe" ? (
          <GlobeView
            hubs={HUBS}
            selectedHub={HUBS.find((h) => h.id === quickTargetId) || HUBS[0]}
            currencyMode={currencyMode}
            rates={rates}
            onSelectHub={(hub) => setQuickTargetId(hub.id)}
            onOpenDetail={(hub) => {
              setSelectedHub(hub);
              setViewMode("explorer");
            }}
            onOpenGlobalCity={(city) => {
              setSelectedGlobalCity(city);
              setViewMode("explorer");
            }}
          />
        ) : (
          <div className="space-y-6">
            <div className="bg-white border border-[#e2dfd7] rounded-2xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
              {/* Left: Home City + Target City */}
              <div className="space-y-3">
                <div className="relative">
                  <label className="text-xs font-semibold uppercase tracking-wide text-[#5c5b57] block mb-1">
                    Your Home City
                  </label>
                  <input
                    type="text"
                    value={homeQuery}
                    onFocus={() => setShowHomeDropdown(true)}
                    onChange={(e) => {
                      setHomeQuery(e.target.value);
                      setShowHomeDropdown(true);
                    }}
                    placeholder="Type any home city..."
                    className="w-full min-h-[40px] px-3 py-1.5 bg-[#f5f4f0] border border-[#e2dfd7] rounded-lg text-sm text-[#111111] focus:outline-none focus:border-[#0284c7]"
                  />
                  {showHomeDropdown && homeSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 mt-1 bg-white border border-[#e2dfd7] rounded-lg shadow-lg z-20 max-h-56 overflow-auto">
                      {homeSuggestions.map((c) => {
                        const est = estimateGlobalCityBudgets(
                          c.countryCode,
                          c.population
                        ).balanced.total;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              const label = `${c.city}, ${c.country}`;
                              setHomeCity({
                                label,
                                balancedUsd: est,
                                lat: c.lat,
                                lng: c.lng,
                              });
                              setHomeQuery(label);
                              setShowHomeDropdown(false);
                            }}
                            className="w-full text-left px-3 py-2 text-xs hover:bg-[#f5f4f0] flex items-center justify-between gap-2"
                          >
                            <span>
                              {c.city}, {c.country}
                            </span>
                            <span className="text-[#5c5b57] tabular-nums">
                              {formatCardAmount(est, currencyMode, rates)}/mo
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-[#5c5b57] block mb-1">
                    Where Do You Want to Go?
                  </label>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tokyo, Pune, London..."
                    className="w-full min-h-[40px] px-3 py-1.5 bg-[#f5f4f0] border border-[#e2dfd7] rounded-lg text-sm text-[#111111] placeholder:text-[#8c8b85] focus:outline-none focus:border-[#0284c7]"
                  />
                </div>
              </div>

              {/* Right: Monthly Budget */}
              <div className="lg:border-l lg:border-[#f0eee9] lg:pl-5 space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-[#5c5b57] block">
                  Monthly Budget (USD)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={300}
                    max={6000}
                    step={50}
                    value={monthlyBudgetUsd}
                    onChange={(e) => setMonthlyBudgetUsd(Number(e.target.value))}
                    className="flex-1 min-w-0 accent-[#0284c7]"
                  />
                  <input
                    type="number"
                    min={100}
                    max={20000}
                    value={monthlyBudgetUsd === 0 ? "" : monthlyBudgetUsd}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/^0+(?=\d)/, "");
                      setMonthlyBudgetUsd(raw === "" ? 0 : Math.max(0, Number(raw)));
                    }}
                    className="w-24 shrink-0 min-h-[40px] px-2.5 py-1.5 bg-[#f5f4f0] border border-[#e2dfd7] rounded-lg text-sm font-semibold tabular-nums text-[#111111]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#eefbf3] text-[#15803d] text-[11px] font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#15803d]" />
                    Within budget
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#fff4ed] text-[#c2410c] text-[11px] font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#c2410c]" />
                    Over budget
                  </span>
                </div>
              </div>

            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedRegion === region
                      ? "bg-[#111111] text-white"
                      : "bg-white border border-[#e2dfd7] text-[#5c5b57] hover:bg-[#efede8]"
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>

            {filteredHubs.length === 0 && globalResults.length === 0 ? (
              <div className="bg-white border border-[#e2dfd7] rounded-xl p-6 text-center text-sm text-[#5c5b57]">
                No matching cities found. Try another city name or clear your
                filter.
              </div>
            ) : (
              <div className="space-y-8">
                {filteredHubs.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredHubs.map((hub) => {
                      const fitsBudget =
                        monthlyBudgetUsd >= hub.budgetsMonthlyUSD.balanced.total;
                      return (
                        <button
                          key={hub.id}
                          type="button"
                          onClick={() => setSelectedHub(hub)}
                          className="text-left bg-white border border-[#e2dfd7] rounded-xl p-5 space-y-3 hover:border-[#111111] transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={getCountryFlagUrl(hub.country)}
                                alt={`${hub.country} flag`}
                                width={24}
                                height={16}
                                className="w-6 h-4 object-cover rounded-sm border border-[#e2dfd7]"
                              />
                              <div>
                                <div className="text-base font-semibold text-[#111111]">
                                  {hub.city}
                                </div>
                                <div className="text-xs text-[#5c5b57]">
                                  {hub.country}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`text-xs font-semibold tabular-nums px-2.5 py-1 rounded-md ${
                                fitsBudget
                                  ? "bg-[#eefbf3] text-[#15803d]"
                                  : "bg-[#fff4ed] text-[#e85d04]"
                              }`}
                            >
                              {formatCardAmount(
                                hub.budgetsMonthlyUSD.balanced.total,
                                currencyMode,
                                rates
                              )}
                              /mo
                            </span>
                          </div>

                          <div className="text-xs text-[#5c5b57] pt-2 border-t border-[#f0eee9] flex items-center justify-between gap-2">
                            <span>
                              {compareCosts(
                                hub.budgetsMonthlyUSD.balanced.total,
                                homeCity.balancedUsd
                              )}
                            </span>
                            <span className="font-medium text-[#111111]">
                              {hub.wifi.downloadMbpsRange} Mbps
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {globalResults.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-[#5c5b57]">
                      Global Cities (Model-Estimated Cost & Live Weather)
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {globalResults.map((city) => {
                        const est = estimateGlobalCityBudgets(
                          city.countryCode,
                          city.population
                        ).balanced.total;
                        const fitsBudget = monthlyBudgetUsd >= est;
                        return (
                          <button
                            key={city.id}
                            type="button"
                            onClick={() => setSelectedGlobalCity(city)}
                            className="text-left bg-white border border-[#e2dfd7] rounded-xl p-5 space-y-2 hover:border-[#111111] transition-colors"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={`https://flagcdn.com/w40/${city.countryCode}.png`}
                                  alt={`${city.country} flag`}
                                  width={24}
                                  height={16}
                                  className="w-6 h-4 object-cover rounded-sm border border-[#e2dfd7]"
                                />
                                <div>
                                  <div className="text-base font-semibold text-[#111111]">
                                    {city.city}
                                  </div>
                                  <div className="text-xs text-[#5c5b57]">
                                    {city.admin1 ? `${city.admin1}, ` : ""}
                                    {city.country}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`text-xs font-semibold tabular-nums px-2.5 py-1 rounded-md ${
                                  fitsBudget
                                    ? "bg-[#eefbf3] text-[#15803d]"
                                    : "bg-[#fff4ed] text-[#e85d04]"
                                }`}
                              >
                                {formatCardAmount(est, currencyMode, rates)}/mo
                              </span>
                            </div>
                            <div className="text-xs font-medium text-[#e85d04] pt-1">
                              View estimated budget, runway & 15-day weather
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <QuoteOverlay />

      <footer className="border-t border-[#e2dfd7] bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5c5b57]">
          <span>Odyssey | Global Relocation & Budget Explorer</span>
          <span>
            Crafted with curiosity by Aditya Naagar (@eternal9294f). Safe travels, wherever you land next.
          </span>
        </div>
      </footer>
    </div>
  );
}
