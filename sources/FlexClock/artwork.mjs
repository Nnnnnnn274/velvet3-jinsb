// Original glyph artwork for FlexClock for jinsb. SPDX-License-Identifier: GPL-3.0-only
import { deflateSync } from 'node:zlib';

const digits = '0123456789:';
const segmentNames = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
const dots = [
  ['01110', '11011', '11011', '11011', '11011', '11011', '01110'],
  ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  ['01110', '11011', '00011', '00110', '01100', '11000', '11111'],
  ['11110', '00011', '00011', '01110', '00011', '00011', '11110'],
  ['11011', '11011', '11011', '11111', '00011', '00011', '00011'],
  ['11111', '11000', '11000', '11110', '00011', '11011', '01110'],
  ['01110', '11011', '11000', '11110', '11011', '11011', '01110'],
  ['11111', '00011', '00011', '00110', '01100', '01100', '01100'],
  ['01110', '11011', '11011', '01110', '11011', '11011', '01110'],
  ['01110', '11011', '11011', '01111', '00011', '11011', '01110']
];

function crc32(data) {
  let crc = 0xFFFFFFFF;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function chunk(name, data) {
  const body = Buffer.concat([Buffer.from(name, 'ascii'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, checksum]);
}

function png(width, height, paint) {
  const stride = 1 + width * 4;
  const scanlines = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) scanlines.set(paint(x, y), y * stride + 1 + 4 * x);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header),
    chunk('IDAT', deflateSync(scanlines)), chunk('IEND', Buffer.alloc(0))]).toString('base64');
}

function cutBar(along, across, start, end, center, halfWidth) {
  const cut = Math.abs(across - center) * 0.64;
  return Math.abs(across - center) <= halfWidth && along >= start + cut && along <= end - cut;
}

function amber(glyph, phase) {
  const colon = glyph === ':';
  const segments = colon ? '' : segmentNames[Number(glyph)];
  const width = colon ? 18 : 46;
  return png(width, 68, (x, y) => {
    const horizontal = segments.includes('a') && cutBar(x, y, 4, 41, 5, 3.5)
      || segments.includes('g') && cutBar(x, y, 4, 41, 33, 3.5)
      || segments.includes('d') && cutBar(x, y, 4, 41, 62, 3.5);
    const vertical = segments.includes('f') && cutBar(y, x, 7, 33, 5, 3.5)
      || segments.includes('b') && cutBar(y, x, 7, 33, 40, 3.5)
      || segments.includes('e') && cutBar(y, x, 34, 60, 5, 3.5)
      || segments.includes('c') && cutBar(y, x, 34, 60, 40, 3.5);
    const dot = colon && Math.abs(x - 9) + Math.min(Math.abs(y - 24), Math.abs(y - 45)) <= 4;
    if (!horizontal && !vertical && !dot) return [0, 0, 0, 0];
    const band = Math.max(0, 1 - Math.abs(y / 68 - phase / 6) * 5);
    return [255, Math.round(153 + 75 * band), Math.round(56 + 110 * band), Math.round(221 + 34 * band)];
  });
}

function ice(glyph, phase) {
  const colon = glyph === ':';
  const pattern = colon ? ['0', '0', '1', '0', '1', '0', '0'] : dots[Number(glyph)];
  const width = colon ? 14 : 42;
  return png(width, 58, (x, y) => {
    const cellX = x - (colon ? 3 : 1);
    const cellY = y - 1;
    const col = Math.floor(cellX / 8);
    const row = Math.floor(cellY / 8);
    if (cellX < 0 || cellY < 0 || cellX % 8 > 6 || cellY % 8 > 6 || pattern[row]?.[col] !== '1') return [0, 0, 0, 0];
    const pulse = Math.max(0, 1 - Math.abs((row + col * 0.35) / 8 - phase / 6) * 4);
    const edge = cellY % 8 === 6 ? 26 : 0;
    return [Math.round(96 + 115 * pulse), Math.round(197 + 45 * pulse - edge), 255, Math.round(215 + 40 * pulse)];
  });
}

function build(painter, duration) {
  return { duration, glyphs: Object.fromEntries([...digits].map(digit => [digit, Array.from({ length: 7 }, (_, index) => painter(digit, index))])) };
}

export function builtInArtwork() {
  return { Amber: build(amber, 1.65), 'Ice pixels': build(ice, 1.35) };
}
