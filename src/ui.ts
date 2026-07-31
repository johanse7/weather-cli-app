import type { GeocodingResult, TemperatureUnit } from "./types.ts";

export function printMenu(citiesCount: number, unit: TemperatureUnit): void {
  console.log("\n========================================");
  console.log("            WEATHER CLI");
  console.log("========================================");
  console.log("  1. Clima de ciudad default");
  console.log(`  2. Clima de todas las ciudades (${citiesCount})`);
  console.log("  3. Buscar y agregar ciudad");
  console.log("  4. Eliminar ciudad");
  console.log("  5. Establecer ciudad default");
  console.log(`  8. Ajustes (${unitSymbol(unit)})`);
  console.log("  9. Salir");
  console.log("========================================");
}

export function formatCityLabel(city: GeocodingResult): string {
  const region = city.admin1 ? `, ${city.admin1}` : "";
  const country = city.country ? `, ${city.country}` : "";
  return `${city.name}${region}${country}`;
}

export function unitSymbol(unit: TemperatureUnit): string {
  return unit === "F" ? "°F" : "°C";
}
