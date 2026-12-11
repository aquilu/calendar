// Países de América con nombre en español. Script clásico: sirve en el navegador
// (window.Countries) y en Node (module.exports).
(function (root) {
  var NAMES = {
    AG: "Antigua y Barbuda", AI: "Anguila", AR: "Argentina", AW: "Aruba", BB: "Barbados",
    BL: "San Bartolomé", BM: "Bermudas", BO: "Bolivia", BQ: "Caribe Neerlandés", BR: "Brasil",
    BS: "Bahamas", BZ: "Belice", CA: "Canadá", CL: "Chile", CO: "Colombia", CR: "Costa Rica",
    CU: "Cuba", CW: "Curazao", DM: "Dominica", DO: "República Dominicana", EC: "Ecuador",
    FK: "Islas Malvinas", GD: "Granada", GF: "Guayana Francesa", GL: "Groenlandia",
    GP: "Guadalupe", GT: "Guatemala", GY: "Guyana", HN: "Honduras", HT: "Haití", JM: "Jamaica",
    KN: "San Cristóbal y Nieves", KY: "Islas Caimán", LC: "Santa Lucía", MF: "San Martín",
    MQ: "Martinica", MS: "Montserrat", MX: "México", NI: "Nicaragua", PA: "Panamá", PE: "Perú",
    PM: "San Pedro y Miquelón", PR: "Puerto Rico", PY: "Paraguay", SR: "Surinam",
    SV: "El Salvador", SX: "Sint Maarten", TC: "Islas Turcas y Caicos", TT: "Trinidad y Tobago",
    US: "Estados Unidos", UY: "Uruguay", VC: "San Vicente y las Granadinas", VE: "Venezuela",
    VG: "Islas Vírgenes Británicas", VI: "Islas Vírgenes de EE. UU."
  };
  var DEFAULT_LAYERS = ["MX", "CO", "CR", "GT", "HN", "SV", "US", "NI", "PA"];

  function flag(code) {
    return String.fromCodePoint.apply(null, code.toUpperCase().split("").map(function (c) {
      return 0x1f1e6 + c.charCodeAt(0) - 65;
    }));
  }

  // Zona horaria principal (IANA) de los países base; null si el país tiene varias.
  var TZ = { MX: "America/Mexico_City", CO: "America/Bogota", CR: "America/Costa_Rica", GT: "America/Guatemala",
    HN: "America/Tegucigalpa", SV: "America/El_Salvador", US: null, NI: "America/Managua", PA: "America/Panama" };

  var api = { NAMES: NAMES, CODES: Object.keys(NAMES), DEFAULT_LAYERS: DEFAULT_LAYERS, TZ: TZ, flag: flag };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Countries = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
