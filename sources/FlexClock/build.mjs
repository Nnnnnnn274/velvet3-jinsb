// FlexClock for jinsb build and custom pack helper. SPDX-License-Identifier: GPL-3.0-only
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { builtInArtwork } from './artwork.mjs';

const directory = dirname(fileURLToPath(import.meta.url));
const glyphNames = [...'0123456789', 'colon'];

function readPng(path) {
  if (statSync(path).size > 72000) throw new Error('PNG is larger than 72 KB: ' + path);
  const png = readFileSync(path);
  if (png.length < 24 || png.readUInt32BE(0) !== 0x89504E47 || png.readUInt32BE(4) !== 0x0D0A1A0A
    || png.readUInt32BE(8) !== 13 || png.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('Expected a PNG: ' + path);
  }
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  if (!width || !height || width > 256 || height > 256) throw new Error('PNG dimensions must be at most 256 × 256: ' + path);
  return { width, height, image: png.toString('base64') };
}

function makePack(folder, duration) {
  if (!Number.isFinite(duration) || duration < 0.25 || duration > 10) throw new Error('Use a duration from 0.25 to 10 seconds.');
  const staticFolder = join(folder, 'static');
  let pixelCount = 0;
  const glyphs = Object.fromEntries(glyphNames.map(name => {
    const frameFolder = join(folder, name);
    const flat = join(folder, name + '.png');
    let paths;
    if (existsSync(frameFolder) && statSync(frameFolder).isDirectory()) {
      paths = readdirSync(frameFolder).filter(file => /\.png$/i.test(file)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
        .map(file => join(frameFolder, file));
    } else paths = [existsSync(flat) ? flat : join(staticFolder, name + '.png')];
    if (!paths.length || paths.length > 12) throw new Error('Expected 1–12 frames for ' + name);
    const frames = paths.map(readPng);
    const { width, height } = frames[0];
    if (frames.some(frame => frame.width !== width || frame.height !== height)) throw new Error('Frame dimensions differ for ' + name);
    pixelCount += width * height * frames.length;
    return [name === 'colon' ? ':' : name, frames.map(frame => frame.image)];
  }));
  if (pixelCount > 3000000) throw new Error('Pack exceeds the decoded pixel budget. Use smaller or fewer frames.');
  const data = JSON.stringify({ duration, glyphs });
  if (data.length > 420000) throw new Error('Pack exceeds 420 KB. Use smaller or fewer frames.');
  return data;
}

function makePackage(output) {
  const pkg = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
  const script = readFileSync(join(directory, 'tweak.js'), 'utf8');
  const generated = 'const flexClockArtwork = ' + JSON.stringify(builtInArtwork()) + ';\n' + script;
  const path = join(output, pkg.id + '-' + pkg.version + '.json');
  mkdirSync(output, { recursive: true });
  writeFileSync(path, JSON.stringify({ ...pkg, script: generated }, null, 1));
  return path;
}

const [action, input, length] = process.argv.slice(2);
try {
  if (action === 'package' && input) console.log(makePackage(resolve(input)));
  else if (action === 'pack' && input) console.log(makePack(resolve(input), length == null ? 1.5 : Number(length)));
  else throw new Error('Use build.mjs package <output-directory> or build.mjs pack <digit-folder> [duration-in-seconds].');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
