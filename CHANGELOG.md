# Cambios

Todos los cambios importantes de este proyecto se anotan aquí.
Formato: [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); versiones: [SemVer](https://semver.org/lang/es/).
Cada cambio publicado sube la versión en `package.json` y agrega su sección arriba (una prueba lo exige).

## [Sin publicar]

## [1.6.0] - 2026-12-11
### Agregado
- **Fines de semana largos y puentes.** Nueva sección "Descansos" en el panel, activa por defecto:
  - Fin de semana largo: tres o más días libres seguidos (sábado, domingo y feriados oficiales de día completo). En Mes se pinta el fondo y una franja con el color de cada país; en Año, el fondo del día; en Agenda, "🏖 N días" junto al feriado.
  - Puente: un solo día hábil entre un feriado y el fin de semana (o entre dos feriados). Se marca con "🌉 Puente" y explica cuántos días descansarías si lo tomas.
  - El detalle de cada feriado dice de qué fin de semana largo o puente forma parte.
  - Se calcula con todos los feriados oficiales del país aunque se oculte un tipo; los de medio día (Guatemala, 24 y 31 de diciembre) no cuentan como día libre.
- `src/longweekends.js` con 9 pruebas (México 2027, Colombia 2027 y 2030, EE. UU. 2027 y casos de borde).

## [1.5.0] - 2026-12-10
### Cambiado
- 2030 pasa de calculado a **verificado** contra fuentes externas para los 9 países base (OPM, calendario-colombia.com, calendarr.com, timeanddate.com); sin cambios de fechas. Confirmado el doble festivo de Colombia el lunes 1 de julio de 2030. Diferencias justificadas en el README.
### Agregado
- Prueba con las listas exactas de 2030 y prueba de que solo los años sin verificar llevan la marca "calculado".

## [1.4.1] - 2026-12-10
### Cambiado
- El pull request anual muestra solo el resultado de las pruebas y un resumen por país de los feriados oficiales calculados (`scripts/resumen-calculados.mjs`), para cotejarlos a ojo.

## [1.4.0] - 2026-12-10
### Agregado
- 2030, como año **calculado**: aviso en la página, en el detalle de cada feriado y nota "Fecha calculada" en el `.ics`. Los años cotejados con fuentes oficiales se listan en `_verificado` (`data/overrides.json`).
- Ventana móvil de años: `npm run fetch` sin argumentos genera del año actual (desde 2027) a tres años después.
- Flujo de GitHub Actions "Actualizar feriados": cada 1 de octubre (o a mano) genera la ventana nueva, corre las pruebas y abre un pull request para revisión.
- México: Transmisión del Poder Ejecutivo Federal (1 de octubre, cada seis años; 2030).
### Cambiado
- Las correcciones que se repetían año a año (México, Guatemala, Honduras, Panamá, Costa Rica) ahora son reglas en `scripts/rules.cjs`, válidas para cualquier año, y las pruebas las revisan en todos los años generados (probado de 2027 a 2036).
- Panamá 2027: el 28 de noviembre cae domingo y se registra como los demás traslados: descanso el lunes 29, con el 28 como conmemoración.

## [1.3.3] - 2026-12-10
### Agregado
- Licencia MIT (`LICENSE`, `package.json` y sección en el README).

## [1.3.2] - 2026-12-10
### Agregado
- README: guía "Instalar en tu empresa" (servidores, intranet y suscripción, personalización, actualización anual).

## [1.3.1] - 2026-12-10
### Cambiado
- README rediseñado: logo, capturas reales, guía de suscripción por calendario, diagrama de cómo funciona, arquitectura, comandos, configuración de `overrides.json`, modelo de seguridad, hoja de ruta y agradecimientos.

## [1.3.0] - 2026-12-10
### Agregado
- Tipo de cada feriado: **fecha patria**, **religiosa** o **cívica** (`src/categories.js`, con ajustes por país en `data/overrides.json` → `category`). Los de otros países que no encajan quedan como "sin clasificar".
- Filtro "Tipo de feriado" en el panel izquierdo; ícono 🏛 (patria) y ✝ (religiosa) en cada feriado; tipo y zona horaria en el detalle del evento y en la vista Agenda.
- `CATEGORIES` en los `.ics` (Apple Calendar y Outlook lo muestran).
- Guatemala: Nochebuena y Fin de Año salen en el `.ics` desde las 12:00, hora de Guatemala (`TZID=America/Guatemala` con su `VTIMEZONE`).
- Este CHANGELOG.
### Cambiado
- `npm run fetch` ya no reescribe los `.ics` ni `data/` si los feriados no cambiaron (antes cambiaba la marca DTSTAMP de los 55 archivos en cada corrida).

## [1.2.0] - 2026-12-10
### Agregado
- Honduras y El Salvador como capas base (9 países). Quien ya tenía capas guardadas los recibe una vez, sin perder sus colores.
### Corregido
- Honduras: el 3, 12 y 21 de octubre se descansan en el Feriado Morazánico, primer miércoles, jueves y viernes de octubre (Decreto 78-2015); las fechas originales quedan como conmemorativas. "Holy Thursday" → "Jueves Santo".

## [1.1.0] - 2026-12-10
### Agregado
- `ics/todos.ics`: un solo calendario con los países base, cada evento con bandera y país en el título.
- Botón "Suscribirse a todos" (Google Calendar, Apple/Outlook, copiar enlace, descargar las capas visibles).

## [1.0.0] - 2026-12-10
### Agregado
- Primera versión publicada en GitHub Pages: vistas Mes, Año y Agenda al estilo Google Calendar, capas por país (55 países de América), mini calendario, enlaces que guardan la vista.
- `.ics` por país para descargar o suscribirse (solo feriados oficiales).
- Datos 2027–2029 de Nager.Date con correcciones verificadas: México (LFT art. 74), Costa Rica (MTSS), Guatemala (Decreto 19-2018), Panamá (Gaceta Oficial, Ley 118 de 2013), Colombia, EE. UU. (OPM) y Nicaragua.

