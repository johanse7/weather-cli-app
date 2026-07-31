import type { GeocodingResult, TemperatureUnit } from "./types.ts";

const ANSI = {
  reset: "\u001B[0m",
  cyan: "\u001B[36m",
  yellow: "\u001B[33m",
  green: "\u001B[32m",
  red: "\u001B[31m",
};

function shouldUseColor(): boolean {
  return Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
}

function paint(value: string, color: string): string {
  if (!shouldUseColor()) {
    return value;
  }

  return `${color}${value}${ANSI.reset}`;
}

export function cyan(value: string): string {
  return paint(value, ANSI.cyan);
}

export function yellow(value: string): string {
  return paint(value, ANSI.yellow);
}

export function green(value: string): string {
  return paint(value, ANSI.green);
}

export function red(value: string): string {
  return paint(value, ANSI.red);
}

export function success(value: string): string {
  return green(value);
}

export function error(value: string): string {
  return red(value);
}

export function temperature(value: string): string {
  return yellow(value);
}

export function printMenu(citiesCount: number, unit: TemperatureUnit): void {
  console.log(cyan("\n========================================"));
  console.log(cyan("            WEATHER CLI"));
  console.log(cyan("========================================"));
  console.log(cyan("  1. Clima de ciudad default"));
  console.log(cyan(`  2. Clima de todas las ciudades (${citiesCount})`));
  console.log(cyan("  3. Buscar y agregar ciudad"));
  console.log(cyan("  4. Eliminar ciudad"));
  console.log(cyan("  5. Establecer ciudad default"));
  console.log(cyan("  6. Pronostico de 7 dias (default)"));
  console.log(cyan(`  8. Ajustes (${unitSymbol(unit)})`));
  console.log(cyan("  9. Salir"));
  console.log(cyan("========================================"));
}

export function formatCityLabel(city: GeocodingResult): string {
  const region = city.admin1 ? `, ${city.admin1}` : "";
  const country = city.country ? `, ${city.country}` : "";
  return `${city.name}${region}${country}`;
}

export function unitSymbol(unit: TemperatureUnit): string {
  return unit === "F" ? "°F" : "°C";
}
