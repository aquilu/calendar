// Lista, por país base, los feriados oficiales de los años aún no verificados.
// La usa el flujo "Actualizar feriados" para que el pull request se pueda revisar a ojo.
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { DEFAULT_LAYERS, flag } = require("../src/countries.js");
const data = JSON.parse(await readFile(new URL("../data/holidays.json", import.meta.url), "utf8"));
const pending = data.years.filter(y => !(data.verified || []).includes(y));
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

if (!pending.length) { console.log("Todos los años están verificados."); process.exit(0); }
for (const y of pending) {
  console.log(`### ${y} (calculado)\n`);
  for (const code of DEFAULT_LAYERS) {
    const c = data.countries[code];
    const list = c.holidays.filter(h => h.date.startsWith(String(y)) && h.global && h.types.includes("Public"));
    const items = list.map(h => `${h.date.slice(5)} ${DIAS[new Date(h.date + "T00:00:00Z").getUTCDay()]} ${h.localName}`);
    console.log(`<details><summary>${flag(code)} ${c.name}: ${list.length} feriados</summary>\n\n${items.map(i => "- " + i).join("\n")}\n</details>\n`);
  }
}
