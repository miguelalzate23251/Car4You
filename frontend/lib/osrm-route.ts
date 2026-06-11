/**
 * Ruta por carretera entre dos puntos usando OSRM (público, sin API key).
 * Devuelve la geometría como lista de [lat, lng] lista para Leaflet, o null si falla.
 * Gratis y solo frontend; ante error de red/limite devuelve null (se usa línea recta).
 */

export interface Punto {
  lat: number;
  lng: number;
}

export async function getRoute(
  origen: Punto,
  destino: Punto,
  signal?: AbortSignal
): Promise<[number, number][] | null> {
  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${origen.lng},${origen.lat};${destino.lng},${destino.lat}` +
      `?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const data = await res.json();
    const coords = data?.routes?.[0]?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) return null;
    // GeoJSON viene como [lng, lat] → Leaflet usa [lat, lng]
    return coords.map((c: [number, number]) => [c[1], c[0]] as [number, number]);
  } catch {
    return null;
  }
}
