# Feriados de América por capas

Calendario anual con una capa por país (feriados 2027–2029). Cada capa se puede mostrar u ocultar, cambiar de color y exportar a `.ics`.

## Usar

Abre `index.html` en el navegador (funciona también sin servidor) o la versión publicada en GitHub Pages.

- **Vistas:** Mes (por defecto), Año y Agenda, como en Google Calendar. Botón **Hoy**, flechas y mini calendario a la izquierda. Atajos: `T` hoy, `M` mes, `Y` año, `A` agenda, `J`/`K` avanzar/retroceder.
- **Capas:** la casilla muestra u oculta un país. El menú ⋮ de cada capa sirve para cambiar el color, mostrar solo esa capa, descargar el `.ics`, suscribirse o quitarla.
- **Agregar país:** el selector trae todos los países de América que tiene la fuente (55).
- **Feriados:** al hacer clic en uno se ve el detalle (país, nombre en inglés, si es oficial). Si en un día hay más de los que caben, aparece "N más". En la vista Año, un día compartido por varios países se pinta con sus colores en porciones.
- **Tipo de feriado:** cada feriado es fecha patria (🏛), religiosa (✝) o cívica. Las casillas "Tipo de feriado" del panel filtran todas las vistas; el detalle del evento muestra el tipo. En los `.ics` va como `CATEGORIES`.
- **Zona horaria:** los feriados son de día completo, así que cada calendario los muestra en su fecha sin importar dónde estés. La excepción son Nochebuena y Fin de Año en Guatemala, que empiezan a mediodía: en el `.ics` salen de 12:00 a 24:00 hora de Guatemala, y tu calendario las convierte a tu hora local.
- **Incluir regionales y no oficiales:** muestra también los feriados de algunos estados (EE. UU.), los bancarios y escolares (por ejemplo, el Jueves y el Viernes Santo en México) y los conmemorativos. Se ven sin relleno, solo con el punto o el borde de color.
- **Compartir una vista:** la dirección guarda vista, mes y capas (por ejemplo `#/mes/2027-03/MX,CO,PA`); el botón de enlace la copia.
- **Suscribirse a todos:** el botón del panel izquierdo da un solo calendario (`ics/todos.ics`) con los 9 países base; cada evento lleva la bandera y el país en el título. También descarga un `.ics` con las capas visibles.
- **Suscribirse por país (en la versión publicada):** el menú ⋮ da el enlace `…/ics/MX.ics` y un botón "Agregar a Google Calendar". La suscripción trae solo los feriados oficiales y se actualiza sola cuando se publican datos nuevos. En `ics/` están los de los 55 países.

## Publicar en GitHub Pages

El sitio es estático (sin compilación): basta con activar Pages en la rama `main`, carpeta raíz. El archivo `.nojekyll` evita que GitHub procese los archivos. Para actualizar los datos: `npm run fetch`, `npm test`, commit y push.

## Verificación 2027–2029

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

Para 2028 y 2029 también coinciden, año por año, los 7 países: Colombia con calendario-colombia.com; México con calendarr.com; EE. UU. con la tabla de opm.gov; Costa Rica, Guatemala, Nicaragua y Panamá con timeanddate.com. En Costa Rica se mantiene el 31 de agosto, que timeanddate.com no tiene ni en 2027 pese a la carta oficial del MTSS. En Panamá, timeanddate.com da el 4 de noviembre como feriado nacional, pero la Gaceta Oficial muestra que es un decreto anual solo para oficinas públicas (Decreto Ejecutivo 27 de 2026). Según LEGISPAN y la Gaceta, el artículo 46 del Código de Trabajo (Ley 70 de 2007, reformada por la Ley 118 de 2013) traslada siempre el 28 de noviembre (si cae martes o miércoles, al lunes anterior; si cae jueves o viernes, al lunes siguiente: 27 nov 2028 y 26 nov 2029), y deja el 9 de enero en su fecha. Los feriados que caen en domingo (por ejemplo, el 28 nov 2027) se pasan al lunes por decreto, como en 2016 y 2017.

Los detalles de cada corrección y su fuente están en `data/overrides.json`.

## Actualizar los datos

```sh
npm run fetch            # 2027–2029
node scripts/fetch-holidays.mjs 2027 2031   # otro rango
npm test
```

La fuente es [Nager.Date](https://date.nager.at), una API gratuita. Las correcciones manuales van en `data/overrides.json`: renombrar (`rename`), agregar (`add`) o quitar (`remove`) feriados por país. Ahí están traducidos los nombres que la API trae en inglés para Guatemala, Honduras, Cuba y Paraguay.

## Cómo hacer un cambio

1. Corrección de datos: va en `data/overrides.json` (`remove`, `rename`, `retype`, `add`, `category`, `from`) con una `_nota` que cite la fuente oficial.
2. Escribe primero la prueba en `test/` y mírala fallar por la razón esperada.
3. `npm run fetch` (solo reescribe lo que cambió) y `npm test`.
4. Anota el cambio en `CHANGELOG.md` y sube la versión en `package.json` (una prueba verifica que coincidan).
5. Commit y push a `main`: GitHub Pages publica en uno o dos minutos.

## Ideas futuras

- Resaltar fines de semana largos y puentes.
- "Próximo feriado" por país.
- Modo oscuro, buscador y vista para imprimir o PDF.
- Suscripción por tipo (por ejemplo, solo fechas patrias).
- Feriados regionales de México y Brasil.
- Actualización anual automática con GitHub Actions.
- Clasificar los feriados que aún quedan "sin clasificar" en países fuera de la lista base.
