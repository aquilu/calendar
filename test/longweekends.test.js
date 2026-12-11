// Fines de semana largos y puentes, calculados a partir de los feriados oficiales.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { analyze } = require("../src/longweekends.js");

const data = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data/holidays.json"), "utf8"));
const official = h => h.global && h.types.includes("Public");
const of = (code, year) => data.countries[code].holidays.filter(h => official(h) && h.date.startsWith(String(year)));
const runs = r => r.longWeekends.map(w => w.start + ".." + w.end + " (" + w.days + ")");
const bridges = r => r.bridges.map(b => b.date + " → " + b.start + ".." + b.end + " (" + b.days + ")");
const H = (...dates) => dates.map(date => ({ date }));

test("México 2027: fines de semana largos y el puente del 17 de septiembre", () => {
  // 1 ene vie, 1 feb lun, 15 mar lun, 1 may sáb, 16 sep jue, 15 nov lun, 25 dic sáb
  const r = analyze(of("MX", 2027));
  assert.deepEqual(runs(r), [
    "2027-01-01..2027-01-03 (3)", "2027-01-30..2027-02-01 (3)", "2027-03-13..2027-03-15 (3)", "2027-11-13..2027-11-15 (3)"
  ]);
  assert.deepEqual(bridges(r), ["2027-09-17 → 2027-09-16..2027-09-19 (4)"]);
});

test("Colombia 2030: el lunes 1 de julio con dos festivos es un solo fin de semana largo", () => {
  const r = analyze(of("CO", 2030));
  assert.ok(runs(r).includes("2030-06-29..2030-07-01 (3)"), runs(r).join(", "));
  const w = r.longWeekends.find(x => x.start === "2030-06-29");
  assert.deepEqual(w.holidays, ["2030-07-01"]);
});

test("Colombia 2027: Semana Santa da cuatro días (jueves a domingo)", () => {
  assert.ok(runs(analyze(of("CO", 2027))).includes("2027-03-25..2027-03-28 (4)"));
});

test("EE. UU. 2027: el viernes después de Acción de Gracias es puente", () => {
  assert.ok(bridges(analyze(of("US", 2027))).includes("2027-11-26 → 2027-11-25..2027-11-28 (4)"));
});

test("feriado en martes: el lunes es puente; en miércoles no hay puente", () => {
  // 2027-06-01 es martes, 2027-06-09 es miércoles
  const r = analyze(H("2027-06-01", "2027-06-09"));
  assert.deepEqual(bridges(r), ["2027-05-31 → 2027-05-29..2027-06-01 (4)"]);
  assert.deepEqual(runs(r), []);
});

test("un feriado en sábado no alarga el fin de semana; en viernes sí", () => {
  assert.deepEqual(runs(analyze(H("2027-05-01"))), []);
  assert.deepEqual(bridges(analyze(H("2027-05-01"))), []);
  assert.deepEqual(runs(analyze(H("2027-04-30"))), ["2027-04-30..2027-05-02 (3)"]);
});

test("cruza el cambio de año: viernes 31 de diciembre + fin de semana", () => {
  assert.deepEqual(runs(analyze(H("2027-12-31", "2028-01-01"))), ["2027-12-31..2028-01-02 (3)"]);
});

test("los feriados de medio día (desde las 12:00) no cuentan como día libre", () => {
  // 2027-12-24 es viernes
  assert.deepEqual(runs(analyze([{ date: "2027-12-24", from: "12:00" }])), []);
  assert.deepEqual(runs(analyze([{ date: "2027-12-24" }])), ["2027-12-24..2027-12-26 (3)"]);
});

test("dos días hábiles entre feriado y fin de semana no son puente", () => {
  // 2027-06-02 miércoles: jueves y viernes hábiles
  assert.deepEqual(bridges(analyze(H("2027-06-02"))), []);
  // 2027-06-03 jueves: el viernes sí es puente
  assert.deepEqual(bridges(analyze(H("2027-06-03"))), ["2027-06-04 → 2027-06-03..2027-06-06 (4)"]);
});
