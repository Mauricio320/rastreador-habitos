# Design System — Rastreador de Hábitos

Referencia del sistema visual. El catálogo vivo está en `/design-system`; este
documento explica las reglas que lo sostienen.

El sistema es una traducción a web de las **Human Interface Guidelines de
Apple**. No es una elección estética suelta: fija de dónde sale cada decisión
cuando hay duda. Si algo no está resuelto aquí, la respuesta está en la HIG.

**Las dos reglas que gobiernan todo lo demás:**

1. Un componente nunca escribe un color, un tamaño de fuente ni un radio
   literal. Consume tokens y utilidades. Si falta un token, se añade primero a
   `src/styles.css`.
2. La tipografía se usa por nombre semántico (`t-headline`), nunca por tamaño
   suelto (`text-[17px] font-semibold` o `text-sm`).

---

## 1. Los tres principios

Cuando dos alternativas parezcan igual de válidas, decide con esto:

- **Claridad.** La jerarquía se construye con tipografía y espacio, no con
  adornos. El texto es legible en cualquier tamaño; el cuerpo no baja de 17 px.
- **Deferencia.** La interfaz cede el protagonismo al contenido: superficies
  planas, sin marcos decorativos, separadores de un pelo. Un borde solo existe
  para separar, nunca para decorar.
- **Profundidad.** La elevación se expresa con capas de color y materiales
  translúcidos con desenfoque. **Nunca con sombras duras.**

---

## 2. Tokens

Definidos en `src/styles.css`, en dos bloques: `:root` con los valores crudos y
`@theme inline` que los expone como utilidades de Tailwind.

### Superficies

| Token              | Utilidad             | Valor     | Uso                                        |
| ------------------ | -------------------- | --------- | ------------------------------------------ |
| `--ds-bg`          | `bg-bg`              | `#1C1C1E` | Fondo de página                            |
| `--ds-surface`     | `bg-surface`         | `#2C2C2E` | Tarjetas, paneles, barra lateral           |
| `--ds-surface-2`   | `bg-surface-2`       | `#3A3A3C` | Elementos elevados: popovers, menús, hover |
| `--ds-surface-3`   | `bg-surface-3`       | `#48484A` | Hover sobre elevado, tooltips              |
| `--ds-line`        | `border-line`        | `#38383A` | Separadores                                |
| `--ds-line-strong` | `border-line-strong` | `#545456` | Contorno de control                        |

**Nunca negro puro.** El negro absoluto elimina la percepción de capas y deja la
interfaz sin profundidad. Es la razón de que el fondo sea `#1C1C1E` y no `#000`.

### Rellenos translúcidos

| Token         | Utilidad    | Valor                    |
| ------------- | ----------- | ------------------------ |
| `--ds-fill`   | `bg-fill`   | `rgb(120 120 128 / .36)` |
| `--ds-fill-2` | `bg-fill-2` | `rgb(120 120 128 / .28)` |
| `--ds-fill-3` | `bg-fill-3` | `rgb(118 118 128 / .20)` |
| `--ds-fill-4` | `bg-fill-4` | `rgb(116 116 128 / .12)` |

Los controles pequeños —campos, insignias, pistas de barra, estados hover— usan
estos en lugar de un color opaco: al ser translúcidos se adaptan solos a la capa
que tengan debajo. Un `bg-surface-2` dentro de una tarjeta ya elevada se ve
plano; un `bg-fill-3` no.

### Texto

| Token            | Utilidad         | Contraste sobre `bg` | Uso                                               |
| ---------------- | ---------------- | -------------------- | ------------------------------------------------- |
| `--ds-fg`        | `text-fg`        | 15,3:1               | Texto principal                                   |
| `--ds-fg-muted`  | `text-fg-muted`  | 5,9:1                | Texto secundario, etiquetas, unidades             |
| `--ds-fg-subtle` | `text-fg-subtle` | 2,8:1                | **Nunca texto.** Solo iconos y bordes decorativos |

`fg-subtle` no alcanza el 4,5:1 que exige WCAG AA. Está en el sistema porque
hace falta un gris intermedio para elementos no textuales; usarlo en una
etiqueta es un error, no una decisión de estilo.

### Acentos

Colores de sistema de iOS en su variante oscura. El **tinte del producto es
teal**: es el color de la acción principal, el progreso y la selección.

| Token        | Utilidad                  | Valor     | Contraste | Uso                                 |
| ------------ | ------------------------- | --------- | --------- | ----------------------------------- |
| `--ds-teal`  | `text-teal` / `bg-teal`   | `#64D2FF` | 9,9:1     | Tinte, progreso, cumplido           |
| `--ds-coral` | `text-coral` / `bg-coral` | `#FF9F0A` | 8,3:1     | Barras de progreso general y diario |
| `--ds-pink`  | `text-pink` / `bg-pink`   | `#FF375F` | 4,8:1     | Acento de semana                    |
| `--ds-amber` | `text-amber` / `bg-amber` | `#FFD60A` | 12,1:1    | Rachas, acento de semana            |

Cada acento tiene su variante `-dim` al 16 % para rellenos y fondos de barra.

### Semánticos

| Token            | Utilidad         | Uso                                                    |
| ---------------- | ---------------- | ------------------------------------------------------ |
| `--ds-success`   | `text-success`   | `#30D158` — confirmación, deltas positivos             |
| `--ds-warning`   | `text-warning`   | Igual que amber                                        |
| `--ds-danger`    | `text-danger`    | Errores, hábito fallado, acciones destructivas (5,0:1) |
| `--ds-on-accent` | `text-on-accent` | Texto sobre relleno de acento (9,8:1 sobre teal)       |

Todos los acentos son claros: cualquier texto sobre un relleno de acento va en
`on-accent`, nunca en blanco.

### La rueda de acentos por semana

`src/lib/accents.ts` centraliza el ciclo `teal → coral → pink → amber`, que se
repite a partir de la quinta semana. No es decoración: es lo que permite
ubicarse en una matriz de 31 columnas. Tailwind no genera clases desde strings
dinámicos, así que los mapas (`accentText`, `accentBg`, `accentBorderDim`…)
están escritos completos y se indexan por acento.

### Materiales

| Utilidad        | Uso                                          |
| --------------- | -------------------------------------------- |
| `material`      | Barras fijas sobre contenido que se desplaza |
| `material-thin` | Barra lateral, superficies menos densas      |

Fondo translúcido + `backdrop-filter: saturate(180%) blur(20px)`. Sin desenfoque
el material no existe: van siempre juntos. Los usan la topbar, la sidebar y la
barra de pestañas — así el contenido se ve pasar por debajo y queda claro que la
barra flota por encima en vez de formar parte de la página.

### Radios

`sm` 6 px · `md` 10 px · `lg` 14 px · `xl` 20 px · `2xl` 28 px · `full`.

Curvatura generosa, al estilo de las esquinas de iOS. Las tarjetas van a `lg`,
los controles a `md`, los diálogos a `xl`.

### Movimiento

150–250 ms, nada por encima de 300. Usa `ease-[var(--ease-spring)]`: una curva
de muelle que acelera y frena, porque en iOS el movimiento nunca es lineal. Los
controles responden al pulsar con `active:scale-[0.97]`.

`src/styles.css` anula todas las transiciones bajo `prefers-reduced-motion:
reduce`; no hace falta repetirlo por componente.

### Foco

Anillo de `3px` teal con `2px` de separación, aplicado globalmente en
`:focus-visible`. Nunca uses `outline: none` sin poner algo visible en su lugar.

---

## 3. Tipografía

**Inter Variable** sustituye a San Francisco cuando el sistema no la tiene (la
pila empieza por `-apple-system`). **JetBrains Mono Variable** para cifras.

La escala son los once estilos de Dynamic Type, expuestos como utilidades:

| Utilidad        | px / line-height | Uso                                |
| --------------- | ---------------- | ---------------------------------- |
| `t-large-title` | 34 / 41          | Título de pantalla                 |
| `t-title-1`     | 28 / 34          | Cifra destacada, título de sección |
| `t-title-2`     | 22 / 28          | Encabezado de bloque               |
| `t-title-3`     | 20 / 25          | Título de tarjeta o diálogo        |
| `t-headline`    | 17 / 22 semibold | Énfasis dentro del cuerpo          |
| `t-body`        | 17 / 22          | Cuerpo de texto y campos           |
| `t-callout`     | 16 / 21          | Cuerpo secundario                  |
| `t-subheadline` | 15 / 20          | Etiquetas, filas de lista, botones |
| `t-footnote`    | 13 / 18          | Texto de apoyo, pies               |
| `t-caption-1`   | 12 / 16          | Insignias, notas                   |
| `t-caption-2`   | 11 / 13          | Etiquetas de pestaña, microtexto   |

Nunca `text-sm`, `text-xs` ni un tamaño arbitrario. Usar el nombre semántico es
lo que permitirá soportar el tamaño de texto del usuario cambiando un solo sitio.

El cuerpo a 17 px no es capricho: por debajo, Safari en iOS amplía la página
sola al enfocar un campo de formulario.

Aplica `num` a cualquier cifra: fija la fuente mono y el ancho tabular, que es
lo que impide que las columnas bailen al cambiar de valor.

---

## 4. Espaciado y área táctil

- **Retícula de 8 puntos.** Los espacios entre bloques son múltiplos de 8. Los
  valores de 4 y 12 se reservan a ajustes dentro de un mismo control.
- **Ningún control interactivo baja de 44×44.** Cuando el elemento visible es
  más pequeño —el icono de una barra, una casilla— se amplía su zona de toque
  con relleno (utilidad `tap`), no su tamaño aparente.
- Las filas de lista y de tabla miden 44 (`min-h-11`).
- `z-index`: 10 sticky · 20 barras fijas · 30 overlay · 50 toast.

---

## 5. Utilidades propias

| Clase            | Efecto                                                           |
| ---------------- | ---------------------------------------------------------------- |
| `num`            | Fuente mono + cifras tabulares                                   |
| `kicker`         | Encabezado de grupo: 13 px, mayúsculas, tracking amplio          |
| `panel`          | Tarjeta estándar: `surface` + radio `lg`, **sin borde**          |
| `panel-outlined` | Igual con contorno, solo para tarjeta sobre superficie elevada   |
| `material`       | Fondo translúcido + desenfoque                                   |
| `material-thin`  | Variante más ligera                                              |
| `hairline`       | Separador de medio píxel en pantallas de alta densidad           |
| `tap`            | Fuerza el área táctil mínima de 44×44                            |
| `list-row`       | Fila de lista agrupada: 44 de alto, sangría e interlineado fijos |

`panel` no lleva borde a propósito: la capa se lee por el salto de color contra
el fondo, que es como se agrupan las listas en iOS. Solo cuando una tarjeta va
sobre otra superficie elevada y el salto ya no basta se usa `panel-outlined`.

---

## 6. Primitivos

En `src/components/ui`, provienen de shadcn/ui y están re-tematizados a través
del mapeo shadcn → tokens del sistema que hay en `:root`. Por eso **no hay que
editarlos** al cambiar la paleta: cambia el token y todos se actualizan.

Disponibles: `button · card · input · label · checkbox · select · combobox ·
dialog · sheet · dropdown-menu · tabs · tooltip · badge · separator · skeleton ·
popover · scroll-area · switch · avatar · textarea · sonner · chart`.

Modificaciones propias sobre el original:

- `Button` acepta `loading`: muestra spinner, marca `aria-busy` y bloquea el
  botón. Úsalo en cualquier acción asíncrona.
- `Button` y `Checkbox` llevan `cursor-pointer`.
- `Checkbox` es **circular**, no cuadrado: es la forma de las listas de
  recordatorios de iOS.
- `Switch` mide 51×31 y su pista es **verde** al activarse, deliberadamente
  fuera del tinte del producto. En iOS el switch encendido es siempre verde y
  romper esa asociación cuesta más de lo que aporta la coherencia cromática.
- `Combobox` es propio, no de shadcn. Ver más abajo.
- `Toaster` tiene el tema fijo en oscuro (se eliminó la dependencia de
  `next-themes`, innecesaria mientras no exista modo claro).

Iconos: `lucide-react` exclusivamente, a `size-4` o `size-5`, `strokeWidth`
1.8 para que pesen como los SF Symbols. Nunca emojis.

### Select o Combobox

- **Menos de ~7 opciones → `Select`.** Un buscador con cuatro opciones es ruido.
- **Más, o lista agrupada → `Combobox`.** A partir de ahí, teclear dos letras
  cuesta menos que recorrer la lista.

`Combobox` no se puede construir sobre el Select de Radix —su listbox no admite
un campo de texto dentro—, así que está armado sobre Popover con los roles ARIA
del patrón combobox. Filtra sin acentos ni mayúsculas ("sabado" encuentra
"Cada sábado"), se recorre con flechas y `Home`/`End`, y anuncia la opción
activa con `aria-activedescendant`.

---

## 7. Navegación

El reparto no es negociable, viene de la HIG:

- Los cinco módulos son **destinos de primer nivel entre pares**, no una
  jerarquía. Por eso viven en una **barra de pestañas inferior** en móvil
  (`TabBar`, `lg:hidden`) y en una **barra lateral** en escritorio
  (`SidebarNav`, `hidden lg:flex`). Nunca las dos a la vez, nunca un cajón
  deslizante con botón de hamburguesa.
- Cinco es el máximo que admite una barra de pestañas. Un sexto módulo obliga a
  agrupar, no a añadir una pestaña más.
- Las pestañas de módulos aún no construidos se muestran atenuadas pero **nunca
  se ocultan**: la barra enseña siempre el mapa completo de la aplicación.
- Barra de navegación superior de 44 de alto sobre `material`.
- El título de pantalla va en `PageHeader` con `t-large-title`, en su propia
  banda y sin línea que lo encierre.

---

## 8. Componentes de datos

En `src/components/data`. Reciben lo que pintan por props: no hacen fetch ni
tocan estado global. Los tipos de presentación viven en `types.ts` y son
deliberadamente independientes del esquema de Prisma.

| Componente       | Qué es                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| `HabitCell`      | Casilla circular de un día. Estados `vacio · cumplido · fallado · futuro`, acento por semana     |
| `HabitGrid`      | Matriz hábitos × días. Columna de hábito fija, scroll horizontal interno, navegación con flechas |
| `ProgressRing`   | Anillo de progreso en SVG propio, al estilo de los anillos de actividad                          |
| `ProgressBarRow` | Fila de progreso general: barra + porcentaje + recuento                                          |
| `DailyBarChart`  | Barras verticales de cumplimiento diario                                                         |
| `MetricTable`    | Bloque métrica/cantidad                                                                          |
| `DataTable`      | Tabla genérica **paginada**. La comparten los módulos con historial                              |
| `RankingList`    | Ranking de hábitos más consistentes                                                              |
| `ChecklistCard`  | Objetivos con casilla y tachado                                                                  |
| `NotesPanel`     | Notas libres del periodo                                                                         |
| `PeriodSelector` | Desplegable de semana / todas                                                                    |
| `MonthTabs`      | Meses como control segmentado                                                                    |
| `StatCard`       | Tarjeta de métrica genérica, con delta opcional                                                  |
| `StreakBadge`    | Racha actual y máxima                                                                            |
| `EmptyState`     | Estado vacío común                                                                               |

`DataTable` recibe columnas declarativas; marca como `numeric` las de cifras y
se alinean a la derecha con ancho tabular. La paginación aparece en un pie
discreto y **desaparece sola cuando todo cabe en una página**: un control que no
lleva a ninguna parte es ruido.

### Accesibilidad, no negociable

- El color nunca es el único indicador: `cumplido` lleva check y `fallado` cruz.
- `HabitGrid` es una `<table>` real con `<caption>`, `scope` en las cabeceras y
  una etiqueta por celda del tipo _"Ir al gimnasio, miércoles 15 de julio,
  cumplido"_. Se recorre con las flechas del teclado.
- Las barras y anillos exponen su valor con `role="progressbar"` o `role="img"`
  y una etiqueta textual.
- Todo control interactivo llega a 44×44 y tiene foco visible.

---

## 9. Formato de cifras

`src/lib/format.ts` centraliza el formato en **es-CO**, igual que la plantilla
original: coma decimal (`87,10%`), meses en español, semana que empieza en
lunes.

Funciones principales: `formatPercent`, `formatRatio`, `formatNumber`,
`completionRate`, `formatMonthName`, `getWeeksOfMonth`, `daysInMonth`,
`isSameDay`.

Nunca formatees un número a mano dentro de un componente.

---

## 10. Cómo añadir un módulo nuevo

Los cinco módulos —Hábitos, Retos, Ahorros, Alimentación, Entrenamientos— deben
parecer el mismo producto. Al construir uno:

1. **Regístralo en `src/lib/navigation.ts`.** Ahí vive la lista que pintan la
   barra lateral y la de pestañas; no crees una navegación paralela.
2. **Usa `AppShell` + `PageHeader`.** No inventes un encabezado propio.
3. **Reutiliza antes de crear.** Un resumen numérico es `StatCard`. Un
   porcentaje circular es `ProgressRing`. Una lista con casillas es
   `ChecklistCard`. Un historial es `DataTable`. Una tabla de pares es
   `MetricTable`. Un módulo sin datos usa `EmptyState`.
4. **Tipografía por nombre semántico y cifras con `num`** y las funciones de
   `format.ts`.
5. **Colores solo desde tokens.** Si necesitas un color que no existe, añádelo a
   `styles.css` y documéntalo aquí antes de usarlo.
6. **Añádelo al catálogo** si aporta un componente nuevo: lo que no aparece en
   `/design-system` tiende a divergir.

---

## 11. Modo claro

No existe todavía, y por eso importa la disciplina de tokens: cuando se añada,
será un bloque `:root[data-theme="light"]` redefiniendo los mismos `--ds-*`, sin
tocar un solo componente. Los colores de sistema de iOS ya tienen su pareja
clara documentada, así que el trabajo es mapear, no elegir de nuevo. Cualquier
hex suelto que se cuele ahora es trabajo manual el día que se añada.
