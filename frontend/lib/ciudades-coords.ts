/**
 * Coordenadas aproximadas (lat, lng) de ciudades de Colombia.
 * Se usan para ubicar marcadores en el mapa visual (Leaflet).
 * El centro por defecto es Medellín.
 */

export type LatLng = [number, number];

export const MEDELLIN: LatLng = [6.2442, -75.5812];

/** Coordenadas por nombre de ciudad (clave normalizada en minúsculas, sin tildes). */
const CITY_COORDS: Record<string, LatLng> = {
  medellin: [6.2442, -75.5812],
  bogota: [4.711, -74.0721],
  cali: [3.4516, -76.532],
  cartagena: [10.391, -75.4794],
  barranquilla: [10.9685, -74.7813],
  bucaramanga: [7.1193, -73.1227],
  pereira: [4.8133, -75.6961],
  "santa marta": [11.2408, -74.199],
  manizales: [5.07, -75.5138],
  cucuta: [7.8939, -72.5078],
  armenia: [4.5339, -75.6811],
  ibague: [4.4389, -75.2322],
  villavicencio: [4.142, -73.6266],
  pasto: [1.2136, -77.2811],
  monteria: [8.748, -75.8814],
  neiva: [2.9273, -75.2819],
  // Municipios del Valle de Aburrá (Medellín metro)
  envigado: [6.1675, -75.5829],
  itagui: [6.1716, -75.6116],
  bello: [6.3378, -75.5547],
  sabaneta: [6.1517, -75.6166],
  rionegro: [6.1551, -75.3739],
};

/** Quita tildes y pasa a minúsculas para hacer match flexible. */
function normalize(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();
}

/**
 * Devuelve las coordenadas de una ciudad por nombre, o null si no se reconoce.
 * Hace match parcial (p.ej. "Medellín, Antioquia" → medellin).
 */
export function getCityCoords(name?: string | null): LatLng | null {
  if (!name) return null;
  const key = normalize(name);
  if (CITY_COORDS[key]) return CITY_COORDS[key];
  // match parcial: busca alguna ciudad contenida en el texto
  for (const city of Object.keys(CITY_COORDS)) {
    if (key.includes(city)) return CITY_COORDS[city];
  }
  return null;
}

export default CITY_COORDS;
