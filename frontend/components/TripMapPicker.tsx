"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Lugar } from "@/lib/geocode-medellin";
import { MEDELLIN, type LatLng } from "@/lib/ciudades-coords";
import { getRoute } from "@/lib/osrm-route";

interface Props {
  origen: Lugar | null;
  destino: Lugar | null;
  onOrigenChange: (l: Lugar) => void;
  onDestinoChange: (l: Lugar) => void;
  className?: string;
}

type Mode = "origen" | "destino";

const PIN_ORIGIN = "#6366F1";
const PIN_DEST   = "#22D3EE";

function pinSvg(color: string) {
  return `<div style="position:relative;width:34px;height:44px;transform:translate(-50%,-100%);filter:drop-shadow(0 4px 6px rgba(0,0,0,0.4))">
    <svg width="34" height="44" viewBox="0 0 30 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15 0C6.7 0 0 6.7 0 15c0 10 15 25 15 25s15-15 15-25C30 6.7 23.3 0 15 0z" fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="15" cy="15" r="5.5" fill="white"/>
    </svg>
  </div>`;
}

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=es`,
      { headers: { "Accept-Language": "es" }, signal: AbortSignal.timeout(5000) }
    );
    if (!r.ok) throw new Error("fetch failed");
    const d = await r.json();
    if (d.display_name) {
      const parts: string[] = d.display_name.split(",").map((s: string) => s.trim()).filter(Boolean);
      return parts.slice(0, 3).join(", ");
    }
  } catch { /* ignore */ }
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

export default function TripMapPicker({ origen, destino, onOrigenChange, onDestinoChange, className = "" }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef       = useRef<LeafletMap | null>(null);
  const markersRef   = useRef<{ origen?: Marker; destino?: Marker; route?: ReturnType<typeof import("leaflet")["polyline"]> }>({});
  const [mode, setMode]       = useState<Mode>("origen");
  const [geocoding, setGeo]   = useState(false);

  // Mutable refs to avoid stale closures in Leaflet event handlers
  const modeRef       = useRef<Mode>("origen");
  modeRef.current     = mode;
  const onOrigenRef   = useRef(onOrigenChange);
  onOrigenRef.current = onOrigenChange;
  const onDestinoRef  = useRef(onDestinoChange);
  onDestinoRef.current = onDestinoChange;
  const origenRef     = useRef(origen);
  origenRef.current   = origen;
  const destinoRef    = useRef(destino);
  destinoRef.current  = destino;

  const placePoint = async (lat: number, lng: number, kind: Mode) => {
    // Place immediately with coordinate label, then update async
    const quick: Lugar = { lat, lng, label: `${lat.toFixed(4)}, ${lng.toFixed(4)}`, categoria: "lugar" };
    if (kind === "origen") onOrigenRef.current(quick);
    else                   onDestinoRef.current(quick);

    setGeo(true);
    const label = await reverseGeocode(lat, lng);
    const full: Lugar = { lat, lng, label, categoria: "lugar" };
    if (kind === "origen") onOrigenRef.current(full);
    else                   onDestinoRef.current(full);
    setGeo(false);

    // Auto-switch mode after placing origen when destino is empty
    if (kind === "origen" && !destinoRef.current) setMode("destino");
  };

  // Initialize map once (client only)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: MEDELLIN,
        zoom: 12,
        scrollWheelZoom: false,
        zoomControl: true,
        attributionControl: true,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        { maxZoom: 20, subdomains: "abcd", attribution: "&copy; OpenStreetMap, &copy; CARTO" }
      ).addTo(map);

      map.on("click", (e) => {
        const { lat, lng } = e.latlng;
        placePoint(lat, lng, modeRef.current);
      });

      mapRef.current = map;
      setTimeout(() => map.invalidateSize(), 200);
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
      markersRef.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render markers whenever origen/destino change
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !mapRef.current) return;
      const map = mapRef.current;

      const makeMarker = (pos: LatLng, color: string, kind: Mode): Marker => {
        const icon = L.divIcon({ html: pinSvg(color), className: "", iconSize: [34, 44] });
        const m = L.marker(pos, { icon, draggable: true }).addTo(map);
        m.on("dragend", () => {
          const { lat, lng } = (m as Marker).getLatLng();
          placePoint(lat, lng, kind);
        });
        return m;
      };

      // Clear previous
      markersRef.current.origen?.remove();
      markersRef.current.destino?.remove();
      (markersRef.current.route as { remove?: () => void } | undefined)?.remove?.();
      markersRef.current = {};

      const pts: LatLng[] = [];

      if (origen) {
        const pos: LatLng = [origen.lat, origen.lng];
        const m = makeMarker(pos, PIN_ORIGIN, "origen");
        m.bindPopup(`<strong>Origen</strong><br/><span style="font-size:12px">${origen.label}</span>`);
        markersRef.current.origen = m;
        pts.push(pos);
      }

      if (destino) {
        const pos: LatLng = [destino.lat, destino.lng];
        const m = makeMarker(pos, PIN_DEST, "destino");
        m.bindPopup(`<strong>Destino</strong><br/><span style="font-size:12px">${destino.label}</span>`);
        markersRef.current.destino = m;
        pts.push(pos);
      }

      if (origen && destino) {
        // Línea recta provisional dentro de un grupo; se mejora con la ruta real.
        const straight = L.polyline(
          [[origen.lat, origen.lng], [destino.lat, destino.lng]],
          { color: "#6366F1", weight: 4, opacity: 0.55, dashArray: "10 8" }
        );
        const group = L.layerGroup([straight]).addTo(map);
        markersRef.current.route = group as never;

        getRoute(
          { lat: origen.lat, lng: origen.lng },
          { lat: destino.lat, lng: destino.lng }
        ).then((route) => {
          if (cancelled || !mapRef.current || markersRef.current.route !== (group as never)) return;
          if (route && route.length > 1) {
            group.clearLayers();
            L.polyline(route, { color: "#ffffff", weight: 7, opacity: 0.9, lineJoin: "round", lineCap: "round" }).addTo(group);
            L.polyline(route, { color: "#6366F1", weight: 4, opacity: 0.95, lineJoin: "round", lineCap: "round" }).addTo(group);
            map.fitBounds(L.latLngBounds(route), { padding: [60, 60], maxZoom: 16 });
          }
        });
      }

      if (pts.length === 1) {
        map.setView(pts[0], 15);
      } else if (pts.length >= 2) {
        map.fitBounds(L.latLngBounds(pts), { padding: [60, 60], maxZoom: 16 });
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origen, destino]);

  return (
    <div className={`space-y-2.5 ${className}`}>
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-xs font-semibold text-(--text-secondary) uppercase tracking-wide">Colocando en mapa:</span>
        <div className="flex rounded-lg overflow-hidden border border-(--border) text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode("origen")}
            className={`flex items-center gap-1.5 px-3 py-1.5 transition-colors ${
              mode === "origen"
                ? "bg-indigo-500 text-white"
                : "bg-(--bg-tertiary) text-(--text-secondary) hover:bg-(--border)"
            }`}
          >
            <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: PIN_ORIGIN }} />
            Origen
          </button>
          <button
            type="button"
            onClick={() => setMode("destino")}
            className={`flex items-center gap-1.5 px-3 py-1.5 transition-colors border-l border-(--border) ${
              mode === "destino"
                ? "bg-cyan-500 text-white"
                : "bg-(--bg-tertiary) text-(--text-secondary) hover:bg-(--border)"
            }`}
          >
            <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: PIN_DEST }} />
            Destino
          </button>
        </div>
        {geocoding && (
          <span className="text-xs text-(--text-secondary) animate-pulse">Obteniendo dirección…</span>
        )}
      </div>

      <p className="text-xs text-(--text-secondary) leading-snug">
        Haz clic en el mapa para colocar el punto de{" "}
        <strong className={mode === "origen" ? "text-indigo-400" : "text-cyan-400"}>
          {mode === "origen" ? "origen" : "destino"}
        </strong>. Los pines son arrastrables para ajustar la posición con precisión.
      </p>

      {/* Map */}
      <div
        ref={containerRef}
        className="w-full rounded-2xl overflow-hidden border border-(--border) z-0"
        style={{ minHeight: 320 }}
        aria-label="Mapa interactivo para colocar origen y destino"
      />

      {/* Summary */}
      {(origen || destino) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {origen && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-(--bg-tertiary) border border-(--border)">
              <span className="w-2.5 h-2.5 rounded-full mt-0.5 shrink-0" style={{ background: PIN_ORIGIN }} />
              <span className="text-(--text-secondary) leading-snug break-all">{origen.label}</span>
            </div>
          )}
          {destino && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-(--bg-tertiary) border border-(--border)">
              <span className="w-2.5 h-2.5 rounded-full mt-0.5 shrink-0" style={{ background: PIN_DEST }} />
              <span className="text-(--text-secondary) leading-snug break-all">{destino.label}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
