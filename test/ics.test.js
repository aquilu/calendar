const test = require("node:test");
const assert = require("node:assert/strict");
const { buildICS, normalize } = require("../src/ics.js");

// Deshace el plegado de líneas de RFC 5545 y devuelve los eventos como objetos.
function parseEvents(ics) {
  const lines = ics.replace(/\r\n /g, "").split("\r\n");
  const events = [];
  let cur = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") cur = {};
    else if (line === "END:VEVENT") { events.push(cur); cur = null; }
    else if (cur) { const i = line.indexOf(":"); cur[line.slice(0, i)] = line.slice(i + 1); }
  }
  return events;
}

const fixture = [
  { date: "2027-01-11", localName: "Día de los Reyes Magos", name: "Epiphany", global: true, counties: null, types: ["Public"] },
  { date: "2027-12-31", localName: "Fin de Año", name: "New Year's Eve", global: true, counties: null, types: ["Public"] },
  { date: "2027-02-12", localName: "Lincoln's Birthday", name: "Lincoln's Birthday", global: false, counties: ["US-CA", "US-NY"], types: ["Observance"] },
  { date: "2027-11-29", localName: "Independencia de Panamá de España, con un nombre muy largo para forzar el plegado de líneas", name: "Independence", global: true, counties: null, types: ["Public"] },
];

test("cada feriado es un evento de día completo con la fecha correcta", () => {
  const ev = parseEvents(buildICS({ code: "XX", countryName: "Prueba", holidays: fixture, stamp: "20270101T000000Z" }));
  assert.equal(ev.length, 4);
  assert.equal(ev[0]["DTSTART;VALUE=DATE"], "20270111");
  assert.equal(ev[0]["DTEND;VALUE=DATE"], "20270112");
  assert.equal(ev[0].SUMMARY, "Día de los Reyes Magos");
  // el 31 de diciembre termina el 1 de enero del año siguiente
  assert.equal(ev[1]["DTEND;VALUE=DATE"], "20280101");
});

test("los regionales se marcan y llevan sus regiones en la descripción", () => {
  const ev = parseEvents(buildICS({ code: "US", countryName: "EE. UU.", holidays: fixture, stamp: "20270101T000000Z" }));
  assert.equal(ev[2].SUMMARY, "Lincoln's Birthday (regional)");
  assert.equal(ev[2].DESCRIPTION, "Lincoln's Birthday\\nRegional: US-CA\\, US-NY");
});

test("escapa comas, pliega a 75 octetos y usa CRLF", () => {
  const ics = buildICS({ code: "PA", countryName: "Panamá", holidays: fixture, stamp: "20270101T000000Z" });
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(!/[^\r]\n/.test(ics), "hay saltos de línea sin CR");
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, "línea larga: " + line);
  const ev = parseEvents(ics);
  assert.equal(ev[3].SUMMARY, "Independencia de Panamá de España\\, con un nombre muy largo para forzar el plegado de líneas");
  assert.match(ics, /X-WR-CALNAME:Feriados Panamá/);
});

test("los UID son únicos y estables", () => {
  const a = parseEvents(buildICS({ code: "CO", countryName: "Colombia", holidays: fixture, stamp: "20270101T000000Z" }));
  const b = parseEvents(buildICS({ code: "CO", countryName: "Colombia", holidays: fixture, stamp: "20290101T000000Z" }));
  assert.equal(new Set(a.map(e => e.UID)).size, a.length);
  assert.deepEqual(a.map(e => e.UID), b.map(e => e.UID));
});

test("normalize junta duplicados de fecha y nombre, y ordena por fecha", () => {
  const out = normalize([
    { date: "2027-03-26", localName: "Good Friday", name: "Good Friday", global: false, counties: ["US-TX"], types: ["Public"] },
    { date: "2027-01-01", localName: "Año Nuevo", name: "New Year's Day", global: true, counties: null, types: ["Public"] },
    { date: "2027-03-26", localName: "Good Friday", name: "Good Friday", global: false, counties: ["US-CT", "US-TX"], types: ["Optional"] },
  ]);
  assert.deepEqual(out.map(h => h.date), ["2027-01-01", "2027-03-26"]);
  assert.deepEqual(out[1].counties, ["US-CT", "US-TX"]);
  assert.deepEqual(out[1].types, ["Public", "Optional"]);
  assert.equal(out[1].global, false);
});

test("un feriado de medio día es un evento con hora y zona del país, con su VTIMEZONE", () => {
  const ics = buildICS({ code: "GT", countryName: "Guatemala", tz: "America/Guatemala", stamp: "20270101T000000Z",
    holidays: [{ date: "2027-12-24", localName: "Nochebuena (desde mediodía)", name: "Christmas Eve", global: true, counties: null, types: ["Public"], category: "religiosa", from: "12:00" }] });
  const [ev] = parseEvents(ics);
  assert.equal(ev["DTSTART;TZID=America/Guatemala"], "20271224T120000");
  assert.equal(ev["DTEND;TZID=America/Guatemala"], "20271225T000000");
  assert.equal(ev.CATEGORIES, "Religiosa");
  assert.match(ics, /BEGIN:VTIMEZONE\r\nTZID:America\/Guatemala\r\nBEGIN:STANDARD\r\nDTSTART:19700101T000000\r\nTZOFFSETFROM:-0600\r\nTZOFFSETTO:-0600/);
});

test("sin tipo no se escribe CATEGORIES y sin hora no hay VTIMEZONE", () => {
  const ics = buildICS({ code: "XX", countryName: "Prueba", holidays: fixture, stamp: "20270101T000000Z" });
  assert.ok(!ics.includes("CATEGORIES"));
  assert.ok(!ics.includes("VTIMEZONE"));
});

test("un feriado calculado lleva el aviso en la descripción", () => {
  const ics = buildICS({ code: "XX", countryName: "Prueba", stamp: "20270101T000000Z",
    holidays: [{ date: "2031-01-01", localName: "Año Nuevo", name: "New Year's Day", global: true, counties: null, types: ["Public"], calculated: true }] });
  assert.match(parseEvents(ics)[0].DESCRIPTION, /Fecha calculada/);
});
