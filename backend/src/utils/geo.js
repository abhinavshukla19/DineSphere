// Geospatial helpers shared across controllers and the seed script.

// Default map centre (Viman Nagar, Pune) — matches the frontend's fixed delivery zone.
export const DEFAULT_CENTER = { lat: 18.5679, lng: 73.9143 };

export const KM_TO_METERS = 1000;

// Parse a query value into a finite number, or return the fallback.
export function num(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
