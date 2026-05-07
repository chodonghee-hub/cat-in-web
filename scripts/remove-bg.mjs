import { Jimp, intToRGBA, rgbaToInt } from 'jimp';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATS_DIR = path.resolve(__dirname, '../public/assets/cats');
const FILES = ['calico_sprite.png', 'calico_cat.png', 'gray_cat.png', 'black_cat.png', 'calico_pickup.png'];
const TOLERANCE = 40;

async function removeBg(filePath) {
  const img = await Jimp.read(filePath);
  const w = img.bitmap.width;
  const h = img.bitmap.height;
  const data = img.bitmap.data; // raw RGBA Buffer

  // Sample background color from top-left corner
  const bgR = data[0], bgG = data[1], bgB = data[2];

  function isBg(idx) {
    return (
      data[idx + 3] > 0 &&
      Math.abs(data[idx] - bgR) + Math.abs(data[idx + 1] - bgG) + Math.abs(data[idx + 2] - bgB) < TOLERANCE
    );
  }

  // BFS flood fill from all four edges
  const visited = new Uint8Array(w * h);
  const queue = [];

  function enqueue(x, y) {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const flat = y * w + x;
    if (visited[flat]) return;
    const idx = flat * 4;
    if (!isBg(idx)) return;
    visited[flat] = 1;
    queue.push(x, y);
  }

  for (let x = 0; x < w; x++) { enqueue(x, 0); enqueue(x, h - 1); }
  for (let y = 0; y < h; y++) { enqueue(0, y); enqueue(w - 1, y); }

  let head = 0;
  while (head < queue.length) {
    const x = queue[head++];
    const y = queue[head++];
    data[(y * w + x) * 4 + 3] = 0; // make transparent
    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  await img.write(filePath);
  console.log(`✓ ${path.basename(filePath)}`);
}

for (const file of FILES) {
  await removeBg(path.join(CATS_DIR, file));
}
