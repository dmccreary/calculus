// dy vs Delta y Comparison MicroSim
// CANVAS_HEIGHT: 585
// Compares the differential dy (rise along the tangent line) with the actual
// change Delta y (rise along the curve) for the same step dx.
// Learning Objective: Differentiate between the actual change Delta y (along the
// curve) and the differential dy (along the tangent line).
// Bloom Level: Analyze (L4), Verb: differentiate

// Canvas dimensions - responsive width
let canvasWidth = 700;
let drawHeight = 470;
let controlHeight = 115;
let canvasHeight = drawHeight + controlHeight;
let margin = 10;
let defaultTextSize = 16;

// Layout of the drawing region
let plotLeft = 46;        // x pixel of the y-axis
let plotTop = 46;         // top of the chart (below the title)
let plotBottom = 310;     // y pixel of the x-axis
let panelTop = 350;       // top of the comparison panel
let panelHeight = 112;    // height of the comparison panel

// The two curves students can compare
const curves = [
  {
    label: 'f(x) = x²',
    f: function (x) { return x * x; },
    df: function (x) { return 2 * x; },
    yMax: 9.6,
    yTicks: [0, 2, 4, 6, 8],
    concavity: 'up'
  },
  {
    label: 'f(x) = √x',
    f: function (x) { return Math.sqrt(x); },
    df: function (x) { return 0.5 / Math.sqrt(x); },
    yMax: 2.4,
    yTicks: [0, 0.5, 1, 1.5, 2],
    concavity: 'down'
  }
];
let curveIndex = 0;

// Colors: the curve and Delta y share a color, the tangent and dy share a color
let curveColor = 'mediumblue';
let tangentColor = 'darkorange';
let dyTextColor = 'chocolate';     // darker orange for readable text
let errorColor = 'purple';

// Canvas-based controls
let curveButtons = [
  { x: 0, y: 0, w: 100, h: 30, index: 0 },
  { x: 0, y: 0, w: 100, h: 30, index: 1 }
];
let xSlider = { x: 150, y: 0, w: 200, min: 0.5, max: 1.5, value: 1, step: 0.05, dragging: false };
let dxSlider = { x: 150, y: 0, w: 200, min: 0.05, max: 1.5, value: 1, step: 0.05, dragging: false };

function setup() {
  updateCanvasSize();
  const canvas = createCanvas(canvasWidth, canvasHeight);
  canvas.parent(document.querySelector('main'));
  updateControlBounds();

  describe('Graph of a curve with its tangent line at the point x. A step dx to the right produces two vertical rises: dy along the tangent line and Delta y along the curve. The gap between them is the error. Sliders change the point x and the step dx, and buttons switch between a concave up curve and a concave down curve.', LABEL);
}

function updateControlBounds() {
  curveButtons[0].x = 70;
  curveButtons[0].y = drawHeight + 8;
  curveButtons[1].x = 178;
  curveButtons[1].y = drawHeight + 8;

  xSlider.x = 150;
  xSlider.y = drawHeight + 48;
  xSlider.w = max(60, canvasWidth - xSlider.x - 25);

  dxSlider.x = 150;
  dxSlider.y = drawHeight + 83;
  dxSlider.w = max(60, canvasWidth - dxSlider.x - 25);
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

  // Current model values
  let fn = curves[curveIndex];
  let x = xSlider.value;
  let dx = dxSlider.value;
  let slope = fn.df(x);
  let y0 = fn.f(x);
  let dy = slope * dx;                       // rise along the tangent line
  let deltaY = fn.f(x + dx) - y0;         // actual rise along the curve
  let error = deltaY - dy;

  drawPlot(fn, x, dx, y0, dy, deltaY);

  // Title (drawn after the plot so nothing covers it)
  fill('black');
  noStroke();
  textStyle(NORMAL);
  textAlign(CENTER, TOP);
  textSize(canvasWidth < 500 ? 18 : 22);
  text('dy vs Δy: Tangent Rise vs Actual Rise', canvasWidth / 2, 8);

  drawComparisonPanel(fn, x, dx, slope, y0, dy, deltaY, error);
  drawControls(x, dx);
}

// ---------------------------------------------------------------
// Graph of the curve, the tangent line and the three vertical segments
// ---------------------------------------------------------------
function drawPlot(fn, x, dx, y0, dy, deltaY) {
  let plotRight = canvasWidth - 20;
  let plotWidth = plotRight - plotLeft;
  // Leave room to the right of x + dx for the dy, Delta y and error brackets
  let xMax = max(3.4, 3.0 * plotWidth / (plotWidth - 112));
  let yMax = fn.yMax;

  function toPx(xv) { return plotLeft + xv / xMax * plotWidth; }
  function toPy(yv) { return plotBottom - yv / yMax * (plotBottom - plotTop); }

  // Chart background
  fill('white');
  stroke('silver');
  strokeWeight(1);
  rect(plotLeft, plotTop, plotWidth, plotBottom - plotTop);

  // Horizontal grid lines and y tick labels
  textSize(12);
  textAlign(RIGHT, CENTER);
  for (let i = 0; i < fn.yTicks.length; i++) {
    let ty = toPy(fn.yTicks[i]);
    stroke('gainsboro');
    strokeWeight(1);
    line(plotLeft, ty, plotRight, ty);
    fill('dimgray');
    noStroke();
    text(fn.yTicks[i], plotLeft - 6, ty);
  }
  // x tick labels
  textAlign(CENTER, TOP);
  for (let i = 0; i <= floor(xMax); i++) {
    stroke('gray');
    strokeWeight(1);
    line(toPx(i), plotBottom, toPx(i), plotBottom + 4);
    fill('dimgray');
    noStroke();
    text(i, toPx(i), plotBottom + 5);
  }

  // Axes
  stroke('black');
  strokeWeight(2);
  line(plotLeft, plotBottom, plotRight, plotBottom);
  line(plotLeft, plotTop, plotLeft, plotBottom);

  // Key pixel positions
  let pX = toPx(x);
  let sX = toPx(x + dx);
  let pY = toPy(y0);               // level of the starting point
  let rY = toPy(y0 + dy);          // top of dy (on the tangent line)
  let qY = toPy(y0 + deltaY);      // top of Delta y (on the curve)

  // Sliver between the curve and the tangent line: this is the error region
  let sliver = color(errorColor);
  sliver.setAlpha(45);
  fill(sliver);
  noStroke();
  beginShape();
  let steps = 30;
  for (let i = 0; i <= steps; i++) {
    let xv = x + dx * i / steps;
    vertex(toPx(xv), toPy(fn.f(xv)));
  }
  vertex(sX, rY);
  vertex(pX, pY);
  endShape(CLOSE);

  // Vertical guides down to the x-axis
  stroke('darkgray');
  strokeWeight(1);
  drawingContext.setLineDash([4, 4]);
  line(pX, pY, pX, plotBottom);
  line(sX, min(rY, qY), sX, plotBottom);
  // run dx from the starting point
  line(pX, pY, sX, pY);
  // leaders from the three levels out to the brackets
  line(sX, pY, sX + 46, pY);
  line(sX, rY, sX + 80, rY);
  line(sX, qY, sX + 80, qY);
  drawingContext.setLineDash([]);

  // Curve: solid everywhere except behind the brackets, where it is faint
  let bracketEndX = min(xMax, x + dx + 125 / plotWidth * xMax);
  drawCurve(fn, 0, x + dx, toPx, toPy, yMax, 255);
  drawCurve(fn, x + dx, bracketEndX, toPx, toPy, yMax, 70);
  drawCurve(fn, bracketEndX, xMax, toPx, toPy, yMax, 255);

  // Tangent line: solid up to x + dx, faint beyond it
  let slope = fn.df(x);
  let leftX = max(0, x - 0.7);
  if (y0 + slope * (leftX - x) < 0) {
    leftX = x - y0 / slope;       // stop at the x-axis
  }
  let tangent = color(tangentColor);
  stroke(tangent);
  strokeWeight(2.5);
  line(toPx(leftX), toPy(y0 + slope * (leftX - x)), sX, rY);
  let rightX = min(xMax, x + dx + 0.45);
  if (y0 + slope * (rightX - x) > yMax) {
    rightX = x + (yMax - y0) / slope;
  }
  tangent.setAlpha(70);
  stroke(tangent);
  line(sX, rY, toPx(rightX), toPy(y0 + slope * (rightX - x)));

  // Brackets for dy, Delta y and the error
  drawBracket(sX + 12, pY, rY, tangentColor);
  drawBracket(sX + 46, pY, qY, curveColor);
  drawBracket(sX + 80, rY, qY, errorColor);
  drawTag('dy', sX + 18, (pY + rY) / 2, dyTextColor, 16);
  drawTag('Δy', sX + 52, (pY + qY) / 2, curveColor, 16);
  drawTag(canvasWidth < 500 ? 'err' : 'error', sX + 86, (rY + qY) / 2, errorColor, 14);

  // Points
  stroke('white');
  strokeWeight(1);
  fill('black');
  circle(pX, pY, 10);
  fill(tangentColor);
  circle(sX, rY, 9);
  fill(curveColor);
  circle(sX, qY, 9);

  // Label for the starting point (upper left of the point is always clear)
  textSize(15);
  textStyle(BOLD);
  let pointLabel = '(x, f(x))';
  if (pX - 8 - textWidth(pointLabel) < plotLeft + 4) pointLabel = 'P';
  drawTag(pointLabel, pX - 8 - textWidth(pointLabel), pY - 14, 'black', 15);

  // Run label under the dashed run, when there is room above the axis
  let runPixels = sX - pX;
  if (plotBottom - pY >= 26 && runPixels >= 30) {
    drawTag('dx', (pX + sX) / 2 - 9, pY + 13, 'black', 15);
  }

  // Labels on the x-axis for x and x + dx
  fill('black');
  noStroke();
  textStyle(BOLD);
  textSize(15);
  let axisLabelY = plotBottom + 20;
  if (runPixels > 70) {
    textAlign(CENTER, TOP);
    text('x', pX, axisLabelY);
    text('x + dx', sX, axisLabelY);
  } else {
    textAlign(RIGHT, TOP);
    text('x', pX - 2, axisLabelY);
    textAlign(LEFT, TOP);
    text('x + dx', sX + 2, axisLabelY);
  }
  textStyle(NORMAL);

  // Legend in the upper left of the chart
  let legendX = plotLeft + 12;
  let legendY = plotTop + 14;
  stroke(curveColor);
  strokeWeight(3);
  line(legendX, legendY, legendX + 24, legendY);
  stroke(tangentColor);
  strokeWeight(2.5);
  line(legendX, legendY + 20, legendX + 24, legendY + 20);
  noStroke();
  textAlign(LEFT, CENTER);
  textSize(14);
  fill(curveColor);
  text('curve ' + fn.label, legendX + 30, legendY);
  fill(dyTextColor);
  text('tangent line at x', legendX + 30, legendY + 20);
}

// Draw the curve between two x values with the given opacity
function drawCurve(fn, xFrom, xTo, toPx, toPy, yMax, alpha) {
  let c = color(curveColor);
  c.setAlpha(alpha);
  stroke(c);
  strokeWeight(3);
  noFill();
  beginShape();
  let steps = 80;
  for (let i = 0; i <= steps; i++) {
    let xv = xFrom + (xTo - xFrom) * i / steps;
    let yv = fn.f(xv);
    if (yv > yMax) break;
    vertex(toPx(xv), toPy(yv));
  }
  endShape();
}

// Thick vertical segment with end caps
function drawBracket(xPix, y1, y2, col) {
  stroke(col);
  strokeWeight(4);
  line(xPix, y1, xPix, y2);
  strokeWeight(2);
  line(xPix - 5, y1, xPix + 5, y1);
  line(xPix - 5, y2, xPix + 5, y2);
}

// Bold label on a white backing so it stays readable over lines
function drawTag(str, x, y, col, size) {
  textSize(size);
  textStyle(BOLD);
  let w = textWidth(str);
  noStroke();
  fill(255, 255, 255, 215);
  rect(x - 2, y - size / 2 - 2, w + 4, size + 4, 3);
  fill(col);
  textAlign(LEFT, CENTER);
  text(str, x, y);
  textStyle(NORMAL);
}

// ---------------------------------------------------------------
// Comparison panel: the two calculations side by side
// ---------------------------------------------------------------
function drawComparisonPanel(fn, x, dx, slope, y0, dy, deltaY, error) {
  let narrow = canvasWidth < 620;
  let px = margin;
  let pw = canvasWidth - 2 * margin;

  fill('white');
  stroke('silver');
  strokeWeight(1);
  rect(px, panelTop, pw, panelHeight, 10);

  let size = narrow ? 13 : 16;
  let rowHeight = narrow ? 19 : 22;
  let tx = px + 12;
  let ty = panelTop + 8 + rowHeight / 2;

  let dyLine = 'dy = f′(x)·dx = (' + slope.toFixed(2) + ')(' + dx.toFixed(2) + ') = ' + dy.toFixed(3);
  let deltaLine = 'Δy = f(x + dx) − f(x) = ' + fn.f(x + dx).toFixed(3) + ' − ' + y0.toFixed(3) + ' = ' + deltaY.toFixed(3);
  let percent = abs(deltaY) > 1e-9 ? abs(error / deltaY) * 100 : 0;
  let errorLine = 'error = Δy − dy = ' + error.toFixed(3) + '   (' + percent.toFixed(1) + '% of Δy)';

  drawPanelRow(dyLine, narrow ? '' : 'rise along the tangent line', tx, ty, dyTextColor, size, px + pw - 12);
  drawPanelRow(deltaLine, narrow ? '' : 'actual rise along the curve', tx, ty + rowHeight, curveColor, size, px + pw - 12);
  drawPanelRow(errorLine, '', tx, ty + 2 * rowHeight, errorColor, size, px + pw - 12);

  // What the comparison means
  let insight;
  if (percent < 3) {
    insight = 'For a step this small, Δy ≈ dy: the tangent line is an excellent stand-in for the curve.';
  } else if (fn.concavity === 'up') {
    insight = 'Concave up: the tangent line runs below the curve, so dy underestimates Δy. Shrink dx to close the gap.';
  } else {
    insight = 'Concave down: the tangent line runs above the curve, so dy overestimates Δy. Shrink dx to close the gap.';
  }
  fill('black');
  noStroke();
  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  textSize(narrow ? 13 : 15);
  textLeading(narrow ? 15 : 18);
  text(insight, tx, panelTop + 8 + 3 * rowHeight + 2, pw - 24);
}

function drawPanelRow(str, note, x, y, col, size, rightEdge) {
  fill(col);
  noStroke();
  textStyle(BOLD);
  textSize(size);
  textAlign(LEFT, CENTER);
  text(str, x, y);
  let w = textWidth(str);
  textStyle(NORMAL);
  if (note !== '') {
    textSize(14);
    if (x + w + 16 + textWidth(note) <= rightEdge) {
      fill('dimgray');
      textAlign(RIGHT, CENTER);
      text(note, rightEdge, y);
    }
  }
}

// ---------------------------------------------------------------
// Controls (drawn on the canvas)
// ---------------------------------------------------------------
function drawControls(x, dx) {
  fill('black');
  noStroke();
  textStyle(NORMAL);
  textAlign(LEFT, CENTER);
  textSize(defaultTextSize);
  text('Curve:', 10, drawHeight + 23);

  for (let i = 0; i < curveButtons.length; i++) {
    let btn = curveButtons[i];
    let selected = curveIndex === btn.index;
    fill(selected ? 'steelblue' : 'white');
    stroke('steelblue');
    strokeWeight(selected ? 2 : 1);
    rect(btn.x, btn.y, btn.w, btn.h, 5);
    fill(selected ? 'white' : 'midnightblue');
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(15);
    text(curves[btn.index].label, btn.x + btn.w / 2, btn.y + btn.h / 2);
  }

  drawSlider(xSlider, 'Point x: ' + x.toFixed(2));
  drawSlider(dxSlider, 'Step dx: ' + dx.toFixed(2));
}

function drawSlider(s, label) {
  fill('black');
  noStroke();
  textStyle(NORMAL);
  textAlign(LEFT, CENTER);
  textSize(defaultTextSize);
  text(label, 10, s.y + 10);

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

function mousePressed() {
  for (let i = 0; i < curveButtons.length; i++) {
    if (isOverButton(curveButtons[i])) {
      curveIndex = curveButtons[i].index;
      return;
    }
  }
  if (isOverSlider(xSlider)) {
    xSlider.dragging = true;
    updateSliderValue(xSlider);
  } else if (isOverSlider(dxSlider)) {
    dxSlider.dragging = true;
    updateSliderValue(dxSlider);
  }
}

function mouseDragged() {
  if (xSlider.dragging) updateSliderValue(xSlider);
  if (dxSlider.dragging) updateSliderValue(dxSlider);
}

function mouseReleased() {
  xSlider.dragging = false;
  dxSlider.dragging = false;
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
  newValue = round(newValue / slider.step) * slider.step;
  slider.value = constrain(newValue, slider.min, slider.max);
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
