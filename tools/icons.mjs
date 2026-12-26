// Minimalist architectural twin-bar & balance mark for UK IR35 Rate (Inside vs Outside comparison).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, rad) {
  if (x < rx || x >= rx + rw || y < ry || y >= ry + rh) return false;
  const cx = Math.max(rx + rad, Math.min(rx + rw - rad, x));
  const cy = Math.max(ry + rad, Math.min(ry + rh - rad, y));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= rad * rad;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x345747;
  const paper = 0xf5f3ec;
  const mid = 0xc5d4ca;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;

      // Baseline rule
      const baseline = ny >= 0.72 && ny <= 0.77 && nx >= 0.22 && nx <= 0.78;
      // Left bar (Inside IR35 - shorter, muted)
      const leftBar = inRoundedRect(nx, ny, 0.27, 0.41, 0.17, 0.29, 0.03);
      // Right bar (Outside IR35 - taller, crisp paper)
      const rightBar = inRoundedRect(nx, ny, 0.56, 0.24, 0.17, 0.46, 0.03);
      // Centre divider tick
      const divider = nx >= 0.488 && nx <= 0.512 && ny >= 0.24 && ny <= 0.70;

      let color = bg;
      if (rightBar || baseline) color = paper;
      else if (leftBar || divider) color = mid;

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
