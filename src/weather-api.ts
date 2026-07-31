import type {
  ForecastDay,
  ForecastResponse,
  GeocodingResult,
  SevenDayForecastResponse,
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

export async function getSevenDayForecast(
  latitude: number,
  longitude: number,
  unit: TemperatureUnit,
): Promise<ForecastDay[]> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min");
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set(
    "temperature_unit",
    unit === "F" ? "fahrenheit" : "celsius",
  );

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Error en forecast: ${response.status}`);
  }

  const data = (await response.json()) as SevenDayForecastResponse;
  console.log("Datos de pronostico recibidos:", data);
  const dates = data.daily?.time;
  const maxTemps = data.daily?.temperature_2m_max;
  const minTemps = data.daily?.temperature_2m_min;

  if (!dates || !maxTemps || !minTemps) {
    throw new Error("Respuesta de pronostico invalida");
  }

  const maxLength = Math.min(dates.length, maxTemps.length, minTemps.length, 7);

  const forecastDays: ForecastDay[] = [];

  for (let i = 0; i < maxLength; i += 1) {
    const date = dates[i];
    const maxTemperature = maxTemps[i];
    const minTemperature = minTemps[i];

    if (
      typeof date !== "string" ||
      typeof maxTemperature !== "number" ||
      typeof minTemperature !== "number"
    ) {
      throw new Error("Respuesta de pronostico invalida");
    }

    forecastDays.push({ date, maxTemperature, minTemperature });
  }

  if (forecastDays.length === 0) {
    throw new Error("No hay datos de pronostico disponibles");
  }

  return forecastDays;
}
