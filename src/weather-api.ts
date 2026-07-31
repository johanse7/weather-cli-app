import type {
  ForecastResponse,
  GeocodingResult,
  TemperatureUnit,
} from "./types.ts";

interface GeocodingResponse {
  results?: GeocodingResult[];
}

export async function searchCity(name: string): Promise<GeocodingResult[]> {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", name);
  // url.searchParams.set("count", "1");
  url.searchParams.set("language", "es");
  url.searchParams.set("format", "json");

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Error en geocoding: ${response.status}`);
  }

  const data = (await response.json()) as GeocodingResponse;
  return data?.results ?? [];
}

export async function getCurrentTemperature(
  latitude: number,
  longitude: number,
  unit: TemperatureUnit,
): Promise<number> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("current", "temperature_2m");
  url.searchParams.set(
    "temperature_unit",
    unit === "F" ? "fahrenheit" : "celsius",
  );

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Error en forecast: ${response.status}`);
  }

  const data = (await response.json()) as ForecastResponse;
  const value = data.current?.temperature_2m;

  if (typeof value !== "number") {
    throw new Error("Respuesta de clima invalida");
  }

  return value;
}
