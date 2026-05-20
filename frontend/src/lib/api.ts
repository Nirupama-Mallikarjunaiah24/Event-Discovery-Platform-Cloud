// src/lib/api.ts
// ✅ Base URL setup for local + deployed use
const API_BASE =
  import.meta.env.VITE_API_BASE ||
  (import.meta.env.DEV ? "" : "https://event-search-478004.uc.r.appspot.com");

// ✅ Generic API fetch helper
export async function api<T = any>(url: string, init?: RequestInit): Promise<T> {
  const fullUrl = url.startsWith("http") ? url : `${API_BASE}${url}`;
  const r = await fetch(fullUrl, init);
  if (!r.ok) {
    const text = await r.text().catch(() => "");
    const msg = `HTTP ${r.status} ${r.statusText}${text ? `: ${text}` : ""}`;
    throw new Error(msg);
  }
  return r.json() as Promise<T>;
}

// ✅ Event parameter type
export type EventsParams = {
  keyword: string;
  segmentId?: string;
  radius?: number | string;
  unit?: "miles" | "km";
  lat: number;
  lon: number;
  size?: number | string;
};

// ✅ Endpoint constructors
export const endpoints = {
  events: (p: EventsParams) =>
    `/api/events?${new URLSearchParams({
      keyword: p.keyword,
      segmentId: p.segmentId || "",
      radius: String(p.radius ?? "10"),
      unit: p.unit || "miles",
      lat: `${p.lat}`,
      lon: `${p.lon}`,
      size: String(p.size ?? "20"),
    }).toString()}`,

  eventById: (id: string) => `/api/event/${encodeURIComponent(id)}`,
  suggest: (q: string) => `/api/suggest?keyword=${encodeURIComponent(q)}`,
  favorites: "/api/favorites",
  spotifyArtist: (q: string) =>
    `/api/spotify/artist?q=${encodeURIComponent(q)}`,
  spotifyAlbums: (id: string) =>
    `/api/spotify/albums/${encodeURIComponent(id)}`,
};
