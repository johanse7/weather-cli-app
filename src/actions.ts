import type { AppData, GeocodingResult } from "./types.ts";
import {
  cyan,
  error as errorText,
  formatCityLabel,
  success,
  temperature,
  unitSymbol,
} from "./ui.ts";
import {
  getCurrentTemperature,
  getSevenDayForecast,
  searchCity,
} from "./weather-api.ts";

type PromptFn = (message: string) => Promise<string>;

export async function showDefaultCityWeather(data: AppData): Promise<void> {
  if (!data.defaultCityId) {
    console.log(errorText("No hay ciudad default configurada."));
    return;
  }

  const city = data.cities.find((item) => item.id === data.defaultCityId);
  if (!city) {
    console.log(errorText("La ciudad default ya no existe en tu lista."));
    return;
  }

  await printWeatherForCity(city, data.unit);
}

export async function showAllCitiesWeather(data: AppData): Promise<void> {
  if (data.cities.length === 0) {
    console.log(errorText("No hay ciudades guardadas."));
    return;
  }

  for (const city of data.cities) {
    await printWeatherForCity(city, data.unit);
  }
}

export async function showDefaultCitySevenDayForecast(
  data: AppData,
): Promise<void> {
  if (!data.defaultCityId) {
    console.log(errorText("No hay ciudad default configurada."));
    return;
  }

  const city = data.cities.find((item) => item.id === data.defaultCityId);
  if (!city) {
    console.log(errorText("La ciudad default ya no existe en tu lista."));
    return;
  }

  try {
    const forecast = await getSevenDayForecast(
      city.latitude,
      city.longitude,
      data.unit,
    );

    console.log(cyan("----------------------------------------"));
    console.log(cyan(`${formatCityLabel(city)}`));
    console.log(cyan("Pronostico de los proximos 7 dias"));

    for (const day of forecast) {
      console.log(
        temperature(
          `${formatForecastDate(day.date)} | Min: ${day.minTemperature}${unitSymbol(data.unit)} | Max: ${day.maxTemperature}${unitSymbol(data.unit)}`,
        ),
      );
    }
  } catch (error) {
    console.log(cyan("----------------------------------------"));
    console.log(cyan(`${formatCityLabel(city)}`));
    console.log(
      errorText(
        `No se pudo obtener el pronostico: ${error instanceof Error ? error.message : "error desconocido"}`,
      ),
    );
  }
}

export async function addCity(
  data: AppData,
  prompt: PromptFn,
): Promise<boolean> {
  const query = (await prompt("Ingresa el nombre de la ciudad: ")).trim();
  if (!query) {
    console.log(errorText("Debes ingresar un nombre de ciudad."));
    return false;
  }

  const result = await searchCity(query);

  if (!result.length) {
    console.log(errorText("No encontramos la ciudad."));
    return false;
  }

  console.log(cyan("Resultado de busqueda:"));
  printCities(result, null);

  const confirm = (await prompt("Deseas agregarla? (s/n): "))
    .trim()
    .toLowerCase();
  if (confirm !== "s") {
    console.log(errorText("Operacion cancelada."));
    return false;
  }

  const cityIdSelected = await getSelectedCity(
    result,
    "Selecciona el numero de ciudad a agregar: ",
    prompt,
  );

  if (!cityIdSelected) {
    return false;
  }

  data.cities.push(cityIdSelected);
  if (!data.defaultCityId) {
    data.defaultCityId = cityIdSelected.id;
  }

  console.log(success("Ciudad agregada correctamente."));
  return true;
}

export async function removeCity(
  data: AppData,
  prompt: PromptFn,
): Promise<boolean> {
  if (data.cities.length === 0) {
    console.log(errorText("No hay ciudades para eliminar."));
    return false;
  }

  printCities(data.cities, data.defaultCityId);

  const cityIdSelected = await getSelectedCity(
    data.cities,
    "Selecciona el numero de ciudad a eliminar: ",
    prompt,
  );

  if (!cityIdSelected) {
    return false;
  }

  data.cities = data.cities.filter((city) => city.id !== cityIdSelected.id);

  if (data.defaultCityId === cityIdSelected.id) {
    data.defaultCityId = data.cities[0]?.id ?? null;
  }

  console.log(success(`Eliminaste: ${formatCityLabel(cityIdSelected)}`));
  return true;
}

export async function setDefaultCity(
  data: AppData,
  prompt: PromptFn,
): Promise<boolean> {
  if (data.cities.length === 0) {
    console.log(errorText("No hay ciudades guardadas."));
    return false;
  }

  printCities(data.cities, data.defaultCityId);
  const raw = (await prompt("Selecciona el numero de ciudad default: ")).trim();
  const index = Number(raw) - 1;

  if (!Number.isInteger(index) || index < 0 || index >= data.cities.length) {
    console.log(errorText("Seleccion invalida."));
    return false;
  }

  const selectedCity = data.cities[index];
  if (!selectedCity) {
    console.log(errorText("Seleccion invalida."));
    return false;
  }

  data.defaultCityId = selectedCity.id;
  console.log(success(`Ciudad default actualizada: ${formatCityLabel(selectedCity)}`));
  return true;
}

export async function toggleUnit(
  data: AppData,
  prompt: PromptFn,
): Promise<boolean> {
  console.log(cyan(`Unidad actual: ${unitSymbol(data.unit)}`));
  const raw = (
    await prompt("Selecciona unidad (1 = Celsius, 2 = Fahrenheit): ")
  ).trim();

  if (raw === "1") {
    data.unit = "C";
    console.log(success("Unidad actualizada a Celsius."));
    return true;
  }

  if (raw === "2") {
    data.unit = "F";
    console.log(success("Unidad actualizada a Fahrenheit."));
    return true;
  }

  console.log(errorText("Seleccion invalida."));
  return false;
}

async function printWeatherForCity(
  city: GeocodingResult,
  unit: "C" | "F",
): Promise<void> {
  try {
    const currentTemperature = await getCurrentTemperature(
      city.latitude,
      city.longitude,
      unit,
    );
    console.log(cyan("----------------------------------------"));
    console.log(cyan(`${formatCityLabel(city)}`));
    console.log(cyan(`Coordenadas: ${city.latitude}, ${city.longitude}`));
    console.log(
      temperature(`Temperatura actual: ${currentTemperature}${unitSymbol(unit)}`),
    );
  } catch (error) {
    console.log(cyan("----------------------------------------"));
    console.log(cyan(`${formatCityLabel(city)}`));
    console.log(
      errorText(
      `No se pudo obtener el clima: ${error instanceof Error ? error.message : "error desconocido"}`,
      ),
    );
  }
}

async function getSelectedCity(
  cities: GeocodingResult[],
  promptMessage: string,
  prompt: PromptFn,
) {
  const raw = (await prompt(promptMessage))?.trim();
  const index = Number(raw) - 1;

  if (!Number.isInteger(index) || index < 0 || index >= cities.length) {
    console.log(errorText("Seleccion invalida."));
    return null;
  }

  return cities[index];
}

function printCities(
  cities: GeocodingResult[],
  defaultCityId: string | null,
): void {
  console.log(cyan("Lista de ciudades:"));
  cities.forEach((city, index) => {
    const defaultMark = city.id === defaultCityId ? " [default]" : "";
    console.log(cyan(`  ${index + 1}. ${formatCityLabel(city)}${defaultMark}`));
  });
}

function formatForecastDate(dateValue: string): string {
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  }).format(date);
}

function formatCandidateLabel(city: {
  name: string;
  admin1?: string;
  country?: string;
}): string {
  const region = city.admin1 ? `, ${city.admin1}` : "";
  const country = city.country ? `, ${city.country}` : "";
  return `${city.name}${region}${country}`;
}
