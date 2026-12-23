import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { getRandomBytes } from 'expo-crypto';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Directory, File, Paths } from 'expo-file-system';
import { LineCapStyle, PDFDocument, rgb } from '@cantoo/pdf-lib';

// React Native has no Web Crypto API, but pdf-lib's password encryption needs a
// cryptographically secure random source. Back `crypto.getRandomValues` with
// expo-crypto (native, secure) before anything calls `encrypt()`.
const webCrypto = global.crypto || (global.crypto = {});
if (!webCrypto.getRandomValues) {
  webCrypto.getRandomValues = (array) => {
    array.set(getRandomBytes(array.length));
    return array;
  };
}

const folder = new Directory(Paths.document, 'scans');

// Each step is smaller than the one before: [image width, JPEG quality]
const steps = [[1800, 0.85], [1400, 0.7], [1200, 0.55], [1000, 0.45], [850, 0.35], [700, 0.25], [550, 0.2]];

async function build(pages, width, compress) {
  const parts = [];
  for (const p of pages) {
    const uri = p.startsWith('file:') ? p : `file://${p}`;
    const image = await ImageManipulator.manipulate(uri).resize({ width }).renderAsync();
    const { base64 } = await image.saveAsync({ compress, format: SaveFormat.JPEG, base64: true });
    parts.push(`<div style="height:100vh;page-break-after:always;overflow:hidden"><img src="data:image/jpeg;base64,${base64}" style="width:100%;height:100%;object-fit:contain"/></div>`);
  }
  const { uri } = await Print.printToFileAsync({ html: `<html><head><style>@page{margin:0}body{margin:0}</style></head><body>${parts.join('')}</body></html>` });
  return new File(uri);
}

// limit is in bytes, or null to keep the best quality
export async function savePdf(pages, name, limit) {
  let file;
  for (const [width, quality] of steps) {
    file = await build(pages, width, quality);
    if (!limit || file.size <= limit) break;
  }
  folder.create({ idempotent: true, intermediates: true });
  const safe = name.replace(/[^\w-]+/g, '_') || 'scan';
  let target = new File(folder, `${safe}.pdf`);
  for (let n = 2; target.exists; n++) target = new File(folder, `${safe}_${n}.pdf`);
  file.move(target);
  return { uri: target.uri, size: target.size, fits: !limit || target.size <= limit };
}

// Saves each page as its own JPEG. limit is in bytes, or null to keep the best quality.
export async function saveImages(pages, name, limit) {
  folder.create({ idempotent: true, intermediates: true });
  const safe = name.replace(/[^\w-]+/g, '_') || 'scan';
  const files = [];
  let fits = true;
  for (let i = 0; i < pages.length; i++) {
    const src = pages[i].startsWith('file:') ? pages[i] : `file://${pages[i]}`;
    let shot;
    for (const [width, compress] of steps) {
      const image = await ImageManipulator.manipulate(src).resize({ width }).renderAsync();
      const saved = await image.saveAsync({ compress, format: SaveFormat.JPEG });
      shot = new File(saved.uri);
      if (!limit || shot.size <= limit) break;
    }
    const base = pages.length > 1 ? `${safe}_${i + 1}` : safe;
    let target = new File(folder, `${base}.jpg`);
    for (let n = 2; target.exists; n++) target = new File(folder, `${base}_${n}.jpg`);
    shot.move(target);
    if (limit && target.size > limit) fits = false;
    files.push({ uri: target.uri, size: target.size });
  }
  return { files, fits };
}

// Write raw PDF bytes into the scans folder under a unique filename.
function writePdf(bytes, name) {
  folder.create({ idempotent: true, intermediates: true });
  const safe = name.replace(/[^\w-]+/g, '_') || 'scan';
  let target = new File(folder, `${safe}.pdf`);
  for (let n = 2; target.exists; n++) target = new File(folder, `${safe}_${n}.pdf`);
  target.create({ overwrite: true });
  target.write(bytes);
  return { uri: target.uri, size: target.size };
}

// Combine several saved PDFs into one new file, in the order given.
export async function mergePdfs(uris, name) {
  const merged = await PDFDocument.create();
  for (const uri of uris) {
    const source = await PDFDocument.load(await new File(uri).bytes());
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }
  return writePdf(await merged.save(), name || 'Merged');
}

// Lock a saved PDF behind a password, overwriting the file in place.
export async function protectPdf(uri, password) {
  const file = new File(uri);
  const doc = await PDFDocument.load(await file.bytes());
  doc.encrypt({
    userPassword: password,
    ownerPassword: password,
    permissions: {
      printing: 'highResolution',
      modifying: true,
      copying: true,
      annotating: true,
      fillingForms: true,
      contentAccessibility: true,
      documentAssembly: true,
    },
  });
  file.create({ overwrite: true });
  file.write(await doc.save());
  return { uri: file.uri, size: file.size };
}

// Save a base64-encoded PNG (e.g. a drawn signature) into the scans folder.
export function saveSignaturePng(base64, name) {
  folder.create({ idempotent: true, intermediates: true });
  const safe = (name || 'signature').replace(/[^\w-]+/g, '_');
  let target = new File(folder, `${safe}.png`);
  for (let n = 2; target.exists; n++) target = new File(folder, `${safe}_${n}.png`);
  target.create({ overwrite: true });
  target.write(base64, { encoding: 'base64' });
  return { uri: target.uri, size: target.size };
}

// Draw a signature (an SVG path plus its ink bounding box) onto the bottom-right
// of a saved PDF's last page, overwriting the file in place.
export async function signPdf(uri, { d, box }) {
  const file = new File(uri);
  const doc = await PDFDocument.load(await file.bytes());
  const page = doc.getPage(doc.getPageCount() - 1);
  const { width } = page.getSize();
  const margin = 48;
  const scale = Math.min((width * 0.4) / box.w, 2);
  page.drawSvgPath(d, {
    // drawSvgPath maps (0,0) to (x,y) and flips the y-axis, so offset by the ink box.
    x: width - margin - (box.x + box.w) * scale,
    y: margin + (box.y + box.h) * scale,
    scale,
    borderColor: rgb(0.06, 0.09, 0.16),
    borderWidth: 1.6 / scale,
    borderLineCap: LineCapStyle.Round,
  });
  file.create({ overwrite: true });
  file.write(await doc.save());
  return { uri: file.uri, size: file.size };
}

export function listFiles() {
  if (!folder.exists) return [];
  return folder.list()
    .filter((f) => f.name.endsWith('.pdf') || isImage(f.name))
    .map((f) => ({ uri: f.uri, name: f.name, size: f.size, time: f.modificationTime ?? 0 }))
    .sort((a, b) => b.time - a.time);
}

export const deleteFile = (uri) => new File(uri).delete();
export const shareFile = (uri) =>
  Sharing.shareAsync(uri, { mimeType: isImage(uri) ? 'image/jpeg' : 'application/pdf', UTI: isImage(uri) ? 'public.jpeg' : 'com.adobe.pdf' });
export const kb = (bytes) => `${Math.ceil(bytes / 1024)} KB`;

const seen = new File(Paths.document, 'onboarded');
export const hasOnboarded = () => seen.exists;
export const setOnboarded = () => { if (!seen.exists) seen.create(); };
