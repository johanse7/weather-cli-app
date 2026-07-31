export type TemperatureUnit = "C" | "F";



export interface AppData {
  defaultCityId: string | null;
  cities: GeocodingResult[];
  unit: TemperatureUnit;
}

export interface GeocodingResult {
  id: string;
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

export interface DailyForecast {
  time?: string[];
  temperature_2m_max?: number[];
  temperature_2m_min?: number[];
}

export interface SevenDayForecastResponse {
  daily?: DailyForecast;
}

export interface ForecastDay {
  date: string;
  maxTemperature: number;
  minTemperature: number;
}
