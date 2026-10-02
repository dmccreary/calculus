// Shadow Problem Similar Triangles MicroSim
// CANVAS_HEIGHT: 535
// A person walks away from a street lamp. The lamp, the person and the
// shadow tip form two similar right triangles that share the angle at the tip.
// Learning Objective: Explain how similar triangles arise in shadow problems
// and how to set up the proportion 15/(x + s) = 6/s.
// Bloom Level: Understand (L2), Verb: explain

// Canvas dimensions - responsive width
let canvasWidth = 700;
let drawHeight = 455;
let controlHeight = 80;
let canvasHeight = drawHeight + controlHeight;
let margin = 10;
let defaultTextSize = 16;

// Layout of the drawing region
let groundY = 290;        // y of the street
let originX = 60;         // x of the lamp post
let panelTop = 42;        // top of the proportion panel
let panelHeight = 112;    // height of the proportion panel
let calloutTop = 373;     // top of the explanation callout
let calloutHeight = 72;   // height of the explanation callout

// Problem data (matches the chapter example)
const lampHeight = 15;    // feet
const personHeight = 6;   // feet
const maxDistance = 21;   // largest x on the slider (feet)

// Which triangle is highlighted: 'big', 'small' or 'both'
let highlightMode = 'both';

// Colors
let bigColor = 'royalblue';      // big triangle: lamp post to shadow tip
let smallColor = 'darkorange';   // small triangle: person to shadow tip
let angleColor = 'purple';       // matching angle marks

const calloutText = {
  both: 'Both triangles have a right angle at the ground, and they share the angle at the shadow tip. Same angles means same shape, so the triangles are similar.',
  big: 'Big triangle: the lamp post is the height (15 ft). The base runs from the lamp all the way to the shadow tip, so it is x + s, not just x.',
  small: 'Small triangle: the person is the height (6 ft). The base is only the shadow, s. The light ray over the head is the slanted side of both triangles.'
};

// Canvas-based controls
let bigButton = { x: 0, y: 0, w: 105, h: 30, label: 'Big Triangle', mode: 'big' };
let smallButton = { x: 0, y: 0, w: 120, h: 30, label: 'Small Triangle', mode: 'small' };
let bothButton = { x: 0, y: 0, w: 60, h: 30, label: 'Both', mode: 'both' };
let distanceSlider = { x: 190, y: 0, w: 200, min: 6, max: maxDistance, value: 12, dragging: false };

function setup() {
  updateCanvasSize();
  const canvas = createCanvas(canvasWidth, canvasHeight);
  canvas.parent(document.querySelector('main'));
  updateControlBounds();

  describe('Shadow problem: a 6 foot person stands x feet from a 15 foot street lamp and casts a shadow of length s. A big triangle from the lamp to the shadow tip and a small triangle from the person to the shadow tip are highlighted as similar triangles, with the proportion 15 over x plus s equals 6 over s. A slider moves the person.', LABEL);
}

function updateControlBounds() {
  let narrow = canvasWidth < 480;
  let x = narrow ? 10 : 92;
  let y = drawHeight + 8;
  bigButton.x = x;
  bigButton.y = y;
  smallButton.x = bigButton.x + bigButton.w + 8;
  smallButton.y = y;
  bothButton.x = smallButton.x + smallButton.w + 8;
  bothButton.y = y;

  distanceSlider.x = 190;
  distanceSlider.y = drawHeight + 48;
  distanceSlider.w = max(60, canvasWidth - distanceSlider.x - 25);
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

  // Model: similar triangles give 15/(x + s) = 6/s, so s = (2/3) x
  let x = distanceSlider.value;
  let s = personHeight * x / (lampHeight - personHeight);

  // Title
  fill('black');
  noStroke();
  textStyle(NORMAL);
  textAlign(CENTER, TOP);
  textSize(canvasWidth < 500 ? 18 : 22);
  text('Shadow Problem: Similar Triangles', canvasWidth / 2, 8);

  drawScene(x, s);
  drawProportionPanel(x, s);
  drawCallout();
  drawControls(x);
}

// ---------------------------------------------------------------
// Street scene with the two triangles
// ---------------------------------------------------------------
function drawScene(x, s) {
  // Same scale horizontally and vertically so the angles are true
  let farthestTip = maxDistance + personHeight * maxDistance / (lampHeight - personHeight);
  let pxPerFoot = min(15, (canvasWidth - originX - 90) / farthestTip);

  let lampTopY = groundY - lampHeight * pxPerFoot;
  let personX = originX + x * pxPerFoot;
  let headY = groundY - personHeight * pxPerFoot;
  let tipX = originX + (x + s) * pxPerFoot;
  let showBig = highlightMode !== 'small';
  let showSmall = highlightMode !== 'big';

  // Street
  fill('gainsboro');
  stroke('darkgray');
  strokeWeight(1);
  rect(margin, groundY, canvasWidth - 2 * margin, 8);

  // Triangle fills
  noStroke();
  if (showBig) {
    let c = color(bigColor);
    c.setAlpha(highlightMode === 'big' ? 90 : 45);
    fill(c);
    triangle(originX, groundY, originX, lampTopY, tipX, groundY);
  }
  if (showSmall) {
    let c = color(smallColor);
    c.setAlpha(highlightMode === 'small' ? 130 : 90);
    fill(c);
    triangle(personX, groundY, personX, headY, tipX, groundY);
  }

  // Light ray from the lamp over the head to the shadow tip
  stroke('goldenrod');
  strokeWeight(2);
  drawingContext.setLineDash([7, 5]);
  line(originX, lampTopY, tipX, groundY);
  drawingContext.setLineDash([]);

  // Shadow on the ground
  stroke('dimgray');
  strokeWeight(6);
  line(personX, groundY + 3, tipX, groundY + 3);

  // Lamp post and light
  stroke('dimgray');
  strokeWeight(5);
  line(originX, groundY, originX, lampTopY);
  noStroke();
  fill(255, 215, 0, 90);
  circle(originX, lampTopY, 30);
  fill('gold');
  stroke('darkgoldenrod');
  strokeWeight(1);
  circle(originX, lampTopY, 14);

  drawPerson(personX, headY, pxPerFoot);

  // Right-angle markers
  noFill();
  stroke('black');
  strokeWeight(1);
  if (showBig) rect(originX, groundY - 10, 10, 10);
  if (showSmall) rect(personX, groundY - 10, 10, 10);

  // Matching angle marks
  let theta = atan2(lampHeight, x + s);   // angle at the shadow tip
  noFill();
  stroke(angleColor);
  strokeWeight(2);
  // shared angle at the tip (single arc)
  arc(tipX, groundY, 44, 44, PI, PI + theta);
  // matching angles at the top of each triangle (double arc)
  if (showBig) {
    arc(originX, lampTopY, 44, 44, theta, HALF_PI);
    arc(originX, lampTopY, 54, 54, theta, HALF_PI);
  }
  if (showSmall) {
    arc(personX, headY, 44, 44, theta, HALF_PI);
    arc(personX, headY, 54, 54, theta, HALF_PI);
  }

  // Height labels
  let labelSize = canvasWidth < 500 ? 14 : 16;
  if (showBig) {
    drawLabel('15 ft', originX - 9, (groundY + lampTopY) / 2, bigColor, labelSize, RIGHT, CENTER);
  }
  if (showSmall) {
    drawLabel('6 ft', personX - 11, groundY - personHeight * pxPerFoot * 0.42, 'chocolate', labelSize, RIGHT, CENTER);
  }

  // Base labels under the street
  let dimY = groundY + 22;
  drawDimension(originX, dimY, personX, dimY, 'black');
  drawLabel('x', (originX + personX) / 2, dimY + 3, 'black', 18, CENTER, TOP);
  if (showSmall) {
    drawDimension(personX, dimY, tipX, dimY, 'chocolate');
    drawLabel('s', (personX + tipX) / 2, dimY + 3, 'chocolate', 18, CENTER, TOP);
  }
  if (showBig) {
    let dimY2 = groundY + 54;
    drawDimension(originX, dimY2, tipX, dimY2, bigColor);
    drawLabel('x + s', (originX + tipX) / 2, dimY2 + 3, bigColor, 18, CENTER, TOP);
  }

  // The shadow tip moves away from the lamp as the person walks
  drawArrow(tipX + 8, groundY - 12, tipX + 44, groundY - 12, 'crimson');
  drawLabel('tip moves', tipX + 10, groundY - 22, 'crimson', 14, LEFT, BOTTOM);
}

// Simple stick figure whose head top is exactly 6 ft high
function drawPerson(px, headY, pxPerFoot) {
  let headDiameter = 1.1 * pxPerFoot;
  let neckY = headY + headDiameter;
  let hipY = groundY - 2.6 * pxPerFoot;
  stroke('darkslategray');
  strokeWeight(3);
  line(px, neckY, px, hipY);                                       // body
  line(px, hipY, px - 0.7 * pxPerFoot, groundY);                   // legs
  line(px, hipY, px + 0.7 * pxPerFoot, groundY);
  line(px - 0.8 * pxPerFoot, neckY + 1.2 * pxPerFoot, px, neckY + 0.4 * pxPerFoot);  // arms
  line(px + 0.8 * pxPerFoot, neckY + 1.2 * pxPerFoot, px, neckY + 0.4 * pxPerFoot);
  fill('peachpuff');
  strokeWeight(2);
  circle(px, headY + headDiameter / 2, headDiameter);
}

// ---------------------------------------------------------------
// Proportion panel: height over base is the same in both triangles
// ---------------------------------------------------------------
function drawProportionPanel(x, s) {
  let w = min(320, canvasWidth - 2 * margin);
  let x0 = canvasWidth - margin - w;
  let cx = x0 + w / 2;

  fill(255, 255, 255, 235);
  stroke('silver');
  strokeWeight(1);
  rect(x0, panelTop, w, panelHeight, 10);

  fill('black');
  noStroke();
  textStyle(BOLD);
  textAlign(CENTER, TOP);
  textSize(14);
  text('height ÷ base is the same for both', cx, panelTop + 8);
  textStyle(NORMAL);

  // Symbols on the left, numbers on the right
  let fy = panelTop + 59;
  let ratio = personHeight / s;
  let items = [
    { type: 'frac', num: '15', den: 'x + s', col: bigColor, mode: 'big' },
    { type: 'text', t: '=' },
    { type: 'frac', num: '6', den: 's', col: 'chocolate', mode: 'small' },
    { type: 'gap', w: 18 },
    { type: 'frac', num: '15', den: (x + s).toFixed(1), col: bigColor, mode: 'big' },
    { type: 'text', t: '=' },
    { type: 'frac', num: '6', den: s.toFixed(1), col: 'chocolate', mode: 'small' },
    { type: 'text', t: '= ' + ratio.toFixed(2) }
  ];

  // measure, then draw centered
  textSize(18);
  textStyle(BOLD);
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    items[i].w = itemWidth(items[i]);
    total += items[i].w;
  }
  let xPos = cx - total / 2;
  for (let i = 0; i < items.length; i++) {
    let it = items[i];
    if (it.type === 'frac') {
      let dim = highlightMode !== 'both' && highlightMode !== it.mode;
      drawFraction(xPos + it.w / 2, fy, it.num, it.den, dim ? 'darkgray' : it.col, it.w - 10);
    } else if (it.type === 'text') {
      fill('black');
      noStroke();
      textStyle(BOLD);
      textSize(18);
      textAlign(CENTER, CENTER);
      text(it.t, xPos + it.w / 2, fy);
    }
    xPos += it.w;
  }
  textStyle(NORMAL);

  // Current values
  fill('black');
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(14);
  text('x = ' + x.toFixed(1) + ' ft    s = ' + s.toFixed(1) + ' ft    so s = (2/3)x', cx, panelTop + 99);
}

function itemWidth(it) {
  textSize(18);
  textStyle(BOLD);
  if (it.type === 'gap') return it.w;
  if (it.type === 'text') return textWidth(it.t) + 12;
  return max(textWidth(it.num), textWidth(it.den)) + 14;
}

// Stacked fraction centered at (cx, cy)
function drawFraction(cx, cy, num, den, col, barWidth) {
  fill(col);
  noStroke();
  textStyle(BOLD);
  textSize(18);
  textAlign(CENTER, BOTTOM);
  text(num, cx, cy - 3);
  textAlign(CENTER, TOP);
  text(den, cx, cy + 4);
  stroke(col);
  strokeWeight(2);
  line(cx - barWidth / 2, cy, cx + barWidth / 2, cy);
}

// ---------------------------------------------------------------
// Shared drawing helpers
// ---------------------------------------------------------------
function drawLabel(str, x, y, col, size, hAlign, vAlign) {
  fill(col);
  noStroke();
  textStyle(BOLD);
  textSize(size);
  textAlign(hAlign, vAlign);
  text(str, x, y);
  textStyle(NORMAL);
}

// Horizontal dimension line with end ticks
function drawDimension(x1, y1, x2, y2, col) {
  stroke(col);
  strokeWeight(2);
  line(x1, y1, x2, y2);
  line(x1, y1 - 5, x1, y1 + 5);
  line(x2, y2 - 5, x2, y2 + 5);
}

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
  text(calloutText[highlightMode], x + 12, calloutTop + 8, w - 24, calloutHeight - 10);
}

// ---------------------------------------------------------------
// Controls (drawn on the canvas)
// ---------------------------------------------------------------
function drawControls(x) {
  if (canvasWidth >= 480) {
    fill('black');
    noStroke();
    textStyle(NORMAL);
    textAlign(LEFT, CENTER);
    textSize(defaultTextSize);
    text('Highlight:', 10, drawHeight + 23);
  }
  drawModeButton(bigButton);
  drawModeButton(smallButton);
  drawModeButton(bothButton);

  // Distance slider
  let sl = distanceSlider;
  fill('black');
  noStroke();
  textStyle(NORMAL);
  textAlign(LEFT, CENTER);
  textSize(defaultTextSize);
  text('Distance x: ' + x.toFixed(1) + ' ft', 10, sl.y + 10);

  fill('gainsboro');
  stroke('darkgray');
  strokeWeight(1);
  rect(sl.x, sl.y + 5, sl.w, 10, 5);

  let fillWidth = map(sl.value, sl.min, sl.max, 0, sl.w);
  fill('steelblue');
  noStroke();
  rect(sl.x, sl.y + 5, fillWidth, 10, 5);

  fill(sl.dragging ? 'royalblue' : 'dodgerblue');
  stroke('dimgray');
  strokeWeight(1);
  circle(sl.x + fillWidth, sl.y + 10, 18);
}

function drawModeButton(btn) {
  let selected = highlightMode === btn.mode;
  fill(selected ? 'steelblue' : 'white');
  stroke('steelblue');
  strokeWeight(selected ? 2 : 1);
  rect(btn.x, btn.y, btn.w, btn.h, 5);

  fill(selected ? 'white' : 'midnightblue');
  noStroke();
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);
  textSize(15);
  text(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
}

function mousePressed() {
  if (isOverButton(bigButton)) {
    highlightMode = 'big';
  } else if (isOverButton(smallButton)) {
    highlightMode = 'small';
  } else if (isOverButton(bothButton)) {
    highlightMode = 'both';
  } else if (isOverSlider(distanceSlider)) {
    distanceSlider.dragging = true;
    updateSliderValue(distanceSlider);
  }
}

function mouseDragged() {
  if (distanceSlider.dragging) {
    updateSliderValue(distanceSlider);
  }
}

function mouseReleased() {
  distanceSlider.dragging = false;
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
  // snap to half feet
  slider.value = constrain(round(newValue * 2) / 2, slider.min, slider.max);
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
