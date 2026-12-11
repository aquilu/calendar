// Descarga los feriados de los países de América desde Nager.Date
// y escribe data/holidays.json, data/holidays.js (para la app) e ics/<PAÍS>.ics
// e ics/todos.ics con los países base juntos (solo feriados oficiales: son los
// archivos que se publican para suscribirse).
// Uso: node scripts/fetch-holidays.mjs [añoInicio] [añoFin]
// Sin argumentos usa la ventana móvil: del año actual (no antes de 2027) a tres años después.
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const { NAMES, DEFAULT_LAYERS, TZ, flag } = require("../src/countries.js");
const { categorize } = require("../src/categories.js");
const { normalize, buildICS, buildCombinedICS } = require("../src/ics.js");
const { applyRules } = require("./rules.cjs");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://date.nager.at/api/v3";
const FIRST_YEAR = 2027;
const from = Number(process.argv[2] || Math.max(FIRST_YEAR, new Date().getFullYear()));
const to = Number(process.argv[3] || from + 3);
const years = Array.from({ length: to - from + 1 }, (_, i) => from + i);

async function getJSON(url, tries = 4) {
  for (let i = 1; ; i++) {
    let res;
    try { res = await fetch(url); }
    catch (e) {
      if (i >= tries) throw new Error(`${url} -> ${e.cause?.code || e.message}`);
      await new Promise(r => setTimeout(r, 1000 * i));
      continue;
    }
    if (res.status === 204 || res.status === 404) return [];
    if (res.ok) return res.json();
    if (i >= tries) throw new Error(`${url} -> HTTP ${res.status}`);
    await new Promise(r => setTimeout(r, 500 * i));
  }
}

const available = new Set((await getJSON(`${API}/AvailableCountries`)).map(c => c.countryCode));
const codes = Object.keys(NAMES).filter(c => available.has(c));

// Correcciones manuales opcionales: data/overrides.json
// { "GT": { "rename": {"Good Friday": "Viernes Santo"}, "retype": {"Lunes de Carnaval": ["Optional"]},
//           "add": [{date, localName, name, global:true, types:["Public"]}], "remove": ["2027-01-11"] } }
// remove quita todo lo que la API trae en esa fecha; luego se aplica add.
let overrides = {};
try { overrides = JSON.parse(await readFile(path.join(ROOT, "data/overrides.json"), "utf8")); } catch {}

const countries = {};
const queue = codes.flatMap(code => years.map(year => ({ code, year })));
const raw = {};
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) {
    const { code, year } = queue.shift();
    const list = await getJSON(`${API}/PublicHolidays/${year}/${code}`);
    ((raw[code] ||= {})[year] = list);
  }
}));
// Años ya cotejados con fuentes oficiales; los demás salen marcados como calculados.
const verified = (overrides._verificado || []).filter(y => years.includes(y));

for (const code of codes) {
  const ov = overrides[code] || {};
  const removed = new Set(ov.remove || []);
  const rename = ov.rename || {};
  const retype = ov.retype || {};
  const list = years.flatMap(year => applyRules(code, year, (raw[code]?.[year] || [])
      .map(h => (rename[h.localName] ? { ...h, localName: rename[h.localName] } : h))
      .map(h => (retype[h.localName] ? { ...h, types: retype[h.localName] } : h))))
    .filter(h => !removed.has(h.date))
    .concat((ov.add || []).filter(h => years.includes(Number(h.date.slice(0, 4)))));
  const holidays = normalize(list).map(h => {
    const out = { ...h, category: categorize(h, ov.category) };
    if (ov.from && ov.from[h.localName]) out.from = ov.from[h.localName];
    if (!verified.includes(Number(h.date.slice(0, 4)))) out.calculated = true;
    return out;
  });
  if (holidays.length) countries[code] = { name: NAMES[code], holidays };
}

// Si los datos no cambiaron, se conserva la fecha de generación (y los archivos no cambian).
const prev = await readFile(path.join(ROOT, "data/holidays.json"), "utf8").then(JSON.parse, () => null);
const same = prev && JSON.stringify({ years: prev.years, verified: prev.verified, countries: prev.countries }) === JSON.stringify({ years, verified, countries });
const data = { source: "Nager.Date (date.nager.at)", generated: same ? prev.generated : new Date().toISOString(), years, verified, countries };

// Escribe un .ics solo si cambió algo más que la marca DTSTAMP.
async function writeICS(file, text) {
  const strip = s => s.replace(/^DTSTAMP:.*\r\n/gm, "");
  const old = await readFile(file, "utf8").catch(() => null);
  if (old !== null && strip(old) === strip(text)) return false;
  await writeFile(file, text);
  return true;
}
await mkdir(path.join(ROOT, "data"), { recursive: true });
await mkdir(path.join(ROOT, "ics"), { recursive: true });
await writeFile(path.join(ROOT, "data/holidays.json"), JSON.stringify(data, null, 1));
await writeFile(path.join(ROOT, "data/holidays.js"), "window.HOLIDAY_DATA = " + JSON.stringify(data) + ";\n");
const officialOnly = c => c.holidays.filter(h => h.global && h.types.includes("Public"));
for (const [code, c] of Object.entries(countries)) {
  await writeICS(path.join(ROOT, `ics/${code}.ics`), buildICS({ code, countryName: c.name, tz: TZ[code], holidays: officialOnly(c) }));
}
// Un solo calendario con los países base, para suscribirse a todos de una vez.
await writeICS(path.join(ROOT, "ics/todos.ics"), buildCombinedICS({
  name: "Feriados de América",
  countries: DEFAULT_LAYERS.filter(c => countries[c]).map(code => ({
    code, countryName: countries[code].name, flag: flag(code), tz: TZ[code], holidays: officialOnly(countries[code]) }))
}));
console.log(`${Object.keys(countries).length} países, años ${years.join(", ")}`);
console.log(Object.entries(countries).map(([c, v]) => `${c}:${v.holidays.length}`).join(" "));
