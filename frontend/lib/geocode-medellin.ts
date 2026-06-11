/**
 * Geocodificación nacional (toda Colombia) usando Nominatim (OpenStreetMap).
 * Gratis, sin API key. Solo frontend. Mantiene el autocompletado de nombres de lugares.
 */

export type CategoriaLugar = "lugar" | "via" | "barrio";

export interface Lugar {
  label: string;
  lat: number;
  lng: number;
  categoria?: CategoriaLugar;
}

// Bounding box de Colombia (prioriza resultados nacionales): left,top,right,bottom (lon,lat,lon,lat)
const VIEWBOX = "-79.1,13.6,-66.8,-4.3";

interface NominatimItem {
  display_name: string;
  lat: string;
  lon: string;
  class?: string;
  type?: string;
  address?: Record<string, string>;
}

/**
 * Busca lugares (direcciones, barrios, instituciones) dentro de Medellín.
 * Devuelve hasta 7 sugerencias relevantes. Ante error de red devuelve [].
 */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Lugar[]> {
  const raw = query.trim();
  if (raw.length < 3) return [];

  // Anclar la búsqueda a Colombia (nacional) si no se menciona el país
  const q = /colombia/i.test(raw) ? raw : `${raw}, Colombia`;

  const params = new URLSearchParams({
    q,
    format: "jsonv2",
    addressdetails: "1",
    namedetails: "1",
    limit: "8",
    countrycodes: "co",
    "accept-language": "es",
    viewbox: VIEWBOX,
    bounded: "0",   // no cortar: con el q anclado ya filtramos por contexto
    dedupe: "1",
  });

  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as NominatimItem[];

    const seen = new Set<string>();
    const out: Lugar[] = [];
    for (const d of data) {
      const label = buildLabel(d);
      const key = label.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        label,
        lat: parseFloat(d.lat),
        lng: parseFloat(d.lon),
        categoria: categoria(d),
      });
      if (out.length >= 7) break;
    }
    return out;
  } catch {
    return [];
  }
}

/** Construye una etiqueta legible: lugar/calle + sector + municipio. */
function buildLabel(d: NominatimItem): string {
  const a = d.address || {};
  const principal =
    a.amenity || a.shop || a.tourism || a.building || a.office ||
    (a.road ? `${a.road}${a.house_number ? " #" + a.house_number : ""}` : "") ||
    a.neighbourhood || a.suburb ||
    d.display_name.split(",")[0];

  const sector = a.suburb || a.neighbourhood || a.city_district || a.quarter;
  const municipio = a.city || a.town || a.municipality || a.village || a.county || "";
  const departamento = a.state || a.region || "";

  const partes = [principal, sector, municipio, departamento].filter(
    (p, i, arr) => p && arr.indexOf(p) === i
  );
  return partes.slice(0, 3).join(", ");
}

/** Clasifica el resultado para mostrar el icono adecuado. */
function categoria(d: NominatimItem): CategoriaLugar {
  if (d.class === "highway" || d.address?.road) return "via";
  if (d.class === "place" && ["suburb", "neighbourhood", "quarter"].includes(d.type || "")) return "barrio";
  return "lugar";
}
