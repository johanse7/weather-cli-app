import { randomUUID } from "node:crypto";

import { getCurrentTemperature, searchCity } from "./weather-api.ts";
import { formatCityLabel, unitSymbol } from "./ui.ts";
import type { AppData, SavedCity } from "./types.ts";

type PromptFn = (message: string) => Promise<string>;

export async function showDefaultCityWeather(data: AppData): Promise<void> {
  if (!data.defaultCityId) {
    console.log("No hay ciudad default configurada.");
    return;
  }

  const city = data.cities.find((item) => item.id === data.defaultCityId);
  if (!city) {
    console.log("La ciudad default ya no existe en tu lista.");
    return;
  }

  await printWeatherForCity(city, data.unit);
}

export async function showAllCitiesWeather(data: AppData): Promise<void> {
  if (data.cities.length === 0) {
    console.log("No hay ciudades guardadas.");
    return;
  }

  for (const city of data.cities) {
    await printWeatherForCity(city, data.unit);
  }
}

export async function addCity(data: AppData, prompt: PromptFn): Promise<boolean> {
  const query = (await prompt("Ingresa el nombre de la ciudad: ")).trim();
  if (!query) {
    console.log("Debes ingresar un nombre de ciudad.");
    return false;
  }

  const result = await searchCity(query);

  if (!result) {
    console.log("No encontramos la ciudad.");
    return false;
  }

  const alreadyExists = data.cities.some(
    (city) => city.name.toLowerCase() === result.name.toLowerCase() && city.country === result.country,
  );

  if (alreadyExists) {
    console.log("Esa ciudad ya esta guardada.");
    return false;
  }

  console.log(`Encontrada: ${formatCandidateLabel(result)} (${result.latitude}, ${result.longitude})`);
  const confirm = (await prompt("Deseas agregarla? (s/n): ")).trim().toLowerCase();
  if (confirm !== "s") {
    console.log("Operacion cancelada.");
    return false;
  }

  const city: SavedCity = {
    id: randomUUID(),
    name: result.name,
    country: result.country,
    admin1: result.admin1,
    latitude: result.latitude,
    longitude: result.longitude,
  };

  data.cities.push(city);
  if (!data.defaultCityId) {
    data.defaultCityId = city.id;
  }

  console.log("Ciudad agregada correctamente.");
  return true;
}

export async function removeCity(data: AppData, prompt: PromptFn): Promise<boolean> {
  if (data.cities.length === 0) {
    console.log("No hay ciudades para eliminar.");
    return false;
  }

  printCities(data.cities, data.defaultCityId);
  const raw = (await prompt("Selecciona el numero de ciudad a eliminar: ")).trim();
  const index = Number(raw) - 1;

  if (!Number.isInteger(index) || index < 0 || index >= data.cities.length) {
    console.log("Seleccion invalida.");
    return false;
  }

  const [removed] = data.cities.splice(index, 1);
  if (!removed) {
    console.log("No se pudo eliminar la ciudad.");
    return false;
  }

  if (data.defaultCityId === removed.id) {
    data.defaultCityId = data.cities[0]?.id ?? null;
  }

  console.log(`Eliminaste: ${formatCityLabel(removed)}`);
  return true;
}

export async function setDefaultCity(data: AppData, prompt: PromptFn): Promise<boolean> {
  if (data.cities.length === 0) {
    console.log("No hay ciudades guardadas.");
    return false;
  }

  printCities(data.cities, data.defaultCityId);
  const raw = (await prompt("Selecciona el numero de ciudad default: ")).trim();
  const index = Number(raw) - 1;

  if (!Number.isInteger(index) || index < 0 || index >= data.cities.length) {
    console.log("Seleccion invalida.");
    return false;
  }

  const selectedCity = data.cities[index];
  if (!selectedCity) {
    console.log("Seleccion invalida.");
    return false;
  }

  data.defaultCityId = selectedCity.id;
  console.log(`Ciudad default actualizada: ${formatCityLabel(selectedCity)}`);
  return true;
}

export async function toggleUnit(data: AppData, prompt: PromptFn): Promise<boolean> {
  console.log(`Unidad actual: ${unitSymbol(data.unit)}`);
  const raw = (await prompt("Selecciona unidad (1 = Celsius, 2 = Fahrenheit): ")).trim();

  if (raw === "1") {
    data.unit = "C";
    console.log("Unidad actualizada a Celsius.");
    return true;
  }

  if (raw === "2") {
    data.unit = "F";
    console.log("Unidad actualizada a Fahrenheit.");
    return true;
  }

  console.log("Seleccion invalida.");
  return false;
}

async function printWeatherForCity(city: SavedCity, unit: "C" | "F"): Promise<void> {
  try {
    const temperature = await getCurrentTemperature(city.latitude, city.longitude, unit);
    console.log("----------------------------------------");
    console.log(`${formatCityLabel(city)}`);
    console.log(`Coordenadas: ${city.latitude}, ${city.longitude}`);
    console.log(`Temperatura actual: ${temperature}${unitSymbol(unit)}`);
  } catch (error) {
    console.log("----------------------------------------");
    console.log(`${formatCityLabel(city)}`);
    console.log(
      `No se pudo obtener el clima: ${error instanceof Error ? error.message : "error desconocido"}`,
    );
  }
}

function printCities(cities: SavedCity[], defaultCityId: string | null): void {
  console.log("Ciudades guardadas:");
  cities.forEach((city, index) => {
    const defaultMark = city.id === defaultCityId ? " [default]" : "";
    console.log(`  ${index + 1}. ${formatCityLabel(city)}${defaultMark}`);
  });
}

function  formatCandidateLabel(city: { name: string; admin1?: string; country?: string }): string {
  const region = city.admin1 ? `, ${city.admin1}` : "";
  const country = city.country ? `, ${city.country}` : "";
  return `${city.name}${region}${country}`;
}
