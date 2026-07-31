import { stdin as input, stdout as output } from "node:process";
import { createInterface } from "node:readline/promises";
import {
  addCity,
  removeCity,
  setDefaultCity,
  showDefaultCitySevenDayForecast,
  showAllCitiesWeather,
  showDefaultCityWeather,
  toggleUnit,
} from "./actions.ts";
import { saveData } from "./storage.ts";
import type { AppData } from "./types.ts";
import { cyan, error, printMenu, success } from "./ui.ts";

const PROMPT_PREFIX = "-> ";

export async function runMenu(data: AppData): Promise<void> {
  console.log(success("Bienvenido a la aplicacion de clima!"));
  const io = createInterface({ input, output });
  const prompt = makePrompt(io);
  let running = true;

  try {
    while (running) {
      printMenu(data.cities.length, data.unit);
      const option = (await prompt(cyan("Selecciona una opcion: "))).trim();

      try {
        switch (option) {
          case "1": {
            await showDefaultCityWeather(data);
            break;
          }
          case "2": {
            await showAllCitiesWeather(data);
            break;
          }
          case "3": {
            const changed = await addCity(data, prompt);
            if (changed) {
              await saveData(data);
            }
            break;
          }
          case "4": {
            const changed = await removeCity(data, prompt);
            if (changed) {
              await saveData(data);
            }
            break;
          }
          case "5": {
            const changed = await setDefaultCity(data, prompt);
            if (changed) {
              await saveData(data);
            }
            break;
          }
          case "6": {
            await showDefaultCitySevenDayForecast(data);
            break;
          }
          case "8": {
            const changed = await toggleUnit(data, prompt);
            if (changed) {
              await saveData(data);
            }
            break;
          }
          case "9": {
            running = false;
            console.log(success("Hasta luego!"));
            break;
          }
          default: {
            console.log(error("Opcion invalida."));
            break;
          }
        }
      } catch (error) {
        console.log(
          error instanceof Error ? error.message : "Ocurrio un error inesperado.",
        );
      }
    }
  } finally {
    io.close();
  }
}

function makePrompt(io: {
  question: (query: string) => Promise<string>;
}): (message: string) => Promise<string> {
  return async (message: string): Promise<string> => {
    return io.question(`${PROMPT_PREFIX}${message}`);
  };
}
