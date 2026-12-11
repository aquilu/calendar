// Fines de semana largos y puentes. Script clásico: sirve en el navegador
// (window.LongWeekends) y en Node (module.exports).
//
// Día libre: sábado, domingo o feriado oficial de día completo (los de medio
// día, con hora "from", no cuentan).
// Fin de semana largo: tres o más días libres seguidos (siempre incluye un feriado).
// Puente: un solo día hábil entre dos bloques de días libres, al menos uno con
// feriado; si se toma, el descanso es la suma de los dos bloques más ese día.
(function (root) {
  var DAY = 86400000;
  function toTime(date) { var p = date.split("-").map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }
  function toDate(t) { return new Date(t).toISOString().slice(0, 10); }
  function isWeekend(t) { var d = new Date(t).getUTCDay(); return d === 0 || d === 6; }

  function analyze(holidays) {
    var off = {};
    (holidays || []).forEach(function (h) { if (!h.from) off[toTime(h.date)] = h.date; });
    var times = Object.keys(off).map(Number).sort(function (a, b) { return a - b; });
    if (!times.length) return { longWeekends: [], bridges: [] };
    // Recorre desde el lunes anterior al primer feriado hasta el domingo posterior al último.
    var start = times[0] - 7 * DAY, end = times[times.length - 1] + 7 * DAY;
    var blocks = [], cur = null;
    for (var t = start; t <= end; t += DAY) {
      var free = isWeekend(t) || off[t] !== undefined;
      if (free) {
        if (!cur) cur = { s: t, e: t, holidays: [] };
        cur.e = t;
        if (off[t] !== undefined) cur.holidays.push(off[t]);
      } else if (cur) { blocks.push(cur); cur = null; }
    }
    if (cur) blocks.push(cur);
    var len = function (b) { return Math.round((b.e - b.s) / DAY) + 1; };
    var longWeekends = blocks.filter(function (b) { return len(b) >= 3; }).map(function (b) {
      return { start: toDate(b.s), end: toDate(b.e), days: len(b), holidays: b.holidays };
    });
    var bridges = [];
    for (var i = 1; i < blocks.length; i++) {
      var a = blocks[i - 1], b = blocks[i];
      if (b.s - a.e !== 2 * DAY) continue;
      if (!a.holidays.length && !b.holidays.length) continue;
      bridges.push({ date: toDate(a.e + DAY), start: toDate(a.s), end: toDate(b.e), days: len(a) + len(b) + 1,
        holidays: a.holidays.concat(b.holidays) });
    }
    return { longWeekends: longWeekends, bridges: bridges };
  }

  var api = { analyze: analyze };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.LongWeekends = api;
})(this);
