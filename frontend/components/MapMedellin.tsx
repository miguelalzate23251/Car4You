"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import "leaflet/dist/leaflet.css";
import { MEDELLIN, type LatLng } from "../lib/ciudades-coords";

export interface MapPoint {
  /** Coordenadas [lat, lng] */
  pos: LatLng;
  /** Título del popup */
  title?: string;
  /** Texto secundario del popup */
  subtitle?: string;
  /** Tipo de pin: origen (acento), destino (cian) o viaje (violeta) */
  kind?: "origin" | "destination" | "trip";
}

interface MapMedellinProps {
  points?: MapPoint[];
  /** Dibuja una línea entre el primer y segundo punto (ruta). */
  route?: boolean;
  center?: LatLng;
  zoom?: number;
  className?: string;
}

/** Crea un icono de pin SVG (divIcon) con color por tipo. */
function pinHtml(color: string) {
  return `
    <div style="position:relative;width:34px;height:44px;transform:translate(-50%,-100%);filter:drop-shadow(0 4px 6px rgba(0,0,0,0.35))">
      <svg width="34" height="44" viewBox="0 0 30 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 0C6.7 0 0 6.7 0 15c0 10 15 25 15 25s15-15 15-25C30 6.7 23.3 0 15 0z" fill="${color}" stroke="white" stroke-width="1.5"/>
        <circle cx="15" cy="15" r="5.5" fill="white"/>
      </svg>
    </div>`;
}

const KIND_COLORS: Record<NonNullable<MapPoint["kind"]>, string> = {
  origin: "#6366F1",
  destination: "#22D3EE",
  trip: "#A855F7",
};

export default function MapMedellin({
  points = [],
  route = false,
  center = MEDELLIN,
  zoom = 12,
  className = "",
}: MapMedellinProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);

  // Inicializa el mapa una sola vez (client-only).
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const L = await import("leaflet");
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center,
        zoom,
        scrollWheelZoom: false,
        attributionControl: true,
        zoomControl: true,
      });

      // Tiles ESRI World Street Map — estilo realista, nunca oscuro
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
        {
          maxZoom: 19,
          attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom",
        }
      ).addTo(map);

      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;

      // Pinta los puntos iniciales
      renderPoints(L);
      // Asegura el render correcto al montar dentro de contenedores flex/grid
      setTimeout(() => map.invalidateSize(), 200);
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-pinta los marcadores cuando cambian los puntos.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled) return;
      renderPoints(L);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, route]);

  async function renderPoints(L: typeof import("leaflet")) {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (points.length === 0) return;

    points.forEach((p) => {
      const color = KIND_COLORS[p.kind ?? "trip"];
      const icon = L.divIcon({
        html: pinHtml(color),
        className: "",
        iconSize: [30, 40],
      });
      const marker = L.marker(p.pos, { icon });
      if (p.title || p.subtitle) {
        marker.bindPopup(
          `<strong>${p.title ?? ""}</strong>${p.subtitle ? `<br/>${p.subtitle}` : ""}`
        );
      }
      marker.addTo(layer);
    });

    // Línea de ruta entre los dos primeros puntos
    if (route && points.length >= 2) {
      L.polyline([points[0].pos, points[1].pos], {
        color: "#6366F1",
        weight: 4,
        opacity: 0.7,
        dashArray: "8 8",
      }).addTo(layer);
    }

    // Ajusta el encuadre a todos los puntos
    if (points.length === 1) {
      map.setView(points[0].pos, 16);
    } else {
      const bounds = L.latLngBounds(points.map((p) => p.pos));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    }
  }

  return (
    <div
      ref={containerRef}
      className={`w-full rounded-2xl overflow-hidden border border-(--border) z-0 ${className}`}
      style={{ minHeight: 280 }}
      aria-label="Mapa de viajes"
    />
  );
}
