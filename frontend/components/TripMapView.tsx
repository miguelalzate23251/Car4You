"use client";

import React, { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { getRoute } from "@/lib/osrm-route";

interface Props {
  latOrigen: number;
  lngOrigen: number;
  latDestino: number;
  lngDestino: number;
  className?: string;
  style?: React.CSSProperties;
}

const PIN_ORIGIN = "#6366F1";
const PIN_DEST   = "#22D3EE";

function pinSvg(color: string, label: string) {
  return `<div style="position:relative;width:28px;height:36px;transform:translate(-50%,-100%);filter:drop-shadow(0 3px 5px rgba(0,0,0,0.45))">
    <svg width="28" height="36" viewBox="0 0 30 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15 0C6.7 0 0 6.7 0 15c0 10 15 25 15 25s15-15 15-25C30 6.7 23.3 0 15 0z" fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="15" cy="15" r="5.5" fill="white"/>
    </svg>
    <div style="position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);background:${color};color:white;font-size:9px;font-weight:700;padding:1px 5px;border-radius:4px;white-space:nowrap;letter-spacing:0.04em">${label}</div>
  </div>`;
}

export default function TripMapView({ latOrigen, lngOrigen, latDestino, lngDestino, className = "", style }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef       = useRef<LeafletMap | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !containerRef.current || mapRef.current) return;

      // Mapa estático: sin zoom, sin pan, sin interacción
      const map = L.map(containerRef.current, {
        zoomControl:       false,
        scrollWheelZoom:   false,
        doubleClickZoom:   false,
        dragging:          false,
        touchZoom:         false,
        boxZoom:           false,
        keyboard:          false,
        attributionControl: false,
      });

      // Tiles estilo "Voyager" (calles, etiquetas y POIs — look tipo Google Maps)
      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        { maxZoom: 20, subdomains: "abcd" }
      ).addTo(map);

      // Marcador origen
      const iconO = L.divIcon({ html: pinSvg(PIN_ORIGIN, "A"), className: "", iconSize: [28, 36] });
      L.marker([latOrigen, lngOrigen], { icon: iconO }).addTo(map);

      // Marcador destino
      const iconD = L.divIcon({ html: pinSvg(PIN_DEST, "B"), className: "", iconSize: [28, 36] });
      L.marker([latDestino, lngDestino], { icon: iconD }).addTo(map);

      // Línea recta provisional + encuadre inmediato (siempre hay algo visible)
      const straight: [number, number][] = [[latOrigen, lngOrigen], [latDestino, lngDestino]];
      const straightLine = L.polyline(straight, {
        color: PIN_ORIGIN, weight: 3, opacity: 0.55, dashArray: "8 6",
      }).addTo(map);
      map.fitBounds(L.latLngBounds(straight), { padding: [36, 36], maxZoom: 16 });

      mapRef.current = map;
      setTimeout(() => map.invalidateSize(), 150);

      // Ruta real por carretera (OSRM). Si llega, reemplaza la línea recta y reencuadra.
      const route = await getRoute(
        { lat: latOrigen, lng: lngOrigen },
        { lat: latDestino, lng: lngDestino }
      );
      if (cancelled || !mapRef.current) return;
      if (route && route.length > 1) {
        map.removeLayer(straightLine);
        // Trazo tipo "direcciones": casing blanco + línea de color encima.
        L.polyline(route, { color: "#ffffff", weight: 7, opacity: 0.9, lineJoin: "round", lineCap: "round" }).addTo(map);
        L.polyline(route, { color: PIN_ORIGIN, weight: 4, opacity: 0.95, lineJoin: "round", lineCap: "round" }).addTo(map);
        map.fitBounds(L.latLngBounds(route), { padding: [28, 28], maxZoom: 16 });
      }
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latOrigen, lngOrigen, latDestino, lngDestino]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden ${className}`}
      style={{ pointerEvents: "none", ...style }}
      aria-label="Vista previa del recorrido"
    />
  );
}
