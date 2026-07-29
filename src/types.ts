export type TemperatureUnit = "C" | "F";

export interface SavedCity {
  id: string;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface AppData {
  defaultCityId: string | null;
  cities: SavedCity[];
  unit: TemperatureUnit;
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export interface ForecastCurrent {
  temperature_2m: number;
}

export interface ForecastResponse {
  current?: ForecastCurrent;
}
