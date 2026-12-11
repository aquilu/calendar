// Reglas de feriados que valen para cualquier año.
// Corrigen lo que la fuente (Nager.Date) calcula distinto a la ley de cada país.
// Se aplican a la lista de un país y un año ya traducida (rename/retype de overrides.json).
"use strict";

const DAY = 864e5;
const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const iso = d => d.toISOString().slice(0, 10);
const plus = (s, n) => iso(new Date(new Date(s + "T00:00:00Z").getTime() + n * DAY));
const dow = s => new Date(s + "T00:00:00Z").getUTCDay();
const DOW = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const base = { global: true, counties: null };

// México: la Ley Federal del Trabajo (art. 74) no traslada los feriados de fecha fija.
function MX(list, y) {
  const fixed = { "New Year's Day": "01-01", "Labour Day": "05-01", "Independence Day": "09-16", "Christmas Day": "12-25" };
  const out = list.filter(h => !(fixed[h.name] && h.date !== y + "-" + fixed[h.name]));
  for (const [name, md] of Object.entries(fixed)) {
    if (!out.some(h => h.name === name && h.date === y + "-" + md)) {
      const model = list.find(h => h.name === name);
      if (model) out.push({ ...model, date: y + "-" + md });
    }
  }
  return out;
}

// Guatemala: Día del Ejército (30 de junio) se descansa en lunes, Decreto 19-2018:
// martes o miércoles -> lunes anterior; jueves a domingo -> lunes siguiente.
// El Domingo de Resurrección no está en el art. 127 del Código de Trabajo.
function GT(list, y) {
  const d = y + "-06-30", w = dow(d);
  const shift = w === 1 ? 0 : (w === 2 || w === 3) ? 1 - w : (8 - w) % 7;
  return list
    .filter(h => h.name !== "Easter Sunday" && h.localName !== "Domingo de Resurrección")
    .map(h => (h.name === "Army Day" ? { ...h, date: plus(d, shift) } : h));
}

// Honduras: Decreto Legislativo 78-2015. El 3, 12 y 21 de octubre se descansan juntos el
// primer miércoles de octubre y los dos días siguientes; las fechas originales quedan
// como conmemorativas.
function HN(list, y) {
  const w = utc(y, 10, 1); while (w.getUTCDay() !== 3) w.setUTCDate(w.getUTCDate() + 1);
  const days = [0, 1, 2].map(i => iso(new Date(w.getTime() + i * DAY)));
  const orig = [
    ["03", "Día de Francisco Morazán / Día del Soldado", "Francisco Morazán's Day/Soldier's Day"],
    ["12", "Día de la Raza", "Columbus Day"],
    ["21", "Día de las Fuerzas Armadas", "Army Day"]
  ];
  const out = list.filter(h => !orig.some(([dd]) => h.date === y + "-10-" + dd));
  orig.forEach(([dd, local, en], i) => {
    out.push({ ...base, date: days[i], localName: "Feriado Morazánico: " + local + " (" + Number(dd) + " oct)", name: "Morazán Holiday: " + en, types: ["Public"] });
    if (!days.includes(y + "-10-" + dd)) {
      out.push({ ...base, date: y + "-10-" + dd, localName: local + " (se descansa en el Feriado Morazánico)", name: en, types: ["Observance"] });
    }
  });
  return out;
}

// Panamá: art. 46 del Código de Trabajo (Ley 70 de 2007, reformada por la Ley 118 de 2013).
// El 28 de noviembre se traslada: martes o miércoles -> lunes anterior; jueves o viernes ->
// lunes siguiente. En domingo pasa al lunes por decreto (práctica de 2016 y 2017).
// El 9 de enero se conmemora sin variar la fecha.
function PA(list, y) {
  const d = y + "-11-28", w = dow(d);
  const shift = { 0: 1, 1: 0, 2: -1, 3: -2, 4: 4, 5: 3, 6: 0 }[w];
  const rest = plus(d, shift);
  const SOB = "Día de la Soberanía Nacional (Día de los Mártires)";
  const out = list.filter(h => !/Independencia de Panamá de España/.test(h.localName) && h.localName !== SOB);
  if (shift === 0) {
    out.push({ ...base, date: d, localName: "Independencia de Panamá de España", name: "Independence from Spain", types: ["Public"] });
  } else {
    const r = new Date(rest + "T00:00:00Z").getUTCDate() + (rest.slice(5, 7) === "12" ? " de diciembre" : "");
    out.push({ ...base, date: rest, localName: "Independencia de Panamá de España (descanso del 28 de noviembre)", name: "Independence from Spain (observed)", types: ["Public"] });
    out.push({ ...base, date: d, localName: "Independencia de Panamá de España (se descansa el " + DOW[dow(rest)] + " " + r + ")", name: "Independence from Spain", types: ["Observance"] });
  }
  out.push({ ...base, date: y + "-01-09", localName: SOB, name: "Martyrs' Day", types: ["Public"] });
  return out;
}

// Costa Rica: 31 de agosto, Día de la Persona Negra y la Cultura Afrocostarricense
// (Ley 9526; el MTSS lo publica cada año en su calendario de feriados).
function CR(list, y) {
  if (list.some(h => h.date === y + "-08-31")) return list;
  return list.concat({ ...base, date: y + "-08-31", localName: "Día de la Persona Negra y la Cultura Afrocostarricense", name: "Day of the Black Person and Afro-Costa Rican Culture", types: ["Public"] });
}

const RULES = { MX, GT, HN, PA, CR };

function applyRules(code, year, list) {
  return RULES[code] ? RULES[code](list, year) : list;
}

module.exports = { applyRules, RULES };
