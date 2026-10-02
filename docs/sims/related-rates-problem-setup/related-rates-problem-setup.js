// Related Rates Problem Setup MicroSim
// CANVAS_HEIGHT: 565
// Step-through diagram that shows how to label a related rates problem:
// which quantities change (letters), which stay constant (numbers),
// which way each rate points, and which equation ties them together.
// Learning Objective: Interpret related rates scenarios by identifying changing
// quantities, constants, and their relationships in a diagram.
// Bloom Level: Understand (L2), Verb: interpret

// Canvas dimensions - responsive width
let canvasWidth = 700;
let drawHeight = 485;
let controlHeight = 80;
let canvasHeight = drawHeight + controlHeight;
let margin = 10;
let defaultTextSize = 16;

// Layout of the drawing region
let panelTop = 62;        // top of the two example panels
let panelHeight = 326;    // height of each example panel
let calloutTop = 395;     // top of the explanation callout
let calloutHeight = 82;   // height of the explanation callout

// Step-through state. The sim opens on the finished diagram (step 5) so it
// reads as a complete infographic; Start Over rebuilds it one step at a time.
const totalSteps = 5;
let currentStep = 5;

const stepTitles = [
  'Sketch the situation',
  'Label what changes with a letter',
  'Mark what stays constant with a number',
  'Show each rate with an arrow',
  'Write the equation that links them'
];

const stepCallouts = [
  'Start with a clean sketch: a ladder leaning on a wall and a round balloon. No numbers yet! Drag the Time slider and watch what moves.',
  'Anything that changes as time passes gets a letter, never a number. Drag Time: b, h, r and V all change, so they are variables.',
  'Only a quantity that never changes gets a number. The ladder length L = 10 ft stays fixed while it slides. The balloon has no constant lengths at all.',
  'Every changing quantity has a rate. The arrow shows its direction: growing means a positive rate, shrinking means a negative rate.',
  'The equation ties your labeled quantities together. Now you are ready to differentiate both sides with respect to time t.'
];

// Colors for the four kinds of labels
let changeColor = 'mediumblue';   // quantities that change with time
let constantColor = 'darkgreen';  // quantities that never change
let rateColor = 'crimson';        // rates of change (arrows)
let equationColor = 'indigo';     // relating equation

// Ladder model: L is constant, base slides away from the wall at 2 ft/sec
const ladderLength = 10;   // feet (constant)
const baseStart = 2;       // feet from the wall at t = 0
const baseRate = 2;        // db/dt in ft/sec

// Balloon model: air is pumped in at 100 cubic cm per second
const startRadius = 2;     // cm at t = 0
const volumeRate = 100;    // dV/dt in cubic cm per second

// Canvas-based controls
let startOverButton = { x: 10, y: 0, w: 95, h: 30, label: 'Start Over' };
let prevButton = { x: 113, y: 0, w: 85, h: 30, label: 'Previous' };
let nextButton = { x: 206, y: 0, w: 65, h: 30, label: 'Next' };
let timeSlider = { x: 120, y: 0, w: 200, min: 0, max: 3, value: 2, dragging: false };

function setup() {
  updateCanvasSize();
  const canvas = createCanvas(canvasWidth, canvasHeight);
  canvas.parent(document.querySelector('main'));
  updateControlBounds();

  describe('Related rates problem setup: two side-by-side diagrams, a ladder sliding down a wall and an inflating balloon. Step buttons add variable labels, constants, rate arrows and the relating equation. A time slider moves the ladder and inflates the balloon.', LABEL);
}

function updateControlBounds() {
  startOverButton.y = drawHeight + 8;
  prevButton.y = drawHeight + 8;
  nextButton.y = drawHeight + 8;

  timeSlider.x = 120;
  timeSlider.y = drawHeight + 48;
  timeSlider.w = max(60, canvasWidth - timeSlider.x - 25);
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

  drawTitle();

  // Two example panels side by side
  let gap = 10;
  let panelWidth = (canvasWidth - 2 * margin - gap) / 2;
  drawLadderPanel(margin, panelWidth);
  drawBalloonPanel(margin + panelWidth + gap, panelWidth);

  drawCallout();
  drawControls();
}

function drawTitle() {
  let narrow = canvasWidth < 500;

  fill('black');
  noStroke();
  textAlign(CENTER, TOP);
  textStyle(NORMAL);
  textSize(narrow ? 18 : 22);
  text('Related Rates Problem Setup', canvasWidth / 2, 8);

  // Step banner
  fill('darkslateblue');
  textStyle(BOLD);
  textSize(narrow ? 13 : 16);
  text('Step ' + currentStep + ' of ' + totalSteps + ': ' + stepTitles[currentStep - 1], canvasWidth / 2, 37);
  textStyle(NORMAL);
}

// ---------------------------------------------------------------
// Ladder example
// ---------------------------------------------------------------
function drawLadderPanel(x0, pw) {
  drawPanelFrame(x0, pw, 'Ladder Problem');

  let t = timeSlider.value;
  let b = baseStart + baseRate * t;                          // feet
  let h = sqrt(ladderLength * ladderLength - b * b);         // feet

  // Pixels per foot: fit the longest base (8 ft) plus room for labels
  let pxPerFoot = constrain((pw - 118) / 8, 6, 16);
  // center the wall-ladder triangle (and its labels) in the panel
  let wallX = x0 + 56 + max(0, (pw - 118 - 8 * pxPerFoot) / 2);
  let groundY = panelTop + 230;
  let baseX = wallX + b * pxPerFoot;
  let topY = groundY - h * pxPerFoot;

  // Wall
  fill('tan');
  stroke('saddlebrown');
  strokeWeight(1);
  rect(wallX - 14, panelTop + 34, 14, groundY - (panelTop + 34));

  // Ground
  fill('darkseagreen');
  stroke('seagreen');
  rect(x0 + 8, groundY, pw - 16, 8);

  // Right-angle marker where the wall meets the ground
  noFill();
  stroke('gray');
  strokeWeight(1);
  rect(wallX, groundY - 10, 10, 10);

  // Ladder
  stroke('sienna');
  strokeWeight(6);
  line(wallX + 2, topY, baseX, groundY - 2);

  // Step 2: variables for the quantities that change
  if (currentStep >= 2) {
    drawDimension(wallX - 26, topY, wallX - 26, groundY, changeColor);
    drawLabel('h', wallX - 40, (topY + groundY) / 2, changeColor, 20, CENTER, CENTER);

    drawDimension(wallX, groundY + 17, baseX, groundY + 17, changeColor);
    drawLabel('b', (wallX + baseX) / 2, groundY + 21, changeColor, 20, CENTER, TOP);
  }

  // Step 3: the constant gets a number
  if (currentStep >= 3) {
    let midX = (wallX + baseX) / 2;
    let midY = (topY + groundY) / 2;
    // offset the label along the ladder's outward normal (up and to the right)
    let nx = h / ladderLength;
    let ny = -b / ladderLength;
    drawLabel('L = 10 ft', midX + nx * 12, midY + ny * 12 - 2, constantColor, 16, LEFT, BOTTOM);
  }

  // Step 4: rate arrows show direction of change
  if (currentStep >= 4) {
    // top of the ladder slides DOWN: h is shrinking
    drawArrow(wallX + 12, topY - 40, wallX + 12, topY - 5, rateColor);
    drawLabel('dh/dt < 0', wallX + 22, topY - 24, rateColor, 15, LEFT, CENTER);

    // base of the ladder slides RIGHT: b is growing
    drawArrow(baseX + 7, groundY - 11, baseX + 44, groundY - 11, rateColor);
    textSize(15);
    textStyle(BOLD);
    let labelWidth = textWidth('db/dt > 0');
    let labelX = min(baseX + 7, x0 + pw - labelWidth - 6);
    drawLabel('db/dt > 0', labelX, groundY - 22, rateColor, 15, LEFT, BOTTOM);
  }

  // Bottom lines: current values, then the relating equation
  let cx = x0 + pw / 2;
  let short = pw < 300;
  if (currentStep >= 2) {
    let parts = short ?
      [{ t: 'b=' + b.toFixed(1) + '  h=' + h.toFixed(1), c: changeColor }] :
      [{ t: 'b = ' + b.toFixed(1) + ' ft   h = ' + h.toFixed(1) + ' ft', c: changeColor }];
    if (currentStep >= 3) {
      parts.push({ t: short ? '  L=10' : '   L = 10 ft', c: constantColor });
    }
    drawColoredLine(parts, cx, panelTop + 287, short ? 13 : 15);
  }
  if (currentStep >= 5) {
    drawEquation('b² + h² = L²', cx, panelTop + 309);
  }
}

// ---------------------------------------------------------------
// Balloon example
// ---------------------------------------------------------------
function drawBalloonPanel(x0, pw) {
  drawPanelFrame(x0, pw, 'Balloon Problem');

  let t = timeSlider.value;
  let startVolume = (4 / 3) * Math.PI * pow(startRadius, 3);
  let volume = startVolume + volumeRate * t;                 // cubic cm
  let r = pow(3 * volume / (4 * Math.PI), 1 / 3);            // cm

  // Largest radius (t = 3) must fit inside the panel with room for arrows
  let maxVolume = startVolume + volumeRate * timeSlider.max;
  let maxRadius = pow(3 * maxVolume / (4 * Math.PI), 1 / 3);
  let maxRadiusPx = constrain(pw / 2 - 42, 30, 82);
  let rPx = r * maxRadiusPx / maxRadius;

  let cx = x0 + pw / 2;
  let cy = panelTop + 146;

  // String and knot
  noFill();
  stroke('gray');
  strokeWeight(1.5);
  bezier(cx, cy + rPx + 8, cx - 8, cy + rPx + 18, cx + 8, cy + rPx + 26, cx, cy + rPx + 36);
  fill('goldenrod');
  stroke('darkgoldenrod');
  strokeWeight(1);
  triangle(cx, cy + rPx - 1, cx - 6, cy + rPx + 9, cx + 6, cy + rPx + 9);

  // Balloon
  fill('khaki');
  stroke('darkgoldenrod');
  strokeWeight(2);
  circle(cx, cy, rPx * 2);
  // highlight
  noStroke();
  fill(255, 255, 255, 170);
  ellipse(cx - rPx * 0.4, cy - rPx * 0.45, rPx * 0.35, rPx * 0.22);

  // Step 2: variables for the quantities that change
  if (currentStep >= 2) {
    stroke(changeColor);
    strokeWeight(2);
    line(cx, cy, cx + rPx, cy);
    fill(changeColor);
    noStroke();
    circle(cx, cy, 6);
    drawLabel('r', cx + rPx / 2, cy - 3, changeColor, 20, CENTER, BOTTOM);
    drawLabel('V', cx - rPx * 0.35, cy + rPx * 0.45, changeColor, 20, CENTER, CENTER);
  }

  // Step 4: rate arrows point outward because r is growing
  if (currentStep >= 4) {
    let angles = [0, -45, -90, -135, 180];
    for (let i = 0; i < angles.length; i++) {
      let a = radians(angles[i]);
      drawArrow(cx + cos(a) * (rPx + 5), cy + sin(a) * (rPx + 5),
                cx + cos(a) * (rPx + 25), cy + sin(a) * (rPx + 25), rateColor);
    }
    // label beside the upper-right arrow
    let tipX = cx + cos(radians(-45)) * (rPx + 28);
    let tipY = cy + sin(radians(-45)) * (rPx + 28);
    textSize(15);
    textStyle(BOLD);
    let labelWidth = textWidth('dr/dt > 0');
    let labelX = min(tipX + 2, x0 + pw - labelWidth - 6);
    drawLabel('dr/dt > 0', labelX, tipY - 2, rateColor, 15, LEFT, BOTTOM);

    // air flowing in at the knot
    drawArrow(cx + 12, cy + rPx + 36, cx + 12, cy + rPx + 14, rateColor);
    drawLabel('dV/dt > 0', cx + 22, cy + rPx + 26, rateColor, 15, LEFT, CENTER);
  }

  // Bottom lines: current values, then the relating equation
  let short = pw < 300;
  if (currentStep >= 2) {
    let parts = short ?
      [{ t: 'r=' + r.toFixed(1) + '  V=' + volume.toFixed(0), c: changeColor }] :
      [{ t: 'r = ' + r.toFixed(1) + ' cm   V = ' + volume.toFixed(0) + ' cm³', c: changeColor }];
    drawColoredLine(parts, cx, panelTop + 287, short ? 13 : 15);
  }
  if (currentStep >= 5) {
    drawEquation('V = (4/3)πr³', cx, panelTop + 309);
  }
}

// ---------------------------------------------------------------
// Shared drawing helpers
// ---------------------------------------------------------------
function drawPanelFrame(x0, pw, heading) {
  fill('white');
  stroke('silver');
  strokeWeight(1);
  rect(x0, panelTop, pw, panelHeight, 10);

  fill('black');
  noStroke();
  textAlign(CENTER, TOP);
  textStyle(BOLD);
  textSize(16);
  text(heading, x0 + pw / 2, panelTop + 8);
  textStyle(NORMAL);
}

// Bold colored label
function drawLabel(str, x, y, col, size, hAlign, vAlign) {
  fill(col);
  noStroke();
  textStyle(BOLD);
  textSize(size);
  textAlign(hAlign, vAlign);
  text(str, x, y);
  textStyle(NORMAL);
}

// Dimension line with end ticks
function drawDimension(x1, y1, x2, y2, col) {
  stroke(col);
  strokeWeight(2);
  line(x1, y1, x2, y2);
  if (abs(x2 - x1) < abs(y2 - y1)) {
    // vertical dimension: horizontal ticks
    line(x1 - 5, y1, x1 + 5, y1);
    line(x2 - 5, y2, x2 + 5, y2);
  } else {
    // horizontal dimension: vertical ticks
    line(x1, y1 - 5, x1, y1 + 5);
    line(x2, y2 - 5, x2, y2 + 5);
  }
}

// Arrow from (x1, y1) to (x2, y2)
function drawArrow(x1, y1, x2, y2, col) {
  let angle = atan2(y2 - y1, x2 - x1);
  let headSize = 10;
  stroke(col);
  strokeWeight(3);
  line(x1, y1, x2 - cos(angle) * 4, y2 - sin(angle) * 4);
  fill(col);
  noStroke();
  triangle(x2, y2,
           x2 - headSize * cos(angle - 0.45), y2 - headSize * sin(angle - 0.45),
           x2 - headSize * cos(angle + 0.45), y2 - headSize * sin(angle + 0.45));
}

// One centered line of text made of differently colored parts
function drawColoredLine(parts, cx, y, size) {
  textSize(size);
  textStyle(BOLD);
  let total = 0;
  for (let i = 0; i < parts.length; i++) {
    total += textWidth(parts[i].t);
  }
  let x = cx - total / 2;
  noStroke();
  textAlign(LEFT, CENTER);
  for (let i = 0; i < parts.length; i++) {
    fill(parts[i].c);
    text(parts[i].t, x, y);
    x += textWidth(parts[i].t);
  }
  textStyle(NORMAL);
}

// Relating equation in a pale box
function drawEquation(str, cx, y) {
  textSize(17);
  textStyle(BOLD);
  let w = textWidth(str) + 24;
  fill('lavender');
  stroke(equationColor);
  strokeWeight(1);
  rect(cx - w / 2, y - 12, w, 24, 6);
  fill(equationColor);
  noStroke();
  textAlign(CENTER, CENTER);
  text(str, cx, y + 1);
  textStyle(NORMAL);
}

// Explanation callout: what to label in this step and why
function drawCallout() {
  let x = margin;
  let w = canvasWidth - 2 * margin;
  fill('lightyellow');
  stroke('goldenrod');
  strokeWeight(1);
  rect(x, calloutTop, w, calloutHeight, 10);

  let narrow = canvasWidth < 500;
  fill('black');
  noStroke();
  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  textSize(narrow ? 13 : 16);
  textLeading(narrow ? 16 : 21);
  text(stepCallouts[currentStep - 1], x + 12, calloutTop + 9, w - 24, calloutHeight - 12);
}

// ---------------------------------------------------------------
// Controls (drawn on the canvas)
// ---------------------------------------------------------------
function drawControls() {
  drawButton(startOverButton, currentStep > 1);
  drawButton(prevButton, currentStep > 1);
  drawButton(nextButton, currentStep < totalSteps);

  // Color legend to the right of the buttons when there is room
  if (canvasWidth >= 640) {
    let y = drawHeight + 23;
    let x = 290;
    x = drawLegendItem(x, y, changeColor, 'changes');
    x = drawLegendItem(x, y, constantColor, 'constant');
    x = drawLegendItem(x, y, rateColor, 'rate');
    x = drawLegendItem(x, y, equationColor, 'equation');
  }

  // Time slider
  let s = timeSlider;
  fill('black');
  noStroke();
  textStyle(NORMAL);
  textAlign(LEFT, CENTER);
  textSize(defaultTextSize);
  text('Time: ' + s.value.toFixed(1) + ' sec', 10, s.y + 10);

  fill('gainsboro');
  stroke('darkgray');
  strokeWeight(1);
  rect(s.x, s.y + 5, s.w, 10, 5);

  let fillWidth = map(s.value, s.min, s.max, 0, s.w);
  fill('steelblue');
  noStroke();
  rect(s.x, s.y + 5, fillWidth, 10, 5);

  fill(s.dragging ? 'royalblue' : 'dodgerblue');
  stroke('dimgray');
  strokeWeight(1);
  circle(s.x + fillWidth, s.y + 10, 18);
}

function drawButton(btn, enabled) {
  fill(enabled ? 'steelblue' : 'gainsboro');
  stroke(enabled ? 'midnightblue' : 'silver');
  strokeWeight(1);
  rect(btn.x, btn.y, btn.w, btn.h, 5);

  fill(enabled ? 'white' : 'gray');
  noStroke();
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);
  textSize(15);
  text(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
}

function drawLegendItem(x, y, col, label) {
  fill(col);
  noStroke();
  rect(x, y - 6, 12, 12, 2);
  fill('black');
  textStyle(NORMAL);
  textAlign(LEFT, CENTER);
  textSize(14);
  text(label, x + 17, y);
  return x + 17 + textWidth(label) + 16;
}

function mousePressed() {
  if (isOverButton(startOverButton)) {
    currentStep = 1;
  } else if (isOverButton(prevButton)) {
    currentStep = max(1, currentStep - 1);
  } else if (isOverButton(nextButton)) {
    currentStep = min(totalSteps, currentStep + 1);
  } else if (isOverSlider(timeSlider)) {
    timeSlider.dragging = true;
    updateSliderValue(timeSlider);
  }
}

function mouseDragged() {
  if (timeSlider.dragging) {
    updateSliderValue(timeSlider);
  }
}

function mouseReleased() {
  timeSlider.dragging = false;
}

function isOverButton(btn) {
  return mouseX >= btn.x && mouseX <= btn.x + btn.w &&
         mouseY >= btn.y && mouseY <= btn.y + btn.h;
}

function isOverSlider(slider) {
  return mouseX >= slider.x - 10 && mouseX <= slider.x + slider.w + 10 &&
         mouseY >= slider.y && mouseY <= slider.y + 20;
}

function updateSliderValue(slider) {
  let newValue = map(mouseX, slider.x, slider.x + slider.w, slider.min, slider.max);
  // snap to tenths of a second
  slider.value = constrain(round(newValue * 10) / 10, slider.min, slider.max);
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
