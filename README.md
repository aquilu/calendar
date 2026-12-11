<p align="center">
  <img src="docs/logo.svg" alt="Feriados de América" width="120">
</p>

<h1 align="center">🗓️ Feriados de América</h1>

<p align="center">
  <strong>Todos los feriados del continente en un solo calendario. ¡A DESCANSAR!</strong>
</p>

<p align="center">
  <a href="https://aquilu.github.io/calendar/"><img src="https://img.shields.io/badge/en%20vivo-GitHub%20Pages-1a73e8?style=for-the-badge" alt="En vivo en GitHub Pages"></a>
  <img src="https://img.shields.io/badge/versi%C3%B3n-1.6.0-0b8043?style=for-the-badge" alt="Versión 1.6.0">
  <img src="https://img.shields.io/badge/pa%C3%ADses-55-f4511e?style=for-the-badge" alt="55 países">
  <img src="https://img.shields.io/badge/dependencias-0-8e24aa?style=for-the-badge" alt="Cero dependencias">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-616161?style=for-the-badge" alt="Licencia MIT"></a>
</p>

<p align="center">
  <a href="https://aquilu.github.io/calendar/">Sitio</a> ·
  <a href="#suscribirse">Suscribirse</a> ·
  <a href="#como-funciona">Cómo funciona</a> ·
  <a href="#verificacion">Fuentes</a> ·
  <a href="#anios">Años nuevos</a> ·
  <a href="#instalar">Instalar en tu empresa</a> ·
  <a href="CHANGELOG.md">Cambios</a>
</p>

**Feriados de América** es _tu propio calendario de feriados para todo el continente_. Pones una capa por país, le das un color y listo: ves de un vistazo qué días descansa México, Colombia, Costa Rica, Guatemala, Honduras, El Salvador, Estados Unidos, Nicaragua y Panamá, y cuándo coinciden. Puedes agregar cualquiera de los 55 países de América.

No es otra lista copiada de internet. Cada feriado de los países base se cotejó con fuentes oficiales: la Gaceta Oficial de Panamá, el MTSS de Costa Rica, la OPM de EE. UU., los decretos de Guatemala y Honduras… y cuando la fuente pública estaba mal, se corrigió y se dejó escrito por qué.

Además, te suscribes una vez y tu Google Calendar, Apple Calendar u Outlook se mantiene al día solo.

<p align="center">
  <img src="docs/captura-mes.png" alt="Vista Mes: septiembre de 2027 con los feriados de 9 países" width="900">
</p>

---

## ⚡ TL;DR

```sh
# Verlo ya: nada que instalar
open https://aquilu.github.io/calendar/

# Suscribirte a los 9 países en un solo calendario
https://aquilu.github.io/calendar/ics/todos.ics

# Correrlo en tu máquina
git clone https://github.com/aquilu/calendar.git && cd calendar
open index.html          # funciona directo desde el archivo, sin servidor
```

## ✨ Highlights

- **Capas por país, como Google Calendar.** Prende, apaga y cambia el color de cada país. Los días compartidos se pintan con los colores de todos.
- **Tres vistas: Mes, Año y Agenda.** Con botón **Hoy**, mini calendario y atajos de teclado.
- **55 países de América** listos para agregar con un clic.
- **Verificado en fuentes oficiales.** Gacetas, decretos, ministerios de trabajo. Cada corrección cita su fuente en `data/overrides.json`.
- **Fechas patrias 🏛, religiosas ✝ y cívicas.** Filtra por tipo en todas las vistas.
- **Fines de semana largos 🏖 y puentes 🌉.** Los días libres seguidos se resaltan con el color de cada país, y el día hábil que queda entre un feriado y el fin de semana se marca como puente, con cuántos días descansarías si lo tomas.
- **Suscripción `.ics`** por país o de todos juntos. Se actualiza sola cuando se publican datos nuevos.
- **Bien hecho con la hora.** Los feriados son de día completo y no se corren de fecha por tu zona horaria. Los de medio día (Guatemala) llevan su hora y su zona.
- **Enlaces que recuerdan la vista.** `#/mes/2027-03/MX,CO,PA` abre marzo con esos tres países.
- **Cero dependencias, cero compilación.** HTML, CSS y JavaScript. Se abre directo desde el archivo.
- **Privado por diseño.** Sin cuentas, sin cookies, sin analítica. Tus capas se guardan solo en tu navegador.
- **Años que se renuevan solos.** Las correcciones de cada país son reglas que valen para cualquier año, y cada 1 de octubre un flujo de GitHub Actions prepara el año nuevo para revisión.
- **Probado.** 56 pruebas con `node --test` vigilan los datos, los `.ics` y el CHANGELOG.

<a id="suscribirse"></a>

## 📅 Suscribirse

La suscripción trae **solo feriados oficiales** y tu calendario la vuelve a leer periódicamente.

| Calendario | Cómo |
|---|---|
| **Google Calendar** | En la página, menú ⋮ de una capa → *Agregar a Google Calendar*. O en Google Calendar: *Otros calendarios → + → Desde URL*. |
| **Apple Calendar (Mac)** | *Archivo → Nueva suscripción a calendario…* y pega la URL. No uses doble clic sobre el archivo: eso **importa** los eventos en un calendario tuyo en vez de suscribirte. |
| **iPhone / iPad** | *Ajustes → Calendario → Cuentas → Añadir cuenta → Otra → Añadir calendario suscrito*. |
| **Outlook** | *Agregar calendario → Suscribirse desde la web*. |

Las URL:

| Calendario | URL |
|---|---|
| 🌎 Los 9 países base juntos | `https://aquilu.github.io/calendar/ics/todos.ics` |
| 🇲🇽 México | `https://aquilu.github.io/calendar/ics/MX.ics` |
| 🇨🇴 Colombia | `https://aquilu.github.io/calendar/ics/CO.ics` |
| 🇨🇷 Costa Rica | `https://aquilu.github.io/calendar/ics/CR.ics` |
| 🇬🇹 Guatemala | `https://aquilu.github.io/calendar/ics/GT.ics` |
| 🇭🇳 Honduras | `https://aquilu.github.io/calendar/ics/HN.ics` |
| 🇸🇻 El Salvador | `https://aquilu.github.io/calendar/ics/SV.ics` |
| 🇺🇸 Estados Unidos | `https://aquilu.github.io/calendar/ics/US.ics` |
| 🇳🇮 Nicaragua | `https://aquilu.github.io/calendar/ics/NI.ics` |
| 🇵🇦 Panamá | `https://aquilu.github.io/calendar/ics/PA.ics` |
| Cualquier otro país | `https://aquilu.github.io/calendar/ics/<CÓDIGO>.ics` (código ISO de 2 letras, por ejemplo `AR`, `BR`, `CL`) |

> [!TIP]
> El calendario de todos los países se ve de un solo color. Si quieres **un color por país**, suscríbete a cada país por separado.

<a id="como-funciona"></a>

## ⚙️ Cómo funciona (corto)

```
          Nager.Date API                     data/overrides.json
   (feriados de 55 países, por año)     (correcciones con fuente oficial)
                 │                                   │
                 └──────────────┬────────────────────┘
                                ▼
                 ┌───────────────────────────────┐
                 │  scripts/fetch-holidays.mjs   │
                 │  • une duplicados             │
                 │  • aplica reglas por país     │
                 │    (scripts/rules.cjs)        │
                 │  • aplica correcciones        │
                 │  • clasifica: patria /        │
                 │    religiosa / cívica         │
                 └───────────────┬───────────────┘
                                 │  (solo escribe lo que cambió)
                ┌────────────────┴─────────────────┐
                ▼                                  ▼
       data/holidays.js                    ics/<PAÍS>.ics
       (la app lo carga)                   ics/todos.ics
                │                                  │
                └───────────────┬──────────────────┘
                                ▼
                       GitHub Pages (estático)
                                │
                ┌───────────────┴──────────────────┐
                ▼                                  ▼
     🖥️  Navegador: index.html          📅 Google / Apple / Outlook
     (capas, vistas, filtros)            (suscripción .ics)
```

## 🧱 Arquitectura

```
calendar/
├── index.html                 # estructura de la página
├── styles.css                 # estilo tipo Google Calendar (escritorio y celular)
├── src/
│   ├── app.js                 # la app: estado, capas, vistas Mes/Año/Agenda, popovers
│   ├── countries.js           # nombres en español, banderas, capas base, zonas horarias
│   ├── categories.js          # reglas: fecha patria / religiosa / cívica
│   └── ics.js                 # generador iCalendar (RFC 5545): plegado, escape, TZID
├── data/
│   ├── overrides.json         # correcciones manuales con nota y fuente
│   ├── holidays.json          # datos generados (legible)
│   └── holidays.js            # los mismos datos como window.HOLIDAY_DATA
├── ics/                       # 55 calendarios por país + todos.ics
├── scripts/
│   ├── fetch-holidays.mjs     # descarga, corrige, clasifica y genera
│   ├── rules.cjs              # reglas por país que valen para cualquier año
│   └── resumen-calculados.mjs # resumen de los años sin verificar (para el PR anual)
├── .github/workflows/         # actualización anual con pull request
├── test/                      # node --test: datos, .ics y CHANGELOG
├── docs/                      # logo y capturas del README
└── CHANGELOG.md
```

- **Sin módulos ni compilación.** Los archivos de `src/` son scripts clásicos que también se cargan desde Node con `require`. Por eso la página abre directo con `file://` y el mismo código genera los `.ics` publicados y los que descargas desde la página.
- **Los datos van dentro de la página.** `data/holidays.js` pesa unos 300 KB y no se pide a ninguna API mientras navegas.
- **Estado local.** Capas, colores, filtros y vista se guardan en `localStorage`. La dirección (`#/vista/año-mes/países`) permite compartir lo que ves.

## 🖥️ Uso

| Acción | Cómo |
|---|---|
| Cambiar de vista | Botones **Mes · Año · Agenda** (en el celular, la lista de arriba a la derecha) |
| Moverte | Flechas, **Hoy** o el mini calendario |
| Mostrar u ocultar un país | Casilla de su capa |
| Color, ver solo esa capa, descargar, suscribirse, quitar | Menú ⋮ de la capa |
| Agregar un país | **+ Agregar país** (55 disponibles) |
| Filtrar por tipo | **Tipo de feriado**: Patrias 🏛 · Religiosas ✝ · Cívicas |
| Ver regionales, bancarios y conmemorativos | **Incluir regionales y no oficiales** (se ven sin relleno) |
| Compartir lo que ves | Botón 🔗 (copia la dirección con la vista y los países) |

**Atajos de teclado**

| Tecla | Acción |
|---|---|
| `T` | Hoy |
| `M` / `Y` / `A` | Mes / Año / Agenda |
| `J` o `N` | Siguiente |
| `K` o `P` | Anterior |
| `Esc` | Cerrar el detalle o el menú |

<p align="center">
  <img src="docs/captura-ano.png" alt="Vista Año 2027" width="900">
</p>

## 🔧 Comandos

No hay CLI propia: todo son scripts de npm y Node.

```sh
npm run fetch                               # ventana móvil: año actual (desde 2027) + 3
node scripts/fetch-holidays.mjs 2027 2031   # un rango a elección
npm test                                    # 56 pruebas: datos, reglas, .ics, puentes y CHANGELOG
python3 -m http.server 8765                 # servirlo en http://localhost:8765 (opcional)
```

`npm run fetch` solo reescribe los archivos cuyos feriados cambiaron. Si nada cambió, `git status` queda limpio.

## 🛠️ Desarrollo / desde el código

**Requisitos:** Node 22 o más reciente (solo para regenerar datos y correr pruebas) y un navegador moderno. Nada más.

```sh
git clone https://github.com/aquilu/calendar.git
cd calendar
npm test          # no hace falta npm install: no hay dependencias
open index.html
```

**Cómo hacer un cambio**

1. **Corrección de datos:** va en `data/overrides.json`, con una `_nota` que cite la fuente oficial.
2. **Primero la prueba:** escríbela en `test/` y mírala fallar por la razón esperada.
3. **Regenera y prueba:** `npm run fetch` y `npm test`.
4. **Anota:** agrega el cambio en `CHANGELOG.md` y sube la versión en `package.json`. Una prueba verifica que coincidan.
5. **Publica:** commit y push a `main`. GitHub Pages publica en uno o dos minutos.

<a id="anios"></a>

## 📆 Años nuevos

El calendario se renueva solo, con una persona revisando antes de publicar.

- **Ventana móvil.** `npm run fetch` sin argumentos genera del año actual (desde 2027) a tres años después. Hoy: 2027–2030.
- **Reglas, no fechas sueltas.** Lo que la fuente calcula distinto a la ley está en `scripts/rules.cjs` y se aplica a cualquier año:

  | País | Regla |
  |---|---|
  | 🇲🇽 México | Los feriados de fecha fija no se trasladan (LFT art. 74) |
  | 🇬🇹 Guatemala | Día del Ejército en lunes (Decreto 19-2018); sin Domingo de Resurrección |
  | 🇭🇳 Honduras | Feriado Morazánico: primer miércoles de octubre y los dos días siguientes (Decreto 78-2015) |
  | 🇵🇦 Panamá | 28 de noviembre según el art. 46; 9 de enero sin traslado |
  | 🇨🇷 Costa Rica | 31 de agosto, Día de la Persona Negra (Ley 9526) |

  Las pruebas revisan cada regla en **todos** los años generados. Se probaron del 2027 al 2036.
- **Verificado o calculado.** Los años de `_verificado` en `data/overrides.json` ya se cotejaron con fuentes oficiales. Los demás se muestran con un aviso en la página y en el detalle de cada feriado, y en el `.ics` llevan la nota *"Fecha calculada"*.
- **Cada 1 de octubre**, el flujo [Actualizar feriados](.github/workflows/actualizar-feriados.yml) genera la ventana nueva, corre las pruebas y **abre un pull request** con un resumen, por país, de los feriados calculados para cotejarlos. No publica solo: algunas fechas dependen de decretos que salen cada año. También se puede lanzar a mano desde *Actions → Actualizar feriados → Run workflow*.

**Al revisar ese pull request:** coteja el año nuevo con las fuentes oficiales y, si coincide, agrégalo a `_verificado`. Luego anota el cambio en el CHANGELOG, sube la versión y une el PR. GitHub Pages publica en uno o dos minutos.

<a id="instalar"></a>

## 🏢 Instalar en tu empresa

¿Lo quieres en la intranet, con tus países y tus días? Es una carpeta de archivos estáticos: se copia a cualquier servidor web y funciona. No necesita base de datos, backend ni compilación.

**1. Descarga**

```sh
git clone https://github.com/aquilu/calendar.git feriados
# o descarga el ZIP desde GitHub: Code → Download ZIP
```

**2. Publica la carpeta en un servidor web**

| Dónde | Cómo |
|---|---|
| Nginx / Apache | Copia la carpeta a la raíz web o a una subcarpeta, por ejemplo `/feriados/`. |
| IIS (Windows) | Crea un sitio o una aplicación que apunte a la carpeta y agrega el tipo MIME `.ics` → `text/calendar`. |
| Amazon S3, Azure Static Web Apps o Google Cloud Storage | Sube la carpeta como sitio estático. |
| GitHub o GitLab de la empresa | Haz un fork y activa Pages, como en este repositorio. |
| Sin servidor | Abre `index.html` directamente. Todo funciona menos los enlaces de suscripción. |

Funciona en cualquier dirección y subcarpeta: los enlaces de suscripción se arman solos con la dirección donde quede publicado, por ejemplo `https://intranet.tuempresa.com/feriados/ics/CO.ics`.

> [!IMPORTANT]
> Para que Google Calendar, Apple u Outlook puedan **suscribirse**, la dirección tiene que ser alcanzable por esos servicios: Google lee las suscripciones desde sus servidores. En una intranet cerrada, la consulta y la descarga de `.ics` funcionan igual, pero la suscripción solo funcionará en Outlook o Apple dentro de la red.

**3. Personaliza**

| Qué | Dónde |
|---|---|
| Países que salen por defecto | `DEFAULT_LAYERS` en `src/countries.js` (y su zona horaria en `TZ`) |
| Días propios de la empresa (cierres, día de la compañía) | `add` en `data/overrides.json`, con `"category": "civica"` en el mapa `category` si quieres que se filtren como cívicos |
| Feriados que la empresa no da, o que traslada | `remove` y `add` en `data/overrides.json` |
| Nombre y colores | `index.html` (título) y `PALETTE` en `src/app.js` |
| Años | `node scripts/fetch-holidays.mjs 2027 2030` |

Después de cada cambio: `npm run fetch`, `npm test` y vuelve a copiar la carpeta al servidor.

**4. Actualiza una vez al año**

Corre `npm run fetch` con el rango nuevo de años y revisa la sección de verificación: las fechas que se trasladan por decreto (como Honduras, Panamá o Guatemala) conviene cotejarlas con la fuente oficial de cada año.

## 🗂️ Configuración: `data/overrides.json`

Cada país puede tener estas claves:

| Clave | Para qué | Ejemplo |
|---|---|---|
| `rename` | Traducir o corregir el nombre | `"Christmas Day": "Navidad"` |
| `remove` | Quitar todo lo de una fecha | `["2027-04-30"]` |
| `add` | Agregar un feriado | ver abajo |
| `retype` | Cambiar si es oficial, opcional o conmemorativo | `"Lunes de Carnaval": ["Optional"]` |
| `category` | Forzar el tipo | `"Día de las Madres": "civica"` |
| `from` | Feriado que empieza a cierta hora | `"Nochebuena (desde mediodía)": "12:00"` |
| `_nota` | La fuente y el porqué | texto libre |
| `_verificado` (global) | Años ya cotejados con fuentes oficiales | `[2027, 2028, 2029, 2030]` |

`remove` y `add` van fecha por fecha: úsalos para correcciones puntuales de un año. Lo que se repite cada año (un traslado por ley, un feriado nuevo) va como regla en `scripts/rules.cjs`, así sirve para los años que vengan.

```json
"GT": {
  "_nota": "Nombres en español y medio día en Nochebuena y Fin de Año.",
  "rename": { "Christmas Eve": "Nochebuena (desde mediodía)" },
  "from": { "Nochebuena (desde mediodía)": "12:00" },
  "category": { "Nochebuena (desde mediodía)": "religiosa" }
}
```

<a id="verificacion"></a>

## 🔍 Verificación 2027–2029

| País | Fuente | Resultado |
|---|---|---|
| Colombia | calendario-colombia.com | Coincide (19 festivos) |
| México | calendarr.com | Corregido: 1 de mayo (no el 30 de abril); sin el 31 de diciembre; 1 de enero de 2028 agregado |
| Costa Rica | Carta oficial MTSS (feriados_calendario_2027.pdf) | Agregado el 31 de agosto (Día de la Persona Negra) |
| Guatemala | livinginguatemala.com, jibble.io | Día del Ejército trasladado al lunes (Decreto 19-2018); sin Domingo de Resurrección |
| Honduras | Decreto 78-2015, El Heraldo, jibble | Corregido: el 3, 12 y 21 de octubre se descansan en el Feriado Morazánico (primer miércoles, jueves y viernes de octubre: 6–8 oct 2027, 4–6 oct 2028, 3–5 oct 2029); las fechas originales quedan como conmemorativas |
| El Salvador | Código de Trabajo art. 190 (elsalvador.com, El Mundo) | Coincide: 11 asuetos nacionales (incluye Día de la Madre y del Padre); 3 y 5 de agosto solo en San Salvador |
| Nicaragua | jibble.io (Ley 1272 de 2026) | Coincide (14 feriados) |
| Panamá | Gaceta Oficial (vía BrowserOS) | Lunes de Carnaval y 4 de noviembre: solo oficinas públicas, por decreto anual (no oficiales); 9 de enero renombrado Día de la Soberanía Nacional |
| EE. UU. | opm.gov | Coincide (11 federales, con días observados) |

**2030** (verificado en dic. 2026): coinciden EE. UU. con opm.gov; Colombia con calendario-colombia.com, incluido el lunes 1 de julio con dos festivos (Sagrado Corazón y San Pedro y San Pablo se trasladan ambos por la Ley Emiliani); El Salvador, Nicaragua, Guatemala y Costa Rica con timeanddate.com. Las diferencias son las mismas de años anteriores y están justificadas: México agrega el 1 de octubre, Transmisión del Poder Ejecutivo Federal (LFT art. 74 fr. VII), que calendarr.com omite; Honduras aplica el Feriado Morazánico del 2 al 4 de octubre, como en 2024, cuando el 3 de octubre también fue jueves; Panamá aplica el art. 46 (28 de noviembre → lunes 2 de diciembre) y el paso del domingo al lunes, que timeanddate.com no aplica; Costa Rica mantiene el 31 de agosto.

Los años siguientes se generan con las reglas de [Años nuevos](#anios) y se marcan como calculados hasta verificarlos. Para 2028 y 2029 también coinciden, año por año, los 7 países: Colombia con calendario-colombia.com; México con calendarr.com; EE. UU. con la tabla de opm.gov; Costa Rica, Guatemala, Nicaragua y Panamá con timeanddate.com. En Costa Rica se mantiene el 31 de agosto, que timeanddate.com no tiene ni en 2027 pese a la carta oficial del MTSS. En Panamá, timeanddate.com da el 4 de noviembre como feriado nacional, pero la Gaceta Oficial muestra que es un decreto anual solo para oficinas públicas (Decreto Ejecutivo 27 de 2026). Según LEGISPAN y la Gaceta, el artículo 46 del Código de Trabajo (Ley 70 de 2007, reformada por la Ley 118 de 2013) traslada siempre el 28 de noviembre (si cae martes o miércoles, al lunes anterior; si cae jueves o viernes, al lunes siguiente: 27 nov 2028 y 26 nov 2029), y deja el 9 de enero en su fecha. Los feriados que caen en domingo (por ejemplo, el 28 nov 2027) se pasan al lunes por decreto, como en 2016 y 2017.

Cada corrección y su fuente están en `data/overrides.json`.

## 🔐 Modelo de seguridad

- **Sitio 100 % estático.** No hay servidor propio, base de datos ni API: GitHub Pages solo entrega archivos.
- **Nada sale de tu navegador.** Sin cuentas, sin cookies, sin analítica, sin rastreadores. Las capas, los colores y los filtros se guardan en el `localStorage` de tu navegador y no se envían a ningún lado.
- **Solo datos públicos en el repositorio.** Feriados y fuentes oficiales. Los commits se firman con el correo anónimo de GitHub.
- **El único servicio externo es el que tú eliges.** El botón *Agregar a Google Calendar* te lleva a Google con la URL pública del `.ics` y nada más.
- **Texto como texto.** Los nombres de feriados se insertan con `textContent`, nunca como HTML. El `innerHTML` solo se usa para los íconos SVG fijos del propio código.
- **`.ics` de solo lectura.** Las suscripciones no pueden escribir en tu calendario. Solo agregan eventos transparentes que no te marcan como ocupado.
- **Cero dependencias.** No hay `node_modules` ni paquetes de terceros que puedan comprometerse. La descarga de datos usa solo el `fetch` de Node, contra una API pública, y la corre quien mantiene el proyecto, no tu navegador.

## 🧪 Tecnologías

| Pieza | Qué se usa |
|---|---|
| Página | HTML, CSS y JavaScript sin framework (scripts clásicos, compatibles con `file://`) |
| Datos | [Nager.Date](https://date.nager.at) + correcciones propias |
| Calendarios | iCalendar [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545) (`VALUE=DATE`, `TZID`, `VTIMEZONE`, `CATEGORIES`) |
| Generación y pruebas | Node 22, `node:test` |
| Publicación | GitHub Pages desde `main` (con `.nojekyll`) |

## 🗺️ Hoja de ruta

- [x] Resaltar fines de semana largos y puentes
- [ ] "Próximo feriado" por país
- [ ] Modo oscuro
- [ ] Buscador de feriados
- [ ] Vista para imprimir o PDF
- [ ] Suscripción por tipo (por ejemplo, solo fechas patrias)
- [ ] Feriados regionales de México y Brasil
- [x] Actualización anual automática con GitHub Actions
- [ ] Clasificar los feriados que aún quedan "sin clasificar" fuera de la lista base

¿Falta un feriado o hay uno mal? Abre un issue con la fuente oficial y lo corregimos.

## 📚 Docs

- [`CHANGELOG.md`](CHANGELOG.md): qué cambió en cada versión.
- [`data/overrides.json`](data/overrides.json): cada corrección con su nota y su fuente.
- [Nager.Date API](https://date.nager.at/Api): la fuente base de datos.
- [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545): el formato iCalendar.
- [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [SemVer](https://semver.org/lang/es/): las convenciones de versiones.

## 🙏 Agradecimientos especiales

A [Nager.Date](https://date.nager.at) por mantener abierta y gratuita la base de feriados de todo el mundo. Sin ellos este proyecto empezaría desde cero.

A las instituciones que publican sus normas para que cualquiera las consulte: la **Gaceta Oficial** y **LEGISPAN** de la Asamblea Nacional de Panamá, el **Ministerio de Trabajo y Seguridad Social** de Costa Rica, la **Office of Personnel Management** de EE. UU. y los congresos y ministerios de Guatemala, Honduras, El Salvador, México, Colombia y Nicaragua.

A los sitios que ayudaron a cotejar año por año: calendario-colombia.com, calendarr.com, timeanddate.com, jibble.io, livinginguatemala.com, El Heraldo, La Prensa, elsalvador.com y El Mundo.

Y a ti, que encontraste ese feriado que faltaba. 🎉

## 📄 Licencia

[MIT](LICENSE) © 2026 aquilu. Puedes usarlo, modificarlo e instalarlo en tu empresa, también con fines comerciales, siempre que conserves el aviso de licencia. Los datos base vienen de [Nager.Date](https://github.com/nager/Nager.Date), también con licencia MIT. Los feriados se ofrecen como referencia: para decisiones legales o de nómina, confirma con la fuente oficial de cada país.

<p align="center"><strong>Feriados de América</strong> · hecho para planear mejor el trabajo entre países 🌎</p>
