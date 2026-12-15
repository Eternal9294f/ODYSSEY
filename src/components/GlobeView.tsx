"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import worldData from "world-atlas/countries-110m.json";
import { Hub } from "@/types/hub";
import { APP_CONFIG } from "@/config/appConfig";
import { getCountryFlagUrl } from "@/lib/flags";

interface GlobeViewProps {
  hubs: Hub[];
  selectedHub: Hub;
  onSelectHub: (hub: Hub) => void;
  onOpenDetail: (hub: Hub) => void;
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

export default function GlobeView({
  hubs,
  selectedHub,
  onSelectHub,
  onOpenDetail,
}: GlobeViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rotation, setRotation] = useState<[number, number]>([
    -selectedHub.coordinates.lng,
    -selectedHub.coordinates.lat,
  ]);
  const [zoom, setZoom] = useState(1.05);

  const dragRef = useRef<{
    dragging: boolean;
    lastX: number;
    lastY: number;
  }>({ dragging: false, lastX: 0, lastY: 0 });
  const pinchRef = useRef<number | null>(null);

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

    const activeCountryId = COUNTRY_NUMERIC_IDS[selectedHub.country];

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
    setRotation(([lng, lat]) => [
      lng + dx * (0.35 / zoom),
      Math.max(-65, Math.min(65, lat - dy * (0.35 / zoom))),
    ]);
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
      onSelectHub(closest);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-130px)] flex flex-col lg:flex-row items-center justify-center gap-6 px-2">
      <div className="w-full lg:flex-1 flex flex-col items-center justify-center relative">
        <canvas
          ref={canvasRef}
          width={620}
          height={620}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onWheel={handleWheel}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onClick={handleCanvasClick}
          onDoubleClick={() => setZoom((z) => Math.min(2.4, z + 0.35))}
          className="w-full max-w-[600px] aspect-square cursor-grab active:cursor-grabbing touch-none"
        />
      </div>

      <div className="w-full lg:w-[400px] glass rounded-[28px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3.5">
          <img
            src={getCountryFlagUrl(selectedHub.country)}
            alt={`${selectedHub.country} flag`}
            className="w-16 h-12 object-cover rounded-lg border border-white/15 shadow-sm"
          />
          <div>
            <h2 className="text-xl font-bold text-[#f5f5f7] leading-tight">
              {selectedHub.city}, {selectedHub.country}
            </h2>
            <p className="text-xs text-[rgba(235,235,245,0.62)] mt-0.5">
              {selectedHub.countryMeta.capital} | {selectedHub.countryMeta.istOffset}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 py-3 border-y border-[rgba(84,84,88,0.55)] text-xs">
          <div>
            <span className="text-[rgba(235,235,245,0.62)] block">Balanced</span>
            <b className="text-sm text-[#f5f5f7] tabular-nums">
              ${selectedHub.budgetsMonthlyUSD.balanced.total.toLocaleString("en-US")}/mo
            </b>
          </div>
          <div className="border-l border-[rgba(84,84,88,0.55)] pl-2.5">
            <span className="text-[rgba(235,235,245,0.62)] block">Wi-Fi</span>
            <b className="text-sm text-[#f5f5f7] tabular-nums">
              {selectedHub.wifi.downloadMbpsRange}
            </b>
          </div>
          <div className="border-l border-[rgba(84,84,88,0.55)] pl-2.5">
            <span className="text-[rgba(235,235,245,0.62)] block">Scale</span>
            <b className="text-sm text-[#f5f5f7] tabular-nums">
              {selectedHub.countryMeta.sizeVsIndiaRatio}
            </b>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(selectedHub)}
          className="w-full min-h-[46px] px-4 py-2.5 rounded-[14px] bg-[#0a84ff] text-white text-sm font-semibold transition-transform active:scale-[0.98]"
        >
          Open Full Budget & Hangouts
        </button>
      </div>
    </div>
  );
}
