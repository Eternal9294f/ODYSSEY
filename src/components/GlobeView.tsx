"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { geoOrthographic, geoPath, geoContains } from "d3-geo";
import { feature } from "topojson-client";
import worldData from "world-atlas/countries-110m.json";
import { Hub } from "@/types/hub";
import { APP_CONFIG } from "@/config/appConfig";
import { getCountryFlagUrl } from "@/lib/flags";
import { GlobalCityResult, searchGlobalCities } from "@/lib/geocoding";
import { estimateGlobalCityBudgets } from "@/lib/costEstimator";

interface GlobeViewProps {
  hubs: Hub[];
  selectedHub: Hub;
  currencyMode: "USD" | "INR" | "EUR";
  rates: { INR: number; EUR: number };
  onSelectHub: (hub: Hub) => void;
  onOpenDetail: (hub: Hub) => void;
  onOpenGlobalCity?: (city: GlobalCityResult) => void;
}

function formatGlobeAmount(
  amountUsd: number,
  mode: "USD" | "INR" | "EUR",
  rates: { INR: number; EUR: number }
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

const COUNTRY_NUMERIC_IDS: Record<string, string> = {
  Thailand: "764",
  Indonesia: "360",
  Vietnam: "704",
  Japan: "392",
  India: "356",
  Spain: "724",
  Portugal: "620",
};

const GLOBAL_COUNTRY_CITIES: Record<
  string,
  { city: string; countryCode: string; lat: number; lng: number }[]
> = {
  China: [
    { city: "Beijing", countryCode: "cn", lat: 39.9042, lng: 116.4074 },
    { city: "Shanghai", countryCode: "cn", lat: 31.2304, lng: 121.4737 },
    { city: "Shenzhen", countryCode: "cn", lat: 22.5431, lng: 114.0579 },
  ],
  "United States of America": [
    { city: "New York", countryCode: "us", lat: 40.7128, lng: -74.006 },
    { city: "San Francisco", countryCode: "us", lat: 37.7749, lng: -122.4194 },
    { city: "Austin", countryCode: "us", lat: 30.2672, lng: -97.7431 },
  ],
  "United Kingdom": [
    { city: "London", countryCode: "gb", lat: 51.5072, lng: -0.1276 },
    { city: "Manchester", countryCode: "gb", lat: 53.4808, lng: -2.2426 },
    { city: "Edinburgh", countryCode: "gb", lat: 55.9533, lng: -3.1883 },
  ],
  Germany: [
    { city: "Berlin", countryCode: "de", lat: 52.52, lng: 13.405 },
    { city: "Munich", countryCode: "de", lat: 48.1351, lng: 11.582 },
  ],
  France: [
    { city: "Paris", countryCode: "fr", lat: 48.8566, lng: 2.3522 },
    { city: "Lyon", countryCode: "fr", lat: 45.764, lng: 4.8357 },
  ],
  Italy: [
    { city: "Rome", countryCode: "it", lat: 41.9028, lng: 12.4964 },
    { city: "Milan", countryCode: "it", lat: 45.4642, lng: 9.19 },
  ],
  "Saudi Arabia": [
    { city: "Riyadh", countryCode: "sa", lat: 24.7136, lng: 46.6753 },
    { city: "Jeddah", countryCode: "sa", lat: 21.4858, lng: 39.1925 },
  ],
  "United Arab Emirates": [
    { city: "Dubai", countryCode: "ae", lat: 25.2048, lng: 55.2708 },
    { city: "Abu Dhabi", countryCode: "ae", lat: 24.4539, lng: 54.3773 },
  ],
  "South Korea": [
    { city: "Seoul", countryCode: "kr", lat: 37.5665, lng: 126.978 },
    { city: "Busan", countryCode: "kr", lat: 35.1796, lng: 129.0756 },
  ],
  Australia: [
    { city: "Sydney", countryCode: "au", lat: -33.8688, lng: 151.2093 },
    { city: "Melbourne", countryCode: "au", lat: -37.8136, lng: 144.9631 },
  ],
  Canada: [
    { city: "Toronto", countryCode: "ca", lat: 43.6532, lng: -79.3832 },
    { city: "Vancouver", countryCode: "ca", lat: 49.2827, lng: -123.1207 },
  ],
  Brazil: [
    { city: "Sao Paulo", countryCode: "br", lat: -23.5505, lng: -46.6333 },
    { city: "Rio de Janeiro", countryCode: "br", lat: -22.9068, lng: -43.1729 },
  ],
  Nigeria: [
    { city: "Lagos", countryCode: "ng", lat: 6.5244, lng: 3.3792 },
    { city: "Abuja", countryCode: "ng", lat: 9.0765, lng: 7.3986 },
  ],
};

export default function GlobeView({
  hubs,
  selectedHub,
  currencyMode,
  rates,
  onSelectHub,
  onOpenDetail,
  onOpenGlobalCity,
}: GlobeViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rotation, setRotation] = useState<[number, number]>([
    -selectedHub.coordinates.lng,
    -selectedHub.coordinates.lat,
  ]);
  const [zoom, setZoom] = useState(1.05);
  const [pickedCountry, setPickedCountry] = useState<{
    id: string;
    name: string;
    curatedHubs: Hub[];
    globalCities: GlobalCityResult[];
  } | null>(null);

  const dragRef = useRef<{
    dragging: boolean;
    lastX: number;
    lastY: number;
  }>({ dragging: false, lastX: 0, lastY: 0 });
  const pinchRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const countries = useMemo(() => {
    const topo = worldData as unknown as Parameters<typeof feature>[0];
    const obj = (worldData as unknown as { objects: { countries: Parameters<typeof feature>[1] } }).objects.countries;
    return feature(topo, obj) as unknown as GeoJSON.FeatureCollection;
  }, []);

  // Smooth fly-to when selectedHub changes
  useEffect(() => {
    const targetLng = -selectedHub.coordinates.lng;
    const targetLat = -selectedHub.coordinates.lat;
    let frameId: number;

    const animate = () => {
      setRotation((prev) => {
        const dLng = targetLng - prev[0];
        const dLat = targetLat - prev[1];
        if (Math.abs(dLng) < 0.4 && Math.abs(dLat) < 0.4) {
          return [targetLng, targetLat];
        }
        frameId = requestAnimationFrame(animate);
        return [prev[0] + dLng * 0.14, prev[1] + dLat * 0.14];
      });
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [selectedHub]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const baseRadius = Math.min(width, height) * 0.42 * zoom;

    const projection = geoOrthographic()
      .scale(baseRadius)
      .translate([width / 2, height / 2])
      .rotate([rotation[0], rotation[1], 0])
      .clipAngle(90);

    const path = geoPath(projection, ctx);

    ctx.clearRect(0, 0, width, height);

    // Soft blue atmospheric glow
    const grad = ctx.createRadialGradient(
      width / 2,
      height / 2,
      baseRadius * 0.92,
      width / 2,
      height / 2,
      baseRadius * 1.18
    );
    grad.addColorStop(0, "rgba(90, 170, 230, 0.28)");
    grad.addColorStop(1, "rgba(90, 170, 230, 0)");
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, baseRadius * 1.18, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Midnight ocean sphere
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, baseRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#0f2738";
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#4d7a96";
    ctx.stroke();

    const activeCountryId = pickedCountry
      ? pickedCountry.id
      : COUNTRY_NUMERIC_IDS[selectedHub.country];

    // Draw real country polygons
    countries.features.forEach((feat) => {
      const isSelectedCountry = String(feat.id) === activeCountryId;
      ctx.beginPath();
      path(feat);
      ctx.fillStyle = isSelectedCountry ? "#0a84ff" : "#3a3a3c";
      ctx.fill();
      ctx.lineWidth = isSelectedCountry ? 1.2 : 0.6;
      ctx.strokeStyle = isSelectedCountry ? "#ffffff" : "#77777c";
      ctx.stroke();
    });

    // Draw hub pins
    hubs.forEach((hub) => {
      const coords = projection([hub.coordinates.lng, hub.coordinates.lat]);
      if (!coords) return;

      const dx = hub.coordinates.lng + rotation[0];
      const radLng = (dx * Math.PI) / 180;
      const radLat = (hub.coordinates.lat * Math.PI) / 180;
      const radRotLat = (-rotation[1] * Math.PI) / 180;
      const cosC =
        Math.sin(radRotLat) * Math.sin(radLat) +
        Math.cos(radRotLat) * Math.cos(radLat) * Math.cos(radLng);
      if (cosC <= 0) return;

      const isSelected = hub.id === selectedHub.id;
      ctx.beginPath();
      ctx.arc(coords[0], coords[1], isSelected ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? "#ffffff" : "#0a84ff";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isSelected ? "#0a84ff" : "#ffffff";
      ctx.stroke();

      if (isSelected) {
        ctx.font = "600 13px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillStyle = "#f5f5f7";
        ctx.fillText(hub.city, coords[0] + 10, coords[1] + 4);
      }
    });
  }, [countries, hubs, selectedHub, rotation, zoom]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { dragging: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      setRotation(([lng, lat]) => [
        lng + dx * (0.35 / zoom),
        Math.max(-65, Math.min(65, lat - dy * (0.35 / zoom))),
      ]);
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((z) => Math.max(0.8, Math.min(2.4, Number((z + delta).toFixed(2)))));
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      if (pinchRef.current !== null) {
        const diff = (dist - pinchRef.current) * 0.005;
        setZoom((z) => Math.max(0.8, Math.min(2.4, z + diff)));
      }
      pinchRef.current = dist;
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current = null;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const clickY = ((e.clientY - rect.top) * canvas.height) / rect.height;

    const baseRadius = Math.min(canvas.width, canvas.height) * 0.42 * zoom;
    const projection = geoOrthographic()
      .scale(baseRadius)
      .translate([canvas.width / 2, canvas.height / 2])
      .rotate([rotation[0], rotation[1], 0])
      .clipAngle(90);

    let closest: Hub | null = null;
    let minDist = 20;
    hubs.forEach((hub) => {
      const coords = projection([hub.coordinates.lng, hub.coordinates.lat]);
      if (!coords) return;
      const dist = Math.hypot(coords[0] - clickX, coords[1] - clickY);
      if (dist < minDist) {
        minDist = dist;
        closest = hub;
      }
    });

    if (closest) {
      setPickedCountry(null);
      onSelectHub(closest);
      return;
    }

    // Check if user clicked any other country polygon on the globe
    const inverted = projection.invert?.([clickX, clickY]);
    if (inverted) {
      const clickedFeat = countries.features.find((f) =>
        geoContains(f, inverted)
      );
      const countryName = (clickedFeat?.properties as { name?: string })?.name;
      const countryId = String(clickedFeat?.id || "");
      if (countryName) {
        const curated = hubs.filter(
          (h) => h.country.toLowerCase() === countryName.toLowerCase()
        );
        if (curated.length > 0) {
          setPickedCountry({
            id: countryId,
            name: countryName,
            curatedHubs: curated,
            globalCities: [],
          });
          return;
        }
        const mapped = GLOBAL_COUNTRY_CITIES[countryName];
        if (mapped) {
          setPickedCountry({
            id: countryId,
            name: countryName,
            curatedHubs: [],
            globalCities: mapped.map((m, i) => ({
              id: `mapped-${countryName}-${i}`,
              city: m.city,
              country: countryName,
              countryCode: m.countryCode,
              lat: m.lat,
              lng: m.lng,
            })),
          });
          return;
        }
        searchGlobalCities(countryName).then((cities) => {
          const exact = cities.filter(
            (c) => c.country.toLowerCase() === countryName.toLowerCase()
          );
          setPickedCountry({
            id: countryId,
            name: countryName,
            curatedHubs: [],
            globalCities: (exact.length > 0 ? exact : cities).slice(0, 3),
          });
        });
      }
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-130px)] flex flex-col lg:flex-row items-center justify-center gap-6 px-2">
      <div className="w-full lg:flex-1 flex flex-col items-center justify-center relative">
        <canvas
          ref={canvasRef}
          width={600}
          height={600}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onWheel={handleWheel}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onClick={handleCanvasClick}
          onDoubleClick={() => setZoom((z) => Math.min(2.4, z + 0.35))}
          className="w-full max-w-[560px] aspect-square cursor-grab active:cursor-grabbing touch-none"
        />
      </div>

      {pickedCountry ? (
        <div className="w-full lg:w-[400px] bg-white border border-[#e2dfd7] rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            {pickedCountry.globalCities[0]?.countryCode && (
              <img
                src={`https://flagcdn.com/${pickedCountry.globalCities[0].countryCode}.svg`}
                alt={`${pickedCountry.name} flag`}
                width={56}
                height={40}
                className="w-14 h-10 object-cover rounded-lg border border-[#e2dfd7]"
              />
            )}
            <div>
              <span className="inline-block px-2 py-0.5 rounded bg-[#f5f4f0] text-[#0284c7] text-[11px] font-semibold uppercase">
                {pickedCountry.curatedHubs.length > 0
                  ? "Curated Nomad Country"
                  : "Country Overview"}
              </span>
              <h2 className="text-xl font-bold text-[#111111] mt-1">
                {pickedCountry.name}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 py-3 border-y border-[#e2dfd7] text-xs">
            <div>
              <span className="text-[#5c5b57] block">Estimated Balanced</span>
              <b className="text-sm text-[#111111] tabular-nums">
                {pickedCountry.curatedHubs.length > 0
                  ? `${formatGlobeAmount(
                      pickedCountry.curatedHubs[0].budgetsMonthlyUSD.balanced
                        .total,
                      currencyMode,
                      rates
                    )}/mo`
                  : `Est. ${formatGlobeAmount(
                      estimateGlobalCityBudgets(
                        pickedCountry.globalCities[0]?.countryCode || "us"
                      ).balanced.total,
                      currencyMode,
                      rates
                    )}/mo`}
              </b>
            </div>
            <div>
              <span className="text-[#5c5b57] block">Top Nomad Places</span>
              <b className="text-sm text-[#111111]">
                {pickedCountry.curatedHubs.length > 0
                  ? pickedCountry.curatedHubs.map((h) => h.city).join(", ")
                  : (() => {
                      const unique = Array.from(
                        new Set(
                          pickedCountry.globalCities
                            .map((c) => c.city)
                            .filter(
                              (city) =>
                                city.toLowerCase() !==
                                pickedCountry.name.toLowerCase()
                            )
                        )
                      );
                      return unique.length > 0
                        ? unique.join(", ")
                        : "Major metro areas";
                    })()}
              </b>
            </div>
          </div>

          <p className="text-xs text-[#5c5b57]">
            Search any of these cities in Explorer for full 3-tier budgets and 15-day arrival weather.
          </p>
        </div>
      ) : (
        <div className="w-full lg:w-[400px] bg-white border border-[#e2dfd7] rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <img
              src={getCountryFlagUrl(selectedHub.country)}
              alt={`${selectedHub.country} flag`}
              width={64}
              height={48}
              className="w-16 h-12 object-cover rounded-lg border border-[#e2dfd7]"
            />
            <div>
              <h2 className="text-xl font-bold text-[#111111] leading-tight">
                {selectedHub.city}, {selectedHub.country}
              </h2>
              <p className="text-xs text-[#5c5b57] mt-0.5">
                {selectedHub.countryMeta.capital} | {selectedHub.countryMeta.istOffset}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#e2dfd7] text-xs">
            <div>
              <span className="text-[#5c5b57] block">Balanced</span>
              <b className="text-sm text-[#111111] tabular-nums">
                {formatGlobeAmount(
                  selectedHub.budgetsMonthlyUSD.balanced.total,
                  currencyMode,
                  rates
                )}
                /mo
              </b>
            </div>
            <div className="border-l border-[#e2dfd7] pl-2.5">
              <span className="text-[#5c5b57] block">Wi-Fi</span>
              <b className="text-sm text-[#111111] tabular-nums">
                {selectedHub.wifi.downloadMbpsRange}
              </b>
            </div>
            <div className="border-l border-[#e2dfd7] pl-2.5">
              <span className="text-[#5c5b57] block">Scale</span>
              <b className="text-sm text-[#111111] tabular-nums">
                {selectedHub.countryMeta.sizeVsIndiaRatio}
              </b>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(selectedHub)}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0284c7] text-white text-sm font-semibold transition-opacity hover:opacity-95"
          >
            Open Full Budget & Hangouts
          </button>
        </div>
      )}
    </div>
  );
}
