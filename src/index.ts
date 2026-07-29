import { runMenu } from "./menu.ts";
import { loadData } from "./storage.ts";

async function main(): Promise<void> {
  const data = await loadData();
  await runMenu(data);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Error fatal");
  process.exitCode = 1;
});
