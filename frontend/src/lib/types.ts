// src/lib/types.ts
export type TMImage = { url?: string; width?: number; height?: number };

export type TMVenue = {
  name?: string;
  url?: string;
  address?: { line1?: string };
  city?: { name?: string };
  state?: { name?: string; stateCode?: string };
  location?: { latitude?: string; longitude?: string };
  images?: TMImage[];
  parkingDetail?: string;
  generalInfo?: { generalRule?: string; childRule?: string };
};

export type TMAttraction = { name?: string };

export type TMClassification = {
  segment?: { name?: string };
  genre?: { name?: string };
  subGenre?: { name?: string };
  type?: { name?: string };
  subType?: { name?: string };
};

export type TMEvent = {
  id: string;
  name?: string;
  url?: string;
  images?: TMImage[];
  dates?: {
    start?: { localDate?: string; localTime?: string };
    status?: { code?: string };
  };
  priceRanges?: { min?: number; max?: number; currency?: string }[];
  seatmap?: { staticUrl?: string };
  classifications?: TMClassification[];
  _embedded?: {
    venues?: TMVenue[];
    attractions?: TMAttraction[];
  };
};
