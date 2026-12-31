import logo from "@/assets/logo.png";

/** x, y, z, red, green, blue and brightness. */
export const VALUES_PER_STAR = 7;

const PIXEL_CHANNELS = 4;
const MIN_ALPHA = 140;
const THICKNESS = 0.045;

/** How far a star strays from its pixel, so the edges look like dust. */
const STRAY = 0.007;

/** From -1 to 1, and mostly near 0. */
function randomNearZero() {
  return Math.random() + Math.random() - 1;
}

async function readLogo() {
  const image = new Image();
  image.src = logo.src;
  await image.decode();

  const { naturalWidth: width, naturalHeight: height } = image;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("The logo couldn't be read");
  }

  context.drawImage(image, 0, 0);

  return context.getImageData(0, 0, width, height);
}

/** Where each solid pixel starts in the image's data. */
function findSolidPixels({ data }: ImageData) {
  const pixels: number[] = [];

  for (let start = 0; start < data.length; start += PIXEL_CHANNELS) {
    if (data[start + PIXEL_CHANNELS - 1] > MIN_ALPHA) {
      pixels.push(start);
    }
  }

  return pixels;
}

function createStar({ data, width, height }: ImageData, start: number) {
  const pixel = start / PIXEL_CHANNELS;
  const column = pixel % width;
  const row = Math.floor(pixel / width);

  return [
    (column + Math.random()) / width - 0.5 + randomNearZero() * STRAY,
    0.5 - (row + Math.random()) / height + randomNearZero() * STRAY,
    randomNearZero() * THICKNESS,
    data[start] / 255,
    data[start + 1] / 255,
    data[start + 2] / 255,
    Math.random(),
  ];
}

/** Scatters stars over the logo, each in the colour of the pixel it's on. */
export async function createStars(count: number) {
  const image = await readLogo();
  const pixels = findSolidPixels(image);
  const stars = new Float32Array(count * VALUES_PER_STAR);

  for (let index = 0; index < count; index++) {
    const start = pixels[Math.floor(Math.random() * pixels.length)];

    stars.set(createStar(image, start), index * VALUES_PER_STAR);
  }

  return stars;
}
