// Presentación final del proyecto MEMAD (pptxgenjs, deck estructurado)
const path = require('path');
const pptxgen = require('pptxgenjs');
const SKILL = '/root/.claude/skills/synced/f129f684-aacc-409e-afc3-d6f08b8743ab_5bb742e0-1f71-478f-a865-9e556c9bc3a4/pptx';
const { applyTheme } = require(path.join(SKILL, 'scripts/apply_theme.js'));

const B = '/home/user/DataProcessor/brain_tumor';
const D = __dirname;
const OUT = process.argv[2] || path.join(D, 'Presentacion_Final_MEMAD.pptx');

const THEME = {
  name: 'MEMAD Optimizacion',
  headFontFace: 'Cambria',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '1F2933', lt1: 'FFFFFF', dk2: '12324A', lt2: 'EEF3F6',
    accent1: '0F7C8C', accent2: 'E4572E', accent3: 'F2A541', accent4: '5B8E7D',
    accent5: '8E7DBE', accent6: '9AA5B1', hlink: '0F7C8C', folHlink: '5B8E7D',
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';            // 13.333" x 7.5"
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = 'Gabriel Monteagudo';
pres.title = 'Algoritmos de optimización para CNN en la clasificación de tumores cerebrales en MRI';
pres.subject = 'Proyecto final MEMAD';
const C = pres.SchemeColor;
const W = 13.333, M = 0.6;

// ---------------------------------------------------------------- layouts
pres.defineSlideMaster({
  title: 'PORTADA',
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: M, y: 1.7, w: 8.6, h: 2.4, fontSize: 38, bold: true,
      color: C.background1, valign: 'bottom', align: 'left', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: M, y: 4.35, w: 8.6, h: 1.9, fontSize: 18,
      color: C.background2, valign: 'top', align: 'left', margin: 0 }, text: '' } },
  ],
});
pres.defineSlideMaster({
  title: 'CONTENIDO',
  background: { color: C.background1 },
  margin: [0.5, M, 0.7, M],
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.32, w: W - 2 * M, h: 0.9, fontSize: 34, bold: true,
      color: C.text2, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
    { text: { text: 'Proyecto final MEMAD · Gabriel Monteagudo', options: { x: M, y: 7.0, w: 7, h: 0.3, fontSize: 10,
      color: C.accent6, margin: 0 } } },
  ],
  slideNumber: { x: W - M - 0.8, y: 7.0, w: 0.8, h: 0.3, fontSize: 10, color: C.accent6, align: 'right' },
});
pres.defineSlideMaster({
  title: 'CIERRE',
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.45, w: W - 2 * M, h: 0.95, fontSize: 36, bold: true,
      color: C.background1, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
  ],
  slideNumber: { x: W - M - 0.8, y: 7.0, w: 0.8, h: 0.3, fontSize: 10, color: C.accent6, align: 'right' },
});

// ---------------------------------------------------------------- helpers
let n = 0;
const nombre = (s) => `${s}_${++n}`;
function card(slide, x, y, w, h, fill = C.background2) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill },
    line: { color: fill, width: 0 }, objectName: nombre('tarjeta') });
}
function stat(slide, x, y, w, h, valor, etiqueta, colorValor = C.accent1, fill = C.background2, sizeV = 34, colorEtiqueta = C.text1) {
  card(slide, x, y, w, h, fill);
  slide.addText(valor, { x: x + 0.25, y: y + 0.15, w: w - 0.5, h: h * 0.5, fontSize: sizeV, bold: true, color: colorValor,
    fontFace: THEME.headFontFace, valign: 'bottom', margin: 0, isTextBox: true, objectName: nombre('cifra') });
  slide.addText(etiqueta, { x: x + 0.25, y: y + 0.18 + h * 0.5, w: w - 0.5, h: h * 0.5 - 0.3, fontSize: 14,
    color: colorEtiqueta, valign: 'top', margin: 0, isTextBox: true, objectName: nombre('etiqueta') });
}
function bullets(slide, items, x, y, w, h, size = 16) {
  slide.addText(items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1 } })),
    { x, y, w, h, fontSize: size, color: C.text1, valign: 'top', paraSpaceAfter: 8, margin: 0, isTextBox: true,
      objectName: nombre('lista') });
}
function figura(slide, file, x, y, w, ratio, alt) {
  slide.addImage({ path: file, x, y, w, h: w / ratio, altText: alt, objectName: nombre('figura') });
}
function texto(slide, t, x, y, w, h, opts = {}) {
  slide.addText(t, { x, y, w, h, fontSize: 16, color: C.text1, valign: 'top', margin: 0, isTextBox: true,
    objectName: nombre('texto'), ...opts });
}
const CHART_BASE = () => ({
  catAxisLabelColor: HEX.dk1, valAxisLabelColor: HEX.accent6, catAxisLabelFontFace: '+mn-lt',
  valAxisLabelFontFace: '+mn-lt', dataLabelFontFace: '+mn-lt', titleFontFace: '+mj-lt',
  catAxisLabelFontSize: 13, valAxisLabelFontSize: 11, dataLabelFontSize: 13, dataLabelColor: HEX.dk1,
  valGridLine: { color: 'DDE3E8', size: 0.75 }, catGridLine: { style: 'none' },
  showLegend: false, showValue: true, dataLabelPosition: 'outEnd', barGapWidthPct: 45,
  showTitle: true, titleFontSize: 15, titleColor: HEX.dk2,
});

// ================================================================ 1. Portada
pres.addSection({ title: 'Introducción' });
let s = pres.addSlide({ masterName: 'PORTADA', sectionTitle: 'Introducción' });
s.addText('Algoritmos de optimización para entrenar redes neuronales en la clasificación de tumores cerebrales en MRI',
  { placeholder: 'title' });
s.addText([
  { text: 'Proyecto final · MEMAD', options: { bold: true, breakLine: true } },
  { text: 'Gabriel Monteagudo · 326056195', options: { breakLine: true } },
  { text: 'CUCEI, Universidad de Guadalajara · 7 de diciembre de 2026' },
], { placeholder: 'body' });
// motivo: tarjetas redondeadas con las cifras clave
stat(s, 9.75, 1.7, 3.0, 1.45, '11', 'algoritmos implementados desde cero', C.accent3, C.text1, 36, C.background2);
stat(s, 9.75, 3.35, 3.0, 1.45, '93.15 %', 'mejor red entrenada desde cero', C.accent3, C.text1, 36, C.background2);
stat(s, 9.75, 5.0, 3.0, 1.45, '0.9977', 'tasa de GD medida (teoría 0.9980)', C.accent3, C.text1, 36, C.background2);
s.addNotes('Presento el proyecto final: un estudio de algoritmos de optimización usando la clasificación de tumores cerebrales en resonancias como caso de estudio. Las tres cifras de la derecha resumen el trabajo: once algoritmos programados desde cero, el mejor resultado de una red sin preentrenar y la precisión con la que se cumplió la teoría en el caso convexo.');

// ================================================================ 2. La pregunta
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Introducción' });
s.addText('La pregunta del proyecto', { placeholder: 'title' });
card(s, M, 1.5, 6.6, 2.4, C.text2);
texto(s, '¿Qué algoritmo de optimización entrena mejor una red convolucional, y por qué?', M + 0.35, 1.75, 5.9, 1.9,
  { fontSize: 26, italic: true, color: C.background1, fontFace: THEME.headFontFace, valign: 'middle' });
bullets(s, [
  'Entrenar una red = minimizar una función de pérdida: un problema de optimización',
  'Con una red preentrenada ese problema ya está casi resuelto, así que el foco pasa a la optimización',
  'La clasificación de tumores en MRI es el caso de estudio, no el objetivo',
], M, 4.2, 6.6, 2.5);
stat(s, 7.75, 1.5, 4.95, 1.55, '7 200', 'resonancias cerebrales en 4 clases: glioma, meningioma, hipófisis y sin tumor');
stat(s, 7.75, 3.25, 4.95, 1.55, '11', 'algoritmos de optimización programados y validados desde cero');
stat(s, 7.75, 5.0, 4.95, 1.55, '5', 'etapas: validación, redes desde cero, caso convexo, η e hiperparámetros, modelo final');
s.addNotes('El profesor señaló que usar una red preentrenada dejaba poco espacio para la optimización. Por eso reformulé el proyecto: la pregunta central es qué algoritmo de optimización entrena mejor una red convolucional y por qué. Las resonancias son el caso de aplicación.');

// ================================================================ 3. Datos y protocolo
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Introducción' });
s.addText('Datos y protocolo experimental', { placeholder: 'title' });
const hdr = (t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 } } });
s.addTable([
  [hdr('Conjunto'), hdr('Imágenes'), hdr('Uso')],
  ['Entrenamiento', '4 760', 'Ajustar los parámetros'],
  ['Validación', '840', 'Elegir modelo e hiperparámetros'],
  ['Prueba', '1 600', 'Evaluación final, una sola vez'],
], { x: M, y: 1.55, w: 6.6, colW: [1.9, 1.3, 3.4], fontSize: 15, color: HEX.dk1, border: { type: 'solid', color: 'C9D3DB', pt: 0.75 },
  fill: { color: HEX.lt1 }, rowH: 0.5, margin: [4, 8, 4, 8], objectName: 'tabla_datos' });
bullets(s, [
  'Red base: ResNet-18 sin preentrenar, imágenes de 128 × 128 en escala de grises',
  'Misma partición y mismo aumento de datos en todos los experimentos',
  'Modelo elegido por validación; 3 semillas por configuración',
], M, 3.95, 6.6, 2.6);
card(s, 7.75, 1.55, 4.95, 4.95, 'FBE5DF');
texto(s, 'Hallazgo transversal', 8.05, 1.85, 4.4, 0.45, { fontSize: 18, bold: true, color: C.accent2 });
texto(s, '4–8 pts', 8.05, 2.4, 4.4, 0.9, { fontSize: 40, bold: true, color: C.accent2, fontFace: THEME.headFontFace });
texto(s, 'La validación sobreestima la prueba en todos los experimentos, y los errores se concentran en los gliomas: hay una diferencia de distribución entre las carpetas de entrenamiento y de prueba.',
  8.05, 3.4, 4.4, 2.8, { fontSize: 16 });
s.addNotes('El conjunto de datos tiene 7 200 imágenes equilibradas. La validación es un 15 % estratificado de la carpeta de entrenamiento y la prueba solo se usa al final. Un hallazgo que se repite en todo el proyecto: la validación siempre sale más optimista que la prueba, y eso condiciona varias conclusiones.');

// ================================================================ 4. Optimizadores
pres.addSection({ title: 'Métodos' });
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Métodos' });
s.addText('Optimizadores implementados desde cero', { placeholder: 'title' });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.5, w: W - 2 * M, h: 2.45, rectRadius: 0.12, fill: { color: HEX.lt1 },
  line: { color: 'C9D3DB', width: 1 }, objectName: 'marco_formulas' });
figura(s, path.join(D, 'f_optimizadores.png'), 1.05, 1.68, 11.2, 5.927,
  'Reglas de actualización de Momento, Adagrad y Adam');
stat(s, M, 4.3, 3.85, 2.25, '7', 'optimizadores de primer orden: SGD, Momento, Nesterov, Adagrad, RMSprop, Adam y AdamW');
stat(s, M + 4.08, 4.3, 3.85, 2.25, '≤ 2 × 10⁻¹⁶', 'diferencia máxima con PyTorch en los 9 casos validados (doble precisión)', C.accent1, C.background2, 30);
stat(s, M + 8.16, 4.3, 3.85, 2.25, '4', 'métodos para el caso convexo: GD, gradiente conjugado, L-BFGS y Newton');
s.addNotes('Programé cada optimizador a partir de sus ecuaciones, como subclase de torch.optim.Optimizer. Para comprobarlos, entrené la misma red con mi versión y con la de PyTorch: coinciden hasta el error de redondeo. Como control, quité a propósito la corrección de sesgo de Adam y la prueba lo detectó.');

// ================================================================ 5. Etapa I
pres.addSection({ title: 'Resultados' });
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Resultados' });
s.addText('Etapa I · Funciones de prueba', { placeholder: 'title' });
figura(s, `${B}/semana1/resultados/trayectorias_rosenbrock.png`, M, 1.6, 8.0, 2.5,
  'Trayectorias de los optimizadores en la función de Rosenbrock y valor de la función por iteración');
card(s, 8.95, 1.6, 3.78, 4.95);
texto(s, 'Rosenbrock (valle curvo)', 9.2, 1.85, 3.3, 0.4, { fontSize: 17, bold: true, color: C.text2 });
texto(s, 'Solo los métodos con momento llegan al mínimo: acumulan velocidad a lo largo del valle.', 9.2, 2.3, 3.3, 1.4, { fontSize: 15 });
texto(s, 'Cuadrática (κ = 20)', 9.2, 3.8, 3.3, 0.4, { fontSize: 17, bold: true, color: C.text2 });
texto(s, 'Nesterov converge en 47 iteraciones. El momento con μ = 0.9 es más lento que GD: el valor óptimo para κ = 20 es μ* ≈ 0.40.',
  9.2, 4.25, 3.3, 2.1, { fontSize: 15 });
texto(s, 'Tasa de aprendizaje de cada método elegida con búsqueda en rejilla (25 valores entre 10⁻⁵ y 10).', M, 5.0, 8.0, 0.6,
  { fontSize: 12, color: C.accent6, italic: true });
s.addNotes('Antes de las redes comparé los optimizadores en dos funciones clásicas. En Rosenbrock solo llegan al mínimo los que tienen momento. En la cuadrática hay un resultado interesante: el momento con 0.9 es más lento que el descenso de gradiente, porque para ese condicionamiento el valor óptimo es 0.40. El momento no acelera si no se ajusta al problema.');

// ================================================================ 6. Etapa II
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Resultados' });
s.addText('Etapa II · El optimizador cambia hasta 15.7 puntos', { placeholder: 'title' });
const optim = ['SGD', 'Momento', 'Nesterov', 'Adagrad', 'RMSprop', 'Adam', 'AdamW'];
const accOpt = [75.67, 89.85, 87.44, 91.35, 86.69, 85.62, 88.83];
s.addChart(pres.charts.BAR, [{ name: 'Exactitud en prueba (%)', labels: optim, values: accOpt }], {
  x: M, y: 1.5, w: 7.6, h: 5.1, ...CHART_BASE(), barDir: 'col',
  title: 'ResNet-18 desde cero · exactitud en prueba (%), media de 3 semillas',
  chartColors: [HEX.accent6, HEX.accent1, HEX.accent1, HEX.accent2, HEX.accent1, HEX.accent1, HEX.accent1],
  valAxisMinVal: 70, valAxisMaxVal: 95, valAxisMajorUnit: 5, dataLabelFormatCode: '0.0',
  objectName: 'grafico_optimizadores',
});
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.55, y: 1.5, w: 4.18, h: 1.35, rectRadius: 0.12, fill: { color: HEX.lt1 },
  line: { color: 'C9D3DB', width: 1 }, objectName: 'marco_paso' });
figura(s, path.join(D, 'f_paso.png'), 8.7, 1.93, 3.88, 10.883, 'Paso efectivo del momento: eta entre uno menos mu');
texto(s, 'Momento frente a SGD', 8.55, 3.05, 4.18, 0.4, { fontSize: 17, bold: true, color: C.text2 });
texto(s, 'Con η parecidas, el momento avanza unas 13 veces más por iteración: explica buena parte de los 14 puntos de diferencia.',
  8.55, 3.45, 4.18, 1.3, { fontSize: 15 });
texto(s, 'Adagrad, el mejor', 8.55, 4.85, 4.18, 0.4, { fontSize: 17, bold: true, color: C.accent2 });
texto(s, 'Su paso η/√G se reduce solo durante el entrenamiento: es el único con un decaimiento implícito de η.',
  8.55, 5.25, 4.18, 1.3, { fontSize: 15 });
s.addNotes('Entrené la misma ResNet-18 desde cero con los siete optimizadores, tres semillas cada uno. SGD queda muy por debajo. La explicación está en el paso efectivo del momento: η entre uno menos μ, diez veces η. Adagrad gana porque su paso disminuye solo, algo que ningún otro método tenía con tasa constante.');

// ================================================================ 7. Etapa III
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Resultados' });
s.addText('Etapa III · En el caso convexo, la teoría se cumple', { placeholder: 'title' });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.5, w: 4.3, h: 2.25, rectRadius: 0.12, fill: { color: HEX.lt1 },
  line: { color: 'C9D3DB', width: 1 }, objectName: 'marco_tasas' });
figura(s, path.join(D, 'f_tasas.png'), M + 0.35, 1.65, 3.6, 2.274, 'Tasas de convergencia teóricas de GD, CG y Newton');
stat(s, M, 4.0, 2.05, 2.55, '0.9977', 'GD medida · teoría 0.9980', C.accent1, C.background2, 26);
stat(s, M + 2.25, 4.0, 2.05, 2.55, '0.845', 'CG medida · referencia 0.853', C.accent1, C.background2, 26);
s.addTable([
  [hdr('Método'), hdr('Iteraciones a 10⁻¹²'), hdr('Tiempo (s)'), hdr('ms / iteración')],
  ['GD', '4 814', '37.7', '7.9'],
  ['CG', '80', '3.8', '87.6'],
  [{ text: 'L-BFGS', options: { bold: true } }, '87', { text: '0.79', options: { bold: true, color: HEX.accent2 } }, '8.5'],
  [{ text: 'Newton', options: { bold: true } }, { text: '6', options: { bold: true, color: HEX.accent2 } }, '1.70', '281.5'],
], { x: 5.3, y: 1.5, w: 7.43, colW: [1.6, 2.35, 1.55, 1.93], fontSize: 15, color: HEX.dk1, align: 'center',
  border: { type: 'solid', color: 'C9D3DB', pt: 0.75 }, fill: { color: HEX.lt1 }, rowH: 0.5, margin: [4, 8, 4, 8],
  objectName: 'tabla_convexo' });
texto(s, 'Regresión logística multiclase con L2 sobre características de la ResNet-50 congelada (D = 1 028, κ = 158.6).',
  5.3, 4.2, 7.43, 0.7, { fontSize: 14, color: C.accent6, italic: true });
texto(s, 'Newton necesita 6 iteraciones (cuadrática: las cifras correctas se duplican), pero L-BFGS llega antes en tiempo porque cada iteración es 33 veces más barata.',
  5.3, 4.95, 7.43, 1.6, { fontSize: 16 });
s.addNotes('Construí un problema convexo: regresión logística sobre características extraídas. Aquí la teoría predice la velocidad, y se cumple: la tasa de GD medida es 0.9977 y la teórica 0.9980; CG sigue la referencia en raíz de kappa. Newton converge en seis iteraciones, pero L-BFGS gana en tiempo: menos iteraciones no siempre significa menos tiempo.');

// ================================================================ 8. Etapa IV-a
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Resultados' });
s.addText('Etapa IV · Programar η estabiliza el entrenamiento', { placeholder: 'title' });
s.addChart(pres.charts.BAR, [{ name: 'Oscilación (pp)', labels: ['Constante', 'Escalonada', 'Coseno', 'OneCycle'],
  values: [2.12, 0.29, 0.87, 1.24] }], {
  x: M, y: 1.5, w: 7.2, h: 5.1, ...CHART_BASE(), barDir: 'col',
  title: 'Oscilación de la validación en las últimas 5 épocas (desv. estándar, pp)',
  chartColors: [HEX.accent6, HEX.accent1, HEX.accent1, HEX.accent1], valAxisMinVal: 0, valAxisMaxVal: 2.5,
  valAxisMajorUnit: 0.5, dataLabelFormatCode: '0.00', objectName: 'grafico_programaciones',
});
stat(s, 8.15, 1.5, 4.58, 1.6, '7× menos', 'oscilación con la tasa escalonada que con la constante', C.accent2);
stat(s, 8.15, 3.3, 4.58, 1.6, '89.1–89.9 %', 'exactitud en prueba de las cuatro: la forma de η casi no la cambia', C.accent1, C.background2, 30);
texto(s, 'Momento, mismo η máximo y 3 semillas. Bajar η al final hace que el modelo se asiente en el mínimo.',
  8.15, 5.15, 4.58, 1.4, { fontSize: 15 });
s.addNotes('En la etapa II la validación oscilaba mucho con tasa constante. Probé cuatro programaciones con el mismo η máximo. La exactitud final casi no cambia, pero la estabilidad sí: con la programación escalonada la validación oscila siete veces menos.');

// ================================================================ 9. Etapa IV-b
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Resultados' });
s.addText('Etapa IV · La optimización bayesiana gana', { placeholder: 'title' });
figura(s, `${B}/semana4/resultados/hpo_mejor_valor.png`, M, 1.45, 12.13, 3.125,
  'Mejor exactitud encontrada frente al número de pruebas para búsqueda aleatoria y TPE');
stat(s, M, 5.45, 3.85, 1.35, '96.9 % vs 95.0 %', 'mejor validación: TPE frente a aleatoria, 20 pruebas', C.accent1, C.background2, 24);
stat(s, M + 4.14, 5.45, 3.85, 1.35, '13 / 15 vs 7 / 15', 'pruebas ≥ 90 % tras el arranque aleatorio', C.accent1, C.background2, 24);
stat(s, M + 8.28, 5.45, 3.85, 1.35, '93.15 %', 'en prueba con la mejor configuración (+3.3 pts)', C.accent2, C.background2, 24);
s.addNotes('Ajusté η, momento, weight decay y tamaño de lote como un problema de caja negra. Con el mismo número de pruebas, TPE encuentra una configuración mejor porque concentra las pruebas en la región buena y evita las tasas pequeñas. Reentrenada con el presupuesto completo, llega al 93.15 % en prueba. Su η es siete veces mayor que la del LR range test.');

// ================================================================ 10. Modelo final
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Resultados' });
s.addText('Modelo final frente a modelo preentrenado', { placeholder: 'title' });
function columna(x, titulo, sub, filas, colorT) {
  card(s, x, 1.5, 5.95, 4.35);
  texto(s, titulo, x + 0.3, 1.7, 5.35, 0.45, { fontSize: 20, bold: true, color: colorT, fontFace: THEME.headFontFace });
  texto(s, sub, x + 0.3, 2.15, 5.35, 0.5, { fontSize: 13, color: C.accent6, italic: true });
  filas.forEach(([v, e, gana], i) => {
    const y = 2.75 + i * 0.75;
    texto(s, v, x + 0.3, y, 2.3, 0.6, { fontSize: 26, bold: true, color: gana ? C.accent2 : C.text2,
      fontFace: THEME.headFontFace, valign: 'middle' });
    texto(s, e, x + 2.65, y, 3.0, 0.6, { fontSize: 15, valign: 'middle' });
  });
}
columna(M, 'ResNet-18 desde cero', 'Nuestro momento + configuración de TPE', [
  ['92.88 %', 'exactitud en prueba'], ['50', 'falsos negativos'], ['11.2 M', 'parámetros', true], ['0.26 ms', 'por imagen (9× más rápida)', true]], C.accent1);
columna(6.78, 'ResNet-50 preentrenada', 'ImageNet + transfer learning', [
  ['95.81 %', 'exactitud en prueba', true], ['26', 'falsos negativos', true], ['23.5 M', 'parámetros'], ['2.39 ms', 'por imagen']], C.text2);
texto(s, 'De 75.7 % (SGD) a 92.9 %: la diferencia con el preentrenado bajó de unos 20 puntos a menos de 3',
  M, 6.05, W - 2 * M, 0.7, { fontSize: 17, bold: true, color: C.text2 });
s.addNotes('El modelo final es la ResNet-18 desde cero con la configuración de TPE. Lo comparé con la ResNet-50 preentrenada. El preentrenado sigue ganando, 95.8 frente a 92.9 %, y comete la mitad de falsos negativos. Pero el modelo desde cero tiene la mitad de parámetros y es nueve veces más rápido. Lo importante: la optimización acercó la red sin preentrenar a menos de 3 puntos.');

// ================================================================ 10b. Cómo funciona la app
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Resultados' });
s.addText('Cómo funciona la aplicación', { placeholder: 'title' });
texto(s, 'Por dentro: Python · PyTorch · Gradio · Google Colab', M, 1.35, 8, 0.4, { fontSize: 15, bold: true, color: C.accent1 });
function caja(x, y, w, h, t, fill = C.background2, color = C.text1) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: fill }, line: { color: fill, width: 0 },
    objectName: nombre('caja') });
  texto(s, t, x + 0.08, y, w - 0.16, h, { fontSize: 14, color, align: 'center', valign: 'middle' });
}
function flecha(x1, y1, x2, y2) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001,
    flipV: y2 < y1, line: { color: HEX.accent6, width: 2, endArrowType: 'triangle' }, objectName: nombre('flecha') });
}
const yA = 1.9, yB = 3.1, hB = 0.95, yMid = yA + (yB + hB - yA) / 2;
caja(M, yA + 0.3, 1.85, 1.55, 'Resonancia subida (JPG / PNG)', C.text2, C.background1);
caja(3.0, yA, 2.15, hB, 'Preprocesado:\ncolor, 224\u00a0×\u00a0224');
caja(3.0, yB, 2.15, hB, 'Preprocesado:\ngris, 128\u00a0×\u00a0128');
caja(5.6, yA, 2.0, hB, 'ResNet-50 preentrenada', 'D7ECEF');
caja(5.6, yB, 2.0, hB, 'ResNet-18 desde cero', 'D7ECEF');
caja(8.05, yA, 2.0, hB, 'TTA: original + volteo');
caja(8.05, yB, 2.0, hB, 'TTA: original + volteo');
caja(10.5, yA + 0.3, 2.23, 1.55, '¿Coinciden? Aviso si no, o si la confianza < 70 %', 'FBE5DF');
flecha(M + 1.85, yMid - 0.2, 3.0, yA + hB / 2); flecha(M + 1.85, yMid + 0.2, 3.0, yB + hB / 2);
for (const y of [yA, yB]) {
  flecha(5.15, y + hB / 2, 5.6, y + hB / 2); flecha(7.6, y + hB / 2, 8.05, y + hB / 2);
}
flecha(10.05, yA + hB / 2, 10.5, yMid - 0.2); flecha(10.05, yB + hB / 2, 10.5, yMid + 0.2);
texto(s, 'Cómo se usa', M, 4.4, 6, 0.45, { fontSize: 18, bold: true, color: C.text2 });
const pasos = ['Ejecutar la última celda del notebook: Colab da un enlace público (gradio.live)',
  'Abrir el enlace en el navegador y subir o arrastrar la resonancia',
  'Pulsar «Clasificar»: cada modelo muestra su clase y las probabilidades',
  'Leer el resumen: si los modelos no coinciden, revisar el caso'];
pasos.forEach((t, i) => {
  const x = M + i * 3.07;
  card(s, x, 4.95, 2.9, 1.4);
  s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: 5.12, w: 0.5, h: 0.5, fill: { color: HEX.accent1 }, line: { color: HEX.accent1 },
    objectName: nombre('paso') });
  texto(s, String(i + 1), x + 0.2, 5.12, 0.5, 0.5, { fontSize: 16, bold: true, color: C.background1, align: 'center', valign: 'middle' });
  texto(s, t, x + 0.85, 5.08, 1.9, 1.2, { fontSize: 13, valign: 'top' });
});
s.addNotes('Explico cómo está construida la aplicación. Está hecha en Python con PyTorch para los modelos y Gradio para la interfaz web, y se ejecuta en Google Colab, que genera un enlace público. Cuando se sube una resonancia, cada modelo recibe la imagen con el mismo preprocesado con el que fue entrenado. Cada uno predice sobre la imagen original y su volteo, y se promedian las probabilidades. Al final se comparan las dos predicciones y se avisa si no coinciden o si la confianza es baja. Para usarla basta con abrir el enlace, subir la imagen y pulsar Clasificar.');

// ================================================================ 11. Aplicación
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Resultados' });
s.addText('Aplicación web: una segunda opinión', { placeholder: 'title' });
s.addImage({ path: path.join(D, 'app_real.png'), x: M, y: 1.5, w: 7.6, h: 7.6 / 1.778,
  altText: 'La aplicación web clasificando una resonancia: los dos modelos predicen tumor de hipófisis',
  objectName: 'captura_app' });
stat(s, 8.55, 1.5, 4.18, 1.75, '97.5 %', 'de acierto cuando los dos modelos coinciden (95 % de las imágenes)', C.accent2, C.background2, 36);
stat(s, 8.55, 3.45, 4.18, 1.6, '81', 'imágenes en que discrepan: los casos difíciles', C.accent1);
texto(s, 'Ejemplo real: tumor de hipófisis. ResNet-50: 92.9 %; ResNet-18: 99.9 %. Los dos coinciden.', M, 5.9, 7.6, 0.6,
  { fontSize: 13, color: C.accent6, italic: true });
bullets(s, ['Gradio: se sube una resonancia y se ven los dos modelos lado a lado',
  'Avisa si los modelos no coinciden o la confianza es baja',
  'Funciona en Colab (enlace público), Hugging Face Spaces o en local'], 8.55, 5.25, 4.18, 1.4, 13);
s.addNotes('Integré los dos modelos en una aplicación web. Muestra ambas predicciones y avisa cuando no coinciden. Esto tiene respaldo en los datos: cuando coinciden, aciertan el 97.5 %, y las discrepancias marcan justo los casos difíciles que convendría revisar con un especialista.');

// ================================================================ 12. Errores clínicos
s = pres.addSlide({ masterName: 'CONTENIDO', sectionTitle: 'Resultados' });
s.addText('Errores clínicos: el reto sigue siendo el glioma', { placeholder: 'title' });
figura(s, `${B}/semana5/resultados/matrices_confusion.png`, M, 1.55, 7.7, 2.364,
  'Matrices de confusión en prueba de la ResNet-18 desde cero y de la ResNet-50 preentrenada');
texto(s, 'Falso negativo = tumor clasificado como "sin tumor": el error más grave.', M, 5.0, 7.7, 0.5,
  { fontSize: 14, color: C.accent6, italic: true });
card(s, 8.6, 1.55, 4.13, 5.0, 'FBE5DF');
texto(s, 'Lo que mostraron los datos', 8.85, 1.8, 3.65, 0.45, { fontSize: 17, bold: true, color: C.accent2 });
bullets(s, [
  'Gliomas: 40 de los 50 falsos negativos del modelo desde cero, y los 26 del preentrenado',
  'El umbral elegido en validación no ayudó en prueba (τ = 0): otra vez la diferencia de distribución',
  'El modelo se equivoca con confianza: eliminar los falsos negativos costaría más de 200 falsos positivos',
], 8.85, 2.35, 3.65, 4.0, 15);
s.addNotes('Desde el punto de vista clínico, el peor error es decir que no hay tumor cuando sí lo hay. En los dos modelos esos errores son sobre todo gliomas. Intenté corregirlo con un umbral de decisión elegido en validación, pero no funcionó en prueba: la validación no representa bien los gliomas de prueba.');

// ================================================================ 13. Conclusiones
pres.addSection({ title: 'Cierre' });
s = pres.addSlide({ masterName: 'CIERRE', sectionTitle: 'Cierre' });
s.addText('Conclusiones', { placeholder: 'title' });
const concl = [
  ['η es el hiperparámetro decisivo', 'Explica la ventaja del momento, el éxito de Adagrad, la estabilidad de las programaciones y la mejora de TPE.'],
  ['La teoría convexa se cumple', 'GD y CG convergen con las tasas teóricas (error < 1 %); Newton, de forma cuadrática.'],
  ['Menos iteraciones ≠ menos tiempo', 'Newton converge en 6 iteraciones, pero L-BFGS llega antes.'],
  ['La optimización acerca, el preentrenamiento aún gana', '92.9 % desde cero frente a 95.8 % preentrenado, con la mitad de parámetros.'],
];
concl.forEach(([t, d], i) => {
  const x = M + (i % 2) * 6.17, y = 1.65 + Math.floor(i / 2) * 2.55;
  card(s, x, y, 5.95, 2.3, C.text1);
  s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: y + 0.3, w: 0.62, h: 0.62, fill: { color: HEX.accent3 }, line: { color: HEX.accent3 },
    objectName: nombre('numero') });
  texto(s, String(i + 1), x + 0.3, y + 0.3, 0.62, 0.62, { fontSize: 20, bold: true, color: C.text2, align: 'center', valign: 'middle' });
  texto(s, t, x + 1.15, y + 0.28, 4.55, 0.7, { fontSize: 19, bold: true, color: C.background1, valign: 'middle' });
  texto(s, d, x + 1.15, y + 1.0, 4.55, 1.15, { fontSize: 15, color: C.background2 });
});
s.addNotes('Cuatro conclusiones. La tasa de aprendizaje es el hiperparámetro que más influye. En el caso convexo, la teoría predice muy bien el comportamiento. Menos iteraciones no significa menos tiempo. Y la optimización cuidadosa acercó mucho la red entrenada desde cero, aunque el preentrenamiento sigue ganando. El problema abierto es la diferencia de distribución en los gliomas.');

// ================================================================ 14. Gracias
s = pres.addSlide({ masterName: 'PORTADA', sectionTitle: 'Cierre' });
s.addText('Gracias', { placeholder: 'title' });
s.addText([{ text: '¿Preguntas?', options: { bold: true, breakLine: true } },
  { text: 'Gabriel Monteagudo · 326056195 · CUCEI' }], { placeholder: 'body' });
stat(s, 9.75, 2.4, 3.0, 1.45, '5', 'entregas, del cronograma al modelo final', C.accent3, C.text1, 36, C.background2);
stat(s, 9.75, 4.05, 3.0, 1.45, '2', 'modelos en la aplicación web', C.accent3, C.text1, 36, C.background2);
s.addNotes('Gracias por su atención. Quedo abierto a preguntas.');

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('ok', OUT);
})();
