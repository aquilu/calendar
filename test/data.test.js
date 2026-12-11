// Revisa los datos descargados (correr antes: npm run fetch).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { DEFAULT_LAYERS } = require("../src/countries.js");

const root = path.join(__dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "data/holidays.json"), "utf8"));
const official = h => h.global && h.types.includes("Public");

test("los países base tienen feriados oficiales en cada año publicado (2027 a 2030 como mínimo)", () => {
  for (const y of [2027, 2028, 2029, 2030]) assert.ok(data.years.includes(y), "falta " + y);
  data.years.forEach((y, i) => i && assert.equal(y, data.years[i - 1] + 1, "años salteados"));
  for (const code of DEFAULT_LAYERS) {
    for (const y of data.years) {
      const n = data.countries[code].holidays.filter(h => h.date.startsWith(String(y)) && official(h)).length;
      assert.ok(n >= 6, code + " " + y + ": solo " + n + " feriados");
    }
  }
});

test("Colombia 2027 coincide con calendario-colombia.com (ley Emiliani)", () => {
  const co = data.countries.CO.holidays.filter(h => h.date.startsWith("2027") && official(h));
  assert.equal(co.length, 19);
  assert.ok(co.some(h => h.date === "2027-01-11" && /Reyes/.test(h.localName)));
  assert.ok(co.some(h => h.date === "2027-03-22" && /San José/.test(h.localName)));
  assert.ok(co.some(h => h.date === "2027-11-15" && /Cartagena/.test(h.localName)));
});

const off = code => data.countries[code].holidays.filter(official);
const dates = (code, year) => off(code).filter(h => h.date.startsWith(String(year))).map(h => h.date);

test("México no traslada feriados (LFT art. 74; calendarr.com 2027)", () => {
  const mx27 = dates("MX", 2027);
  assert.ok(mx27.includes("2027-05-01"), "falta el 1 de mayo de 2027");
  assert.ok(!mx27.includes("2027-04-30"), "el 30 de abril no es feriado");
  assert.ok(!mx27.includes("2027-12-31"), "el 31 de diciembre no es feriado");
  assert.ok(dates("MX", 2028).includes("2028-01-01"), "falta el 1 de enero de 2028");
  for (const y of [2027, 2028, 2029]) assert.equal(dates("MX", y).length, 7, "MX " + y);
});

test("Costa Rica 2027 coincide con la carta oficial del MTSS (12 feriados)", () => {
  assert.deepEqual(dates("CR", 2027), [
    "2027-01-01", "2027-03-25", "2027-03-26", "2027-04-11", "2027-05-01", "2027-07-25",
    "2027-08-02", "2027-08-15", "2027-08-31", "2027-09-15", "2027-12-01", "2027-12-25"]);
  for (const y of [2028, 2029]) assert.ok(dates("CR", y).includes(y + "-08-31"), "CR " + y + " sin 31 de agosto");
});

test("Guatemala traslada el Día del Ejército al lunes (Decreto 19-2018)", () => {
  assert.ok(dates("GT", 2027).includes("2027-06-28"));
  assert.ok(dates("GT", 2028).includes("2028-07-03"));
  assert.ok(dates("GT", 2029).includes("2029-07-02"));
  for (const y of [2027, 2028, 2029]) {
    assert.ok(!dates("GT", y).includes(y + "-06-30"), "GT " + y + " todavía con 30 de junio");
    assert.ok(!off("GT").some(h => /Resurrección/.test(h.localName)), "el Domingo de Resurrección no es asueto");
  }
});

test("Panamá según la Gaceta Oficial: 4 de noviembre solo sector público; 9 de enero = Soberanía Nacional", () => {
  // Decreto Ejecutivo 27 de 2026 (Gaceta 30635 B): feriado solo para oficinas públicas, declarado año a año.
  assert.ok(!off("PA").some(h => /Símbolos/.test(h.localName)), "el 4 de noviembre no es feriado general");
  assert.ok(data.countries.PA.holidays.some(h => /Símbolos/.test(h.localName)), "debe seguir visible como no oficial");
  // Resolución SBP-ADM-R-2026-00003 (Gaceta 30475 B) lo llama Día de la Soberanía Nacional.
  const jan9 = off("PA").filter(h => /Soberanía Nacional/.test(h.localName));
  assert.equal(jan9.length, data.years.length, "9 de enero con su nombre oficial en cada año");
});

test("Panamá: art. 46 del Código de Trabajo (Ley 70 de 2007 reformada por Ley 118 de 2013)", () => {
  const pa = y => dates("PA", y);
  // 28 de noviembre: mar/mié -> lunes anterior; jue/vie -> lunes siguiente.
  assert.ok(pa(2028).includes("2028-11-27") && !pa(2028).includes("2028-11-28"), "28 nov 2028 (martes) -> lunes 27");
  assert.ok(pa(2029).includes("2029-11-26") && !pa(2029).includes("2029-11-28"), "28 nov 2029 (miércoles) -> lunes 26");
  // 9 de enero: no se varía la fecha.
  assert.ok(pa(2028).includes("2028-01-09") && !pa(2028).includes("2028-01-10"), "9 ene 2028 se queda en su fecha");
  assert.ok(pa(2029).includes("2029-01-09"), "9 ene 2029 (miércoles) no se traslada");
});

test("Panamá: solo el martes de Carnaval es feriado por ley", () => {
  assert.ok(!off("PA").some(h => h.localName === "Lunes de Carnaval"));
  assert.equal(off("PA").filter(h => h.localName === "Martes de Carnaval").length, data.years.length);
  assert.ok(data.countries.PA.holidays.some(h => h.localName === "Lunes de Carnaval"), "el lunes debe seguir visible como no oficial");
});

// Verificación 2028-2029 contra fuentes externas (ver README).
const expected = {
  CO: { src: "calendario-colombia.com", 2028: ["01-01","01-10","03-20","04-13","04-14","05-01","05-29","06-19","06-26","07-03","07-10","07-20","08-07","08-21","10-16","11-06","11-13","12-08","12-25"],
        2029: ["01-01","01-08","03-19","03-29","03-30","05-01","05-14","06-04","06-11","07-02","07-09","07-20","08-07","08-20","10-15","11-05","11-12","12-08","12-25"] },
  MX: { src: "calendarr.com", 2028: ["01-01","02-07","03-20","05-01","09-16","11-20","12-25"], 2029: ["01-01","02-05","03-19","05-01","09-16","11-19","12-25"] },
  US: { src: "opm.gov", 2028: ["01-17","02-21","05-29","06-19","07-04","09-04","10-09","11-10","11-23","12-25"], 2029: ["01-01","01-15","02-19","05-28","06-19","07-04","09-03","10-08","11-12","11-22","12-25"] },
  NI: { src: "timeanddate.com", 2028: ["01-01","01-18","02-02","02-21","04-13","04-14","05-01","05-30","07-19","09-14","09-15","11-08","12-08","12-25"],
        2029: ["01-01","01-18","02-02","02-21","03-29","03-30","05-01","05-30","07-19","09-14","09-15","11-08","12-08","12-25"] },
  GT: { src: "timeanddate.com", 2028: ["01-01","04-13","04-14","04-15","05-01","07-03","09-15","10-20","11-01","12-24","12-25","12-31"],
        2029: ["01-01","03-29","03-30","03-31","05-01","07-02","09-15","10-20","11-01","12-24","12-25","12-31"] },
  CR: { src: "timeanddate.com + MTSS (31 ago)", 2028: ["01-01","04-11","04-13","04-14","05-01","07-25","08-02","08-15","08-31","09-15","12-01","12-25"],
        2029: ["01-01","03-29","03-30","04-11","05-01","07-25","08-02","08-15","08-31","09-15","12-01","12-25"] },
};
for (const [code, e] of Object.entries(expected)) {
  for (const y of [2028, 2029]) {
    test(code + " " + y + " coincide con " + e.src, () => {
      assert.deepEqual(dates(code, y), e[y].map(d => y + "-" + d));
    });
  }
}

test("Guatemala: Nochebuena y Fin de Año se marcan como medio día", () => {
  const gt = off("GT");
  for (const y of [2027, 2028, 2029]) {
    assert.equal(gt.find(h => h.date === y + "-12-24").localName, "Nochebuena (desde mediodía)");
    assert.equal(gt.find(h => h.date === y + "-12-31").localName, "Fin de Año (desde mediodía)");
  }
});

test("Guatemala y Honduras quedan con nombres en español", () => {
  for (const code of ["GT", "HN"]) {
    const english = data.countries[code].holidays.filter(h => /\b(Day|Friday|Saturday|Eve)\b/.test(h.localName));
    assert.deepEqual(english.map(h => h.localName), [], code);
  }
});

test("el .ics publicado de cada país base trae solo los feriados oficiales", () => {
  for (const code of DEFAULT_LAYERS) {
    const ics = fs.readFileSync(path.join(root, "ics", code + ".ics"), "utf8");
    const events = (ics.match(/BEGIN:VEVENT/g) || []).length;
    assert.equal(events, off(code).length, code);
  }
  // Panamá: el lunes de Carnaval (no oficial) no debe estar en la suscripción.
  assert.ok(!fs.readFileSync(path.join(root, "ics", "PA.ics"), "utf8").includes("Lunes de Carnaval"));
});

test("ics/todos.ics une los países base, cada feriado oficial con su país en el título", () => {
  const ics = fs.readFileSync(path.join(root, "ics", "todos.ics"), "utf8");
  const total = DEFAULT_LAYERS.reduce((n, c) => n + off(c).length, 0);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, total);
  assert.match(ics, /X-WR-CALNAME:Feriados de América/);
  const unfolded = ics.replace(/\r\n /g, "");
  // El mismo 1 de enero aparece una vez por país, distinguible en el título.
  for (const c of DEFAULT_LAYERS) {
    assert.ok(unfolded.includes("SUMMARY:" + require("../src/countries.js").flag(c) + " " + data.countries[c].name + ": "), "falta prefijo de " + c);
  }
  const uids = unfolded.match(/^UID:.*$/gm);
  assert.equal(new Set(uids).size, uids.length);
  assert.ok(!unfolded.includes("Lunes de Carnaval"));
});

test("Honduras: el 3, 12 y 21 de octubre se descansan el primer miércoles, jueves y viernes de octubre (Decreto 78-2015)", () => {
  const offDates = (c, y) => off(c).filter(h => h.date.startsWith(y)).map(h => h.date);
  const esperado = { 2027: ["2027-10-06", "2027-10-07", "2027-10-08"], 2028: ["2028-10-04", "2028-10-05", "2028-10-06"], 2029: ["2029-10-03", "2029-10-04", "2029-10-05"] };
  for (const [y, fechas] of Object.entries(esperado)) {
    assert.deepEqual(offDates("HN", y).filter(d => d.slice(5, 7) === "10"), fechas, "octubre " + y);
  }
  // Las fechas originales siguen visibles como conmemoración, no como descanso.
  const all = data.countries.HN.holidays;
  assert.ok(all.some(h => h.date === "2027-10-12" && !official(h)), "12 oct 2027 conmemorativo");
  assert.ok(all.some(h => h.date === "2027-03-25" && h.localName === "Jueves Santo"));
});

test("El Salvador: 11 asuetos nacionales por año; 3 y 5 de agosto solo en San Salvador", () => {
  for (const y of ["2027", "2028", "2029"]) {
    assert.equal(off("SV").filter(h => h.date.startsWith(y)).length, 11, y);
    for (const d of ["-08-03", "-08-05"]) {
      const h = data.countries.SV.holidays.find(x => x.date === y + d);
      assert.ok(h && !h.global && h.counties.includes("SV-SS"), y + d);
    }
  }
});

test("las capas base incluyen Honduras y El Salvador, también en ics/todos.ics", () => {
  assert.deepEqual(DEFAULT_LAYERS, ["MX", "CO", "CR", "GT", "HN", "SV", "US", "NI", "PA"]);
  const ics = fs.readFileSync(path.join(root, "ics", "todos.ics"), "utf8").replace(/\r\n /g, "");
  assert.ok(ics.includes("SUMMARY:🇭🇳 Honduras: Feriado Morazánico"));
  assert.ok(ics.includes("SUMMARY:🇸🇻 El Salvador: Día del Padre"));
});

// ---- v1.3.0: tipo de feriado, medio día con zona horaria, CHANGELOG ----
const BASE9 = ["MX", "CO", "CR", "GT", "HN", "SV", "US", "NI", "PA"];
const catOf = (code, date, re) => {
  const h = data.countries[code].holidays.find(x => x.date === date && (!re || re.test(x.localName)));
  assert.ok(h, code + " " + date + " no existe");
  return h.category;
};

test("todo feriado oficial de los países base tiene tipo: patria, religiosa o cívica", () => {
  for (const c of BASE9) for (const h of off(c)) {
    assert.ok(["patria", "religiosa", "civica"].includes(h.category), c + " " + h.date + " " + h.localName + " -> " + h.category);
  }
});

test("el tipo de feriado coincide en casos conocidos", () => {
  assert.equal(catOf("MX", "2027-09-16"), "patria");
  assert.equal(catOf("CO", "2027-03-26"), "religiosa");
  assert.equal(catOf("US", "2027-11-25"), "civica");
  assert.equal(catOf("SV", "2027-06-17"), "civica");
  assert.equal(catOf("HN", "2027-10-06"), "patria");
  assert.equal(catOf("PA", "2027-12-08"), "civica");
  assert.equal(catOf("CR", "2027-08-02"), "religiosa");
  assert.equal(catOf("NI", "2027-12-08"), "religiosa");
});

test("Guatemala: Nochebuena y Fin de Año empiezan a mediodía", () => {
  const h = data.countries.GT.holidays.find(x => x.date === "2027-12-24");
  assert.equal(h.from, "12:00");
  const ics = fs.readFileSync(path.join(root, "ics", "GT.ics"), "utf8").replace(/\r\n /g, "");
  assert.match(ics, /DTSTART;TZID=America\/Guatemala:20271224T120000/);
  assert.match(ics, /BEGIN:VTIMEZONE\r\nTZID:America\/Guatemala/);
});

test("el .ics publicado marca el tipo de cada feriado con CATEGORIES", () => {
  const ics = fs.readFileSync(path.join(root, "ics", "MX.ics"), "utf8").replace(/\r\n /g, "");
  const ev = ics.split("BEGIN:VEVENT").slice(1);
  assert.ok(ev.every(e => /\r\nCATEGORIES:(Fecha patria|Religiosa|Cívica)\r\n/.test(e)), "falta CATEGORIES");
  assert.match(ics, /SUMMARY:Día de la Independencia\r\n(?:.*\r\n)*?CATEGORIES:Fecha patria/);
});

test("la versión más reciente del CHANGELOG es la de package.json", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const log = fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
  const first = (log.match(/^## \[(\d+\.\d+\.\d+)\]/m) || [])[1];
  assert.equal(first, pkg.version);
});

// ---- v1.4.0: reglas que valen para cualquier año ----
const Y = data.years;
const offY = (c, y) => off(c).filter(h => h.date.startsWith(String(y)));
const iso = d => d.toISOString().slice(0, 10);
const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const dow = s => new Date(s + "T00:00:00Z").getUTCDay();

test("Honduras, todos los años: Feriado Morazánico = primer miércoles de octubre y los dos días siguientes", () => {
  for (const y of Y) {
    const w = utc(y, 10, 1); while (w.getUTCDay() !== 3) w.setUTCDate(w.getUTCDate() + 1);
    const esperado = [0, 1, 2].map(i => iso(new Date(w.getTime() + i * 864e5)));
    assert.deepEqual(offY("HN", y).filter(h => h.date.slice(5, 7) === "10").map(h => h.date), esperado, "HN " + y);
  }
});

test("Guatemala, todos los años: Día del Ejército en lunes (Decreto 19-2018) y sin Domingo de Resurrección", () => {
  for (const y of Y) {
    const d30 = utc(y, 6, 30), w = d30.getUTCDay();
    const shift = w === 1 ? 0 : (w === 2 || w === 3) ? -(w - 1) : (8 - w) % 7;
    const esperado = iso(new Date(d30.getTime() + shift * 864e5));
    const ej = offY("GT", y).filter(h => h.localName === "Día del Ejército").map(h => h.date);
    assert.deepEqual(ej, [esperado], "GT " + y);
    assert.equal(dow(esperado), 1);
    assert.ok(!data.countries.GT.holidays.some(h => h.date.startsWith(String(y)) && /Resurrecci/.test(h.localName)), "GT " + y + " con Domingo de Resurrección");
  }
});

test("Panamá, todos los años: 28 de noviembre según el art. 46 y 9 de enero sin traslado", () => {
  for (const y of Y) {
    const w = dow(y + "-11-28");
    const shift = { 0: 1, 1: 0, 2: -1, 3: -2, 4: 4, 5: 3, 6: 0 }[w];
    const esperado = iso(new Date(utc(y, 11, 28).getTime() + shift * 864e5));
    const ind = offY("PA", y).filter(h => /Independencia de Panamá de España/.test(h.localName)).map(h => h.date);
    assert.deepEqual(ind, [esperado], "PA 28 nov " + y);
    assert.ok(offY("PA", y).some(h => h.date === y + "-01-09" && /Soberanía/.test(h.localName)), "PA 9 ene " + y);
    assert.ok(!offY("PA", y).some(h => h.date === y + "-01-10"), "PA 10 ene " + y);
  }
});

test("Costa Rica, todos los años: 31 de agosto, Día de la Persona Negra", () => {
  for (const y of Y) assert.ok(offY("CR", y).some(h => h.date === y + "-08-31"), "CR " + y);
});

test("México, todos los años: los feriados de fecha fija no se trasladan (LFT art. 74)", () => {
  for (const y of Y) {
    const ds = offY("MX", y).map(h => h.date);
    for (const md of ["01-01", "05-01", "09-16", "12-25"]) assert.ok(ds.includes(y + "-" + md), "MX " + y + "-" + md);
    assert.ok(!ds.includes(y + "-04-30") && !ds.includes(y + "-12-31"), "MX " + y + " con traslado");
    // 1 de octubre, Transmisión del Poder Ejecutivo Federal: cada seis años (2024, 2030…).
    assert.equal(ds.length, 7 + (y % 6 === 2024 % 6 ? 1 : 0), "MX " + y);
  }
});

test("cada feriado está marcado como calculado si y solo si su año no está verificado", () => {
  for (const c of Object.values(data.countries)) for (const h of c.holidays) {
    const y = Number(h.date.slice(0, 4));
    assert.equal(!!h.calculated, !data.verified.includes(y), h.date + " " + h.localName);
  }
});

// Verificación 2030 (dic. 2026): OPM (EE. UU.), calendario-colombia.com, calendarr.com (México),
// timeanddate.com (Centroamérica). Diferencias justificadas en el README.
const expected2030 = {"MX":["01-01","02-04","03-18","05-01","09-16","10-01","11-18","12-25"],"CO":["01-01","01-07","03-25","04-18","04-19","05-01","06-03","06-24","07-01","07-01","07-15","07-20","08-07","08-19","10-14","11-04","11-11","12-08","12-25"],"CR":["01-01","04-11","04-18","04-19","05-01","07-25","08-02","08-15","08-31","09-15","12-01","12-25"],"GT":["01-01","04-18","04-19","04-20","05-01","07-01","09-15","10-20","11-01","12-24","12-25","12-31"],"HN":["01-01","04-14","04-18","04-19","04-20","05-01","09-15","10-02","10-03","10-04","12-25"],"SV":["01-01","04-18","04-19","04-20","05-01","05-10","06-17","08-06","09-15","11-02","12-25"],"US":["01-01","01-21","02-18","05-27","06-19","07-04","09-02","10-14","11-11","11-28","12-25"],"NI":["01-01","01-18","02-02","02-21","04-18","04-19","05-01","05-30","07-19","09-14","09-15","11-08","12-08","12-25"],"PA":["01-01","01-09","03-05","04-19","05-01","11-04","11-05","11-10","12-02","12-09","12-20","12-25"]};

test("2030 verificado: listas exactas de feriados oficiales de los 9 países base", () => {
  assert.ok(data.verified.includes(2030), "2030 no está en _verificado");
  for (const [c, fechas] of Object.entries(expected2030)) {
    assert.deepEqual(offY(c, 2030).map(h => h.date.slice(5)), fechas, c + " 2030");
  }
});
