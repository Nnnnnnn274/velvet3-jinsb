#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { parseArgs } from "node:util";

const bundleId = /^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)+$/i;
const scaleSuffix = /@([123])x$/i;
const deviceSuffix = /~(iphone|ipad)$/i;
const pngHeader = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
const maxBytes = 270_000;
const maxSide = 512;

function iconName(filename) {
  let stem = basename(filename, extname(filename)).toLowerCase();
  let scale = 1;
  let device = null;
  for (let count = 0; count < 2; count += 1) {
    const scaleMatch = stem.match(scaleSuffix);
    const deviceMatch = stem.match(deviceSuffix);
    if (scaleMatch) {
      scale = Number(scaleMatch[1]);
      stem = stem.slice(0, scaleMatch.index);
    } else if (deviceMatch) {
      device = deviceMatch[1];
      stem = stem.slice(0, deviceMatch.index);
    }
  }
  const large = stem.endsWith("-large");
  if (large) stem = stem.slice(0, -6);
  return stem.length <= 160 && bundleId.test(stem) ? { id: stem, scale, device, large } : null;
}

function readIcon(file) {
  const size = statSync(file).size;
  if (size < 45 || size > maxBytes) return null;
  const data = readFileSync(file);
  if (data.length !== size || !data.subarray(0, pngHeader.length).equals(pngHeader)) return null;
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  if (width < 1 || height < 1 || width > maxSide || height > maxSide) return null;
  return { data, pixels: width * height };
}

function makeTheme(directory, name, device, include) {
  const variants = new Map(), found = new Set();
  const files = readdirSync(directory, { withFileTypes: true })
    .filter(file => file.isFile() && extname(file.name).toLowerCase() === ".png")
    .map(file => file.name).sort();
  for (const filename of files) {
    const icon = iconName(filename);
    if (!icon || (include.size && !include.has(icon.id)) || (icon.device && icon.device !== device)) continue;
    found.add(icon.id);
    // Prefer IconBundles' large variant, then the native scale and matching device.
    const priority = (icon.large ? 16 : 0) + (icon.scale === 3 ? 8 : 0) + (icon.device === device ? 4 : 0) + icon.scale;
    if ((variants.get(icon.id)?.priority ?? 0) >= priority) continue;
    const selected = readIcon(join(directory, filename));
    if (selected) variants.set(icon.id, { priority, ...selected });
  }
  const missing = [...(include.size ? include : found)].filter(id => !variants.has(id)).sort();
  if (missing.length) console.error("Skipped apps without a usable PNG: " + missing.join(", "));
  if (!variants.size) throw new Error("No matching PNG icons. Supply a .theme or IconBundles folder with regular PNG icons.");
  const pixels = [...variants.values()].reduce((total, item) => total + item.pixels, 0);
  if (variants.size > 160 || pixels > 12_000_000) {
    throw new Error("The theme exceeds the icon or pixel limit. Use --include to select apps for this slot.");
  }
  const icons = Object.fromEntries([...variants.keys()].sort().map(id => [id, { png: variants.get(id).data.toString("base64") }]));
  const json = JSON.stringify({ name, icons });
  if (json.length > 1_500_000) {
    throw new Error("The theme exceeds the 1.5 MB slot limit. Use --include to select apps or use smaller PNGs.");
  }
  return { json, count: variants.size };
}

const usage = "Usage: node import_theme.mjs <.theme or IconBundles folder> -o <theme.json> [--device iphone|ipad] [--include <bundle-id>]... [--name <theme name>]";
try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      output: { type: "string", short: "o" },
      device: { type: "string", default: "iphone" },
      include: { type: "string", multiple: true, default: [] },
      name: { type: "string" },
      help: { type: "boolean", short: "h" }
    }
  });
  if (values.help) {
    console.log(usage);
  } else {
    if (positionals.length !== 1 || !values.output) throw new Error(usage);
    if (!["iphone", "ipad"].includes(values.device)) throw new Error("--device must be iphone or ipad.");
    const include = new Set(values.include.map(id => id.toLowerCase()));
    if ([...include].some(id => !bundleId.test(id))) throw new Error("--include expects bundle IDs such as com.apple.mobilesafari.");
    const folder = resolve(positionals[0]);
    const isIconBundles = basename(folder).toLowerCase() === "iconbundles";
    const themeFolder = isIconBundles ? dirname(folder) : folder;
    const directory = isIconBundles ? folder : join(folder, "IconBundles");
    const name = values.name ?? basename(themeFolder).replace(/\.theme$/i, "");
    const { json, count } = makeTheme(directory, name, values.device, include);
    writeFileSync(values.output, json + "\n");
    console.log("Wrote " + count + " icons to " + values.output + ". Paste the JSON into a NeonBoard custom slot.");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
