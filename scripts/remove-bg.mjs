import { Jimp } from 'jimp';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATS_DIR = path.resolve(__dirname, '../public/assets/cats');
const TOLERANCE = 40;

const SPRITES = [
  { file: 'calico_run_sprite.png', cols: 4, rows: 2, totalFrames: 7, normalize: true },
  { file: 'calico_sprite.png',     cols: 4, rows: 2, totalFrames: 8, normalize: false },
  { file: 'calico_cat.png',        normalize: false },
  { file: 'gray_cat.png',          normalize: false },
  { file: 'black_cat.png',         normalize: false },
  { file: 'calico_pickup.png',     normalize: false },
  { file: 'calico_arrived.png',    normalize: false },
  { file: 'black_sprite.png',      normalize: false },
  { file: 'black_run_sprite.png',  normalize: false },
  { file: 'black_pickup.png',      normalize: false },
  { file: 'black_arrived.png',     normalize: false },
];

async function removeBg(filePath) {
  const img = await Jimp.read(filePath);
  const w = img.bitmap.width;
  const h = img.bitmap.height;
  const data = img.bitmap.data;

  // Corner pixel is already transparent → background already removed, skip
  if (data[3] === 0) {
    console.log(`✓ removeBg   ${path.basename(filePath)} (skip — already transparent)`);
    return;
  }

  const bgR = data[0], bgG = data[1], bgB = data[2];

  function isBg(idx) {
    return (
      data[idx + 3] > 0 &&
      Math.abs(data[idx] - bgR) + Math.abs(data[idx + 1] - bgG) + Math.abs(data[idx + 2] - bgB) < TOLERANCE
    );
  }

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
    data[(y * w + x) * 4 + 3] = 0;
    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  await img.write(filePath);
  console.log(`✓ removeBg   ${path.basename(filePath)}`);
}

// Centers each sprite frame using opacity-weighted center of mass.
// More robust than bounding-box center because tail / extended limbs
// have proportionally less influence on the result.
async function normalizeSprite(filePath, cols, rows, totalFrames) {
  const img = await Jimp.read(filePath);
  const w = img.bitmap.width;
  const h = img.bitmap.height;
  const data = img.bitmap.data;

  const cellW = Math.floor(w / cols);
  const cellH = Math.floor(h / rows);

  const outData = Buffer.alloc(w * h * 4, 0);

  let frameIdx = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (frameIdx >= totalFrames) break;
      frameIdx++;

      const cellX = col * cellW;
      const cellY = row * cellH;

      // Opacity-weighted center of mass within this cell
      let totalAlpha = 0, sumX = 0, sumY = 0;
      for (let cy = 0; cy < cellH; cy++) {
        for (let cx = 0; cx < cellW; cx++) {
          const alpha = data[((cellY + cy) * w + (cellX + cx)) * 4 + 3];
          if (alpha > 0) {
            totalAlpha += alpha;
            sumX += alpha * cx;
            sumY += alpha * cy;
          }
        }
      }

      if (totalAlpha === 0) continue;

      const comX = sumX / totalAlpha;
      const comY = sumY / totalAlpha;

      // Shift so center of mass lands at cell center
      const dx = Math.round(cellW / 2 - comX);
      const dy = Math.round(cellH / 2 - comY);

      for (let cy = 0; cy < cellH; cy++) {
        for (let cx = 0; cx < cellW; cx++) {
          const srcIdx = ((cellY + cy) * w + (cellX + cx)) * 4;
          if (data[srcIdx + 3] === 0) continue;
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= cellW || ny < 0 || ny >= cellH) continue;
          const dstIdx = ((cellY + ny) * w + (cellX + nx)) * 4;
          outData[dstIdx]     = data[srcIdx];
          outData[dstIdx + 1] = data[srcIdx + 1];
          outData[dstIdx + 2] = data[srcIdx + 2];
          outData[dstIdx + 3] = data[srcIdx + 3];
        }
      }
    }
  }

  outData.copy(img.bitmap.data);
  await img.write(filePath);
  console.log(`✓ normalize  ${path.basename(filePath)}`);
}

for (const { file, cols, rows, totalFrames, normalize } of SPRITES) {
  const filePath = path.join(CATS_DIR, file);
  await removeBg(filePath);
  if (normalize) {
    await normalizeSprite(filePath, cols, rows, totalFrames);
  }
}
