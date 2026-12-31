/** What a point is made of. The place is in pixels, from the middle of the screen. */
export const ATTRIBUTES = [
  { name: "place", size: 2 },
  { name: "color", size: 3 },
  { name: "random", size: 1 },
  { name: "trail", size: 1 },
];

const VALUES_PER_POINT = 7;

/** Every speck has a point at its front and one at the end of its trail. */
const VALUES_PER_SPECK = VALUES_PER_POINT * 2;

const MAX_SPECKS = 80_000;
const PIXEL_CHANNELS = 4;
const MIN_ALPHA = 128;

function createContext(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { willReadFrequently: true });

  if (!context) {
    throw new Error("The text couldn't be drawn");
  }

  return context;
}

/** Letter by letter, so each one lands exactly where the page has it. */
function drawText(context: CanvasRenderingContext2D, node: Node) {
  const { parentElement, textContent } = node;

  if (!parentElement || !textContent) {
    return;
  }

  const { fontStyle, fontWeight, fontSize, fontFamily } =
    getComputedStyle(parentElement);
  const range = document.createRange();

  context.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;

  const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } =
    context.measureText("H");

  for (let index = 0; index < textContent.length; index++) {
    range.setStart(node, index);
    range.setEnd(node, index + 1);

    const { left, top, height } = range.getBoundingClientRect();
    const baseline = top + (height - ascent - descent) / 2 + ascent;

    context.fillText(textContent[index], left, baseline);
  }
}

function drawAllText(context: CanvasRenderingContext2D, element: Element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);

  while (walker.nextNode()) {
    drawText(context, walker.currentNode);
  }
}

function drawButton(context: CanvasRenderingContext2D, button: Element) {
  const { left, top, width, height } = button.getBoundingClientRect();
  const radius = parseFloat(getComputedStyle(button).borderRadius);

  context.fillStyle = getComputedStyle(button).backgroundColor;
  context.beginPath();
  context.roundRect(left, top, width, height, radius);
  context.fill();

  // The label is a hole in the button
  context.globalCompositeOperation = "destination-out";
  drawAllText(context, button);
  context.globalCompositeOperation = "source-over";
}

/** Draws the text and the button exactly where the page has them. */
function drawContent(texts: Element[], button: Element) {
  const { innerWidth: width, innerHeight: height } = window;
  const context = createContext(width, height);

  context.fillStyle = "white";

  for (const text of texts) {
    drawAllText(context, text);
  }

  drawButton(context, button);

  return context.getImageData(0, 0, width, height);
}

function findSolidPixels({ data }: ImageData) {
  const pixels: number[] = [];

  for (let start = 0; start < data.length; start += PIXEL_CHANNELS) {
    if (data[start + PIXEL_CHANNELS - 1] > MIN_ALPHA) {
      pixels.push(start);
    }
  }

  return pixels;
}

function createSpeck({ data, width, height }: ImageData, start: number) {
  const pixel = start / PIXEL_CHANNELS;
  const values = [
    (pixel % width) + Math.random() - width / 2,
    height / 2 - Math.floor(pixel / width) - Math.random(),
    data[start] / 255,
    data[start + 1] / 255,
    data[start + 2] / 255,
    Math.random(),
  ];

  return [...values, 0, ...values, 1];
}

/** Turns the text and the button into specks, spread evenly over their pixels. */
export function createSpecks(texts: Element[], button: Element) {
  const image = drawContent(texts, button);
  const pixels = findSolidPixels(image);
  const count = Math.min(pixels.length, MAX_SPECKS);
  const specks = new Float32Array(count * VALUES_PER_SPECK);

  for (let index = 0; index < count; index++) {
    const start = pixels[Math.floor((index / count) * pixels.length)];

    specks.set(createSpeck(image, start), index * VALUES_PER_SPECK);
  }

  return { points: specks, pointCount: count * 2 };
}
