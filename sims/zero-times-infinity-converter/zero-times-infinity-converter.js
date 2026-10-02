// Zero Times Infinity Converter MicroSim
// CANVAS_HEIGHT: 578
// Flowchart for converting an indeterminate product (0 times infinity) into a
// quotient so that L'Hospital's Rule can be applied. Students choose which
// factor to flip into the denominator and see whether the derivatives get
// simpler or messier.
// Learning Objective: Convert indeterminate products into quotient form
// suitable for L'Hospital's Rule.
// Bloom Level: Apply (L3), Verb: convert

// Canvas dimensions - responsive width
let canvasWidth = 700;
let drawHeight = 498;
let controlHeight = 80;
let canvasHeight = drawHeight + controlHeight;
let margin = 10;
let defaultTextSize = 16;

// Layout of the drawing region
let topBoxY = 38;         // top of the "0 times infinity" box
let topBoxHeight = 72;
let headerY = 132;        // top of the two method headers
let headerHeight = 46;
let cardY = 184;          // top of the two result cards
let cardHeight = 220;
let tipY = 412;           // top of the tip box
let tipHeight = 78;

// Colors for the two color-coded paths
let methodColors = ['royalblue', 'darkorange'];
let methodFills = ['lightsteelblue', 'moccasin'];
let methodText = ['midnightblue', 'saddlebrown'];
// Factor chips reuse the path colors: Method 1 (blue) flips the 0 factor,
// Method 2 (orange) flips the infinity factor
let zeroColor = 'royalblue';      // factor that approaches 0
let infinityColor = 'chocolate';  // factor that approaches infinity

// Math strings use ^{...} for superscripts.
// Method 1 flips the factor that goes to 0   -> infinity/infinity form
// Method 2 flips the factor that goes to infinity -> 0/0 form
const examples = [
  {
    button: 'x ln x',
    product: 'x · ln x',
    approach: 'as x → 0^{+}',
    chips: [{ t: 'x → 0', zero: true }, { t: 'ln x → −∞', zero: false }],
    form: '0 · (−∞)',
    methods: [
      {
        num: 'ln x', den: '1/x', form: '−∞ / ∞',
        num2: '1/x', den2: '−1/x^{2}', result: '= −x  →  0',
        good: true, verdict: 'Simpler!  Limit = 0'
      },
      {
        num: 'x', den: '1/ln x', form: '0 / 0',
        num2: '1', den2: '−1/(x (ln x)^{2})', result: '= −x (ln x)^{2}',
        good: false, verdict: 'Messier: still 0 · ∞'
      }
    ],
    hint: 'ln x has a simple derivative, 1/x, so keep it on top and flip x instead.'
  },
  {
    button: 'x e^{−x}',
    product: 'x · e^{−x}',
    approach: 'as x → ∞',
    chips: [{ t: 'x → ∞', zero: false }, { t: 'e^{−x} → 0', zero: true }],
    form: '∞ · 0',
    methods: [
      {
        num: 'x', den: 'e^{x}', form: '∞ / ∞',
        num2: '1', den2: 'e^{x}', result: '→  0',
        good: true, verdict: 'Simpler!  Limit = 0'
      },
      {
        num: 'e^{−x}', den: '1/x', form: '0 / 0',
        num2: '−e^{−x}', den2: '−1/x^{2}', result: '= x^{2} e^{−x}',
        good: false, verdict: 'Messier: still ∞ · 0'
      }
    ],
    hint: 'Flipping the exponential factor leaves an exponential, which stays simple. Flipping x creates 1/x and a messier derivative.'
  },
  {
    button: 'x sin(1/x)',
    product: 'x · sin(1/x)',
    approach: 'as x → ∞',
    chips: [{ t: 'x → ∞', zero: false }, { t: 'sin(1/x) → 0', zero: true }],
    form: '∞ · 0',
    methods: [
      {
        num: 'x', den: 'csc(1/x)', form: '∞ / ∞',
        num2: '1', den2: 'csc(1/x) cot(1/x) / x^{2}', result: '= x^{2} sin(1/x) tan(1/x)',
        good: false, verdict: 'Messier: ∞ · 0 · 0'
      },
      {
        num: 'sin(1/x)', den: '1/x', form: '0 / 0',
        num2: 'cos(1/x) · (−1/x^{2})', den2: '−1/x^{2}', result: '= cos(1/x)  →  1',
        good: true, verdict: 'Simpler!  Limit = 1'
      }
    ],
    hint: 'sin(1/x) over 1/x has the same inside, 1/x, on top and bottom, so the chain rule factors cancel.'
  }
];

// Example 1 is the worked example from the chapter, so it opens with both
// methods showing. Examples 2 and 3 start hidden: predict, then try a method.
let exampleIndex = 0;
let revealed = [true, true];     // which method cards are showing

// Canvas-based controls
let exampleButtons = [
  { x: 85, y: 0, w: 80, h: 30 },
  { x: 173, y: 0, w: 80, h: 30 },
  { x: 261, y: 0, w: 110, h: 30 }
];
let methodButtons = [
  { x: 10, y: 0, w: 120, h: 30, label: 'Try Method 1' },
  { x: 138, y: 0, w: 120, h: 30, label: 'Try Method 2' }
];
let resetButton = { x: 266, y: 0, w: 70, h: 30, label: 'Reset' };

function setup() {
  updateCanvasSize();
  const canvas = createCanvas(canvasWidth, canvasHeight);
  canvas.parent(document.querySelector('main'));
  updateControlBounds();

  describe('Flowchart for converting a zero times infinity limit into a quotient. A box at the top shows the product. Two branches below show Method 1, flipping the factor that goes to zero, and Method 2, flipping the factor that goes to infinity. Choosing a method reveals the rewritten quotient, the result of one round of L\'Hospital\'s Rule, and whether the result is simpler or messier.', LABEL);
}

function updateControlBounds() {
  for (let i = 0; i < exampleButtons.length; i++) {
    exampleButtons[i].y = drawHeight + 8;
  }
  methodButtons[0].y = drawHeight + 44;
  methodButtons[1].y = drawHeight + 44;
  resetButton.y = drawHeight + 44;
}

// Column geometry for the two branches
function columnX(i) {
  let colWidth = columnWidth();
  return margin + i * (colWidth + 10);
}

function columnWidth() {
  return (canvasWidth - 2 * margin - 10) / 2;
}

function draw() {
  updateCanvasSize();
  updateControlBounds();

  // Drawing area
  fill('aliceblue');
  stroke('silver');
  strokeWeight(1);
  rect(0, 0, canvasWidth, drawHeight);

  // Control area
  fill('white');
  stroke('silver');
  rect(0, drawHeight, canvasWidth, controlHeight);

  // Title
  fill('black');
  noStroke();
  textStyle(NORMAL);
  textAlign(CENTER, TOP);
  textSize(canvasWidth < 500 ? 18 : 22);
  text('Zero Times Infinity Converter', canvasWidth / 2, 8);

  let ex = examples[exampleIndex];
  drawTopBox(ex);
  for (let i = 0; i < 2; i++) {
    drawBranch(ex, i);
  }
  drawTip(ex);
  drawControls();
}

// ---------------------------------------------------------------
// Top of the flowchart: the indeterminate product
// ---------------------------------------------------------------
function drawTopBox(ex) {
  let narrow = canvasWidth < 500;
  let w = min(460, canvasWidth - 2 * margin);
  let x0 = canvasWidth / 2 - w / 2;
  let cx = canvasWidth / 2;

  fill('white');
  stroke('dimgray');
  strokeWeight(2);
  rect(x0, topBoxY, w, topBoxHeight, 10);

  // Row 1: the product and where x is heading
  let size = narrow ? 18 : 21;
  let productWidth = mathWidth(ex.product, size);
  let approachWidth = mathWidth(ex.approach, size - 4);
  let gap = 18;
  let startX = cx - (productWidth + gap + approachWidth) / 2;
  fill('black');
  noStroke();
  textStyle(BOLD);
  drawMath(ex.product, startX, topBoxY + 21, size, LEFT);
  textStyle(NORMAL);
  fill('dimgray');
  drawMath(ex.approach, startX + productWidth + gap, topBoxY + 22, size - 4, LEFT);

  // Row 2: what each factor does, and the resulting form
  let chipSize = narrow ? 13 : 15;
  let formText = 'form:  ' + ex.form;
  textStyle(BOLD);
  let widths = [];
  let total = 0;
  for (let i = 0; i < ex.chips.length; i++) {
    widths[i] = mathWidth(ex.chips[i].t, chipSize) + 16;
    total += widths[i] + 8;
  }
  let formWidth = mathWidth(formText, chipSize + 1);
  total += formWidth + 6;
  let xPos = cx - total / 2;
  let rowY = topBoxY + 53;
  for (let i = 0; i < ex.chips.length; i++) {
    let col = ex.chips[i].zero ? zeroColor : infinityColor;
    fill(col);
    noStroke();
    rect(xPos, rowY - 12, widths[i], 24, 12);
    fill('white');
    textStyle(BOLD);
    drawMath(ex.chips[i].t, xPos + widths[i] / 2, rowY, chipSize, CENTER);
    xPos += widths[i] + 8;
  }
  fill('black');
  textStyle(BOLD);
  drawMath(formText, xPos + 6, rowY, chipSize + 1, LEFT);
  textStyle(NORMAL);
}

// ---------------------------------------------------------------
// One branch: arrow, method header, result card
// ---------------------------------------------------------------
function drawBranch(ex, i) {
  let narrow = canvasWidth < 500;
  let x0 = columnX(i);
  let w = columnWidth();
  let cx = x0 + w / 2;
  let method = ex.methods[i];

  // Arrow from the product box down to this method
  drawArrow(cx, topBoxY + topBoxHeight + 1, cx, headerY - 2, methodColors[i]);

  // Method header
  fill(methodFills[i]);
  stroke(methodColors[i]);
  strokeWeight(2);
  rect(x0, headerY, w, headerHeight, 8);
  fill(methodText[i]);
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(narrow ? 14 : 16);
  text('Method ' + (i + 1), cx, headerY + 13);
  textStyle(NORMAL);
  textSize(narrow ? 13 : 15);
  let headerLine = i === 0 ?
    'flip the 0 factor  →  ∞/∞' :
    'flip the ∞ factor  →  0/0';
  text(headerLine, cx, headerY + 33);

  // Result card
  if (!revealed[i]) {
    fill('white');
    stroke(methodColors[i]);
    strokeWeight(2);
    drawingContext.setLineDash([6, 5]);
    rect(x0, cardY, w, cardHeight, 8);
    drawingContext.setLineDash([]);
    fill(methodColors[i]);
    noStroke();
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(44);
    text('?', cx, cardY + cardHeight / 2 - 22);
    fill(methodText[i]);
    textStyle(NORMAL);
    textSize(narrow ? 13 : 15);
    text('Predict, then click', cx, cardY + cardHeight / 2 + 20);
    textStyle(BOLD);
    text('Try Method ' + (i + 1), cx, cardY + cardHeight / 2 + 40);
    textStyle(NORMAL);
    return;
  }

  fill(method.good ? 'honeydew' : 'mistyrose');
  stroke(methodColors[i]);
  strokeWeight(2);
  rect(x0, cardY, w, cardHeight, 8);

  let mathSize = narrow ? 14 : 17;
  let labelSize = narrow ? 12 : 14;

  // Step 1: the product rewritten as a quotient
  drawCardLabel('Rewrite as a quotient', cx, cardY + 14, labelSize);
  drawFraction(method.num, method.den, cx, cardY + 48, mathSize, 'black');
  fill(methodText[i]);
  noStroke();
  textStyle(BOLD);
  drawMath('form:  ' + method.form, cx, cardY + 85, mathSize - 1, CENTER);

  // Step 2: derivative of the top over derivative of the bottom
  drawCardLabel('After one round of L\'Hospital', cx, cardY + 108, labelSize);
  drawFraction(method.num2, method.den2, cx, cardY + 142, mathSize, 'black');
  fill('black');
  noStroke();
  textStyle(BOLD);
  drawMath(method.result, cx, cardY + 178, mathSize - 1, CENTER);

  // Verdict band along the bottom of the card
  let bandColor = method.good ? 'seagreen' : 'firebrick';
  fill(bandColor);
  noStroke();
  rect(x0 + 2, cardY + cardHeight - 28, w - 4, 26, 0, 0, 6, 6);
  textSize(narrow ? 13 : 15);
  textStyle(BOLD);
  let verdictWidth = textWidth(method.verdict);
  let iconX = cx - verdictWidth / 2 - 14;
  let iconY = cardY + cardHeight - 15;
  stroke('white');
  strokeWeight(2.5);
  noFill();
  if (method.good) {
    // check mark
    line(iconX - 5, iconY, iconX - 1, iconY + 5);
    line(iconX - 1, iconY + 5, iconX + 6, iconY - 5);
  } else {
    // cross
    line(iconX - 5, iconY - 5, iconX + 5, iconY + 5);
    line(iconX - 5, iconY + 5, iconX + 5, iconY - 5);
  }
  fill('white');
  noStroke();
  textAlign(CENTER, CENTER);
  text(method.verdict, cx + 6, iconY);
  textStyle(NORMAL);
}

function drawCardLabel(str, cx, y, size) {
  fill('dimgray');
  noStroke();
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);
  textSize(size);
  text(str, cx, y);
}

// ---------------------------------------------------------------
// Tip box
// ---------------------------------------------------------------
function drawTip(ex) {
  let narrow = canvasWidth < 500;
  let x = margin;
  let w = canvasWidth - 2 * margin;
  fill('lightyellow');
  stroke('goldenrod');
  strokeWeight(1);
  rect(x, tipY, w, tipHeight, 10);

  let message;
  let tried = (revealed[0] ? 1 : 0) + (revealed[1] ? 1 : 0);
  let goodIndex = ex.methods[0].good ? 0 : 1;
  if (tried === 0) {
    message = 'Predict first: which factor would you flip into the denominator? Then try a method.';
  } else if (tried === 1 && !revealed[goodIndex]) {
    message = 'That conversion made the limit harder. Try the other method.';
  } else if (tried === 1) {
    message = ex.hint + ' Try the other method to see why it is harder.';
  } else {
    message = ex.hint;
    if (exampleIndex === 0) message += ' Your turn: try another example.';
  }

  fill('black');
  noStroke();
  textAlign(LEFT, TOP);
  textSize(narrow ? 13 : 15);
  textLeading(narrow ? 16 : 19);
  textStyle(BOLD);
  let lead = 'Tip: choose the conversion that makes the derivatives simpler!';
  text(lead, x + 12, tipY + 8, w - 24);
  let leadLines = textWidth(lead) > w - 24 ? 2 : 1;
  textStyle(NORMAL);
  text(message, x + 12, tipY + 8 + leadLines * (narrow ? 16 : 19) + 2, w - 24);
}

// ---------------------------------------------------------------
// Math text helpers: ^{...} is drawn as a superscript
// ---------------------------------------------------------------
function parseMath(str) {
  let pieces = str.split(/\^\{([^}]*)\}/);
  let parts = [];
  for (let i = 0; i < pieces.length; i++) {
    if (pieces[i] !== '') {
      parts.push({ t: pieces[i], sup: i % 2 === 1 });
    }
  }
  return parts;
}

function mathWidth(str, size) {
  let parts = parseMath(str);
  let w = 0;
  for (let i = 0; i < parts.length; i++) {
    textSize(parts[i].sup ? size * 0.7 : size);
    w += textWidth(parts[i].t);
  }
  return w;
}

// Draw math text; y is the vertical center of the base-size text.
// Uses the current fill and textStyle.
function drawMath(str, x, y, size, hAlign) {
  let parts = parseMath(str);
  let w = mathWidth(str, size);
  let xPos = x;
  if (hAlign === CENTER) xPos = x - w / 2;
  if (hAlign === RIGHT) xPos = x - w;
  noStroke();
  textAlign(LEFT, CENTER);
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].sup) {
      textSize(size * 0.7);
      text(parts[i].t, xPos, y - size * 0.36);
    } else {
      textSize(size);
      text(parts[i].t, xPos, y);
    }
    xPos += textWidth(parts[i].t);
  }
  return w;
}

// Stacked fraction centered at (cx, cy)
function drawFraction(num, den, cx, cy, size, col) {
  textStyle(BOLD);
  let barWidth = max(mathWidth(num, size), mathWidth(den, size)) + 14;
  fill(col);
  drawMath(num, cx, cy - size * 0.5 - 5, size, CENTER);
  drawMath(den, cx, cy + size * 0.5 + 6, size, CENTER);
  stroke(col);
  strokeWeight(2);
  line(cx - barWidth / 2, cy, cx + barWidth / 2, cy);
  noStroke();
  textStyle(NORMAL);
}

function drawArrow(x1, y1, x2, y2, col) {
  let angle = atan2(y2 - y1, x2 - x1);
  let headSize = 10;
  stroke(col);
  strokeWeight(3);
  line(x1, y1, x2 - cos(angle) * 5, y2 - sin(angle) * 5);
  fill(col);
  noStroke();
  triangle(x2, y2,
           x2 - headSize * cos(angle - 0.5), y2 - headSize * sin(angle - 0.5),
           x2 - headSize * cos(angle + 0.5), y2 - headSize * sin(angle + 0.5));
}

// ---------------------------------------------------------------
// Controls (drawn on the canvas)
// ---------------------------------------------------------------
function drawControls() {
  fill('black');
  noStroke();
  textStyle(NORMAL);
  textAlign(LEFT, CENTER);
  textSize(defaultTextSize);
  text('Example:', 10, drawHeight + 23);

  for (let i = 0; i < exampleButtons.length; i++) {
    let btn = exampleButtons[i];
    let selected = exampleIndex === i;
    fill(selected ? 'steelblue' : 'white');
    stroke('steelblue');
    strokeWeight(selected ? 2 : 1);
    rect(btn.x, btn.y, btn.w, btn.h, 5);
    fill(selected ? 'white' : 'midnightblue');
    textStyle(NORMAL);
    drawMath(examples[i].button, btn.x + btn.w / 2, btn.y + btn.h / 2, 15, CENTER);
  }

  for (let i = 0; i < methodButtons.length; i++) {
    drawButton(methodButtons[i], !revealed[i], methodColors[i]);
  }
  drawButton(resetButton, revealed[0] || revealed[1], 'slategray');
}

function drawButton(btn, enabled, col) {
  fill(enabled ? col : 'gainsboro');
  stroke(enabled ? 'dimgray' : 'silver');
  strokeWeight(1);
  rect(btn.x, btn.y, btn.w, btn.h, 5);

  fill(enabled ? 'white' : 'gray');
  noStroke();
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  textSize(15);
  text(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
  textStyle(NORMAL);
}

function mousePressed() {
  for (let i = 0; i < exampleButtons.length; i++) {
    if (isOverButton(exampleButtons[i])) {
      exampleIndex = i;
      revealed = (i === 0) ? [true, true] : [false, false];
      return;
    }
  }
  for (let i = 0; i < methodButtons.length; i++) {
    // the method button, its header and its card all reveal that branch
    let branch = { x: columnX(i), y: headerY, w: columnWidth(), h: cardY + cardHeight - headerY };
    if (isOverButton(methodButtons[i]) || isOverButton(branch)) {
      revealed[i] = true;
      return;
    }
  }
  if (isOverButton(resetButton)) {
    revealed = [false, false];
  }
}

function isOverButton(btn) {
  return mouseX >= btn.x && mouseX <= btn.x + btn.w &&
         mouseY >= btn.y && mouseY <= btn.y + btn.h;
}

function windowResized() {
  updateCanvasSize();
  resizeCanvas(canvasWidth, canvasHeight);
  updateControlBounds();
}

function updateCanvasSize() {
  const container = document.querySelector('main');
  if (container) {
    canvasWidth = Math.floor(container.getBoundingClientRect().width);
    if (canvasWidth < 380) canvasWidth = 380;
  }
}
