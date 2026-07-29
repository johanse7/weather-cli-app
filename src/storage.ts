import { resolve } from "node:path";
import { existsSync } from "node:fs";

import type { AppData } from "./types.ts";

const DATA_FILE = resolve(process.cwd(), "weather-data.json");

const DEFAULT_DATA: AppData = {
  defaultCityId: null,
  cities: [],
  unit: "C",
};

export async function loadData(): Promise<AppData> {
  if (!existsSync(DATA_FILE)) {
    await saveData(DEFAULT_DATA);
    return { ...DEFAULT_DATA };
  }

  const file = Bun.file(DATA_FILE);
  const raw = await file.text();

  try {
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return sanitizeData(parsed);
  } catch {
    await saveData(DEFAULT_DATA);
    return { ...DEFAULT_DATA };
  }
}

export async function saveData(data: AppData): Promise<void> {
  await Bun.write(DATA_FILE, `${JSON.stringify(data, null, 2)}\n`);
}

function sanitizeData(input: Partial<AppData>): AppData {
  const cities = Array.isArray(input.cities) ? input.cities : [];
  const defaultCityId =
    typeof input.defaultCityId === "string" || input.defaultCityId === null
      ? input.defaultCityId
      : null;
  const unit = input.unit === "F" ? "F" : "C";

  return {
    defaultCityId,
    cities,
    unit,
  };
}
