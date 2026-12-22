import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Directory, File, Paths } from 'expo-file-system';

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

export function listPdfs() {
  if (!folder.exists) return [];
  return folder.list()
    .filter((f) => f.name.endsWith('.pdf'))
    .map((f) => ({ uri: f.uri, name: f.name, size: f.size, time: f.modificationTime ?? 0 }))
    .sort((a, b) => b.time - a.time);
}

export const deletePdf = (uri) => new File(uri).delete();
export const sharePdf = (uri) => Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
export const kb = (bytes) => `${Math.ceil(bytes / 1024)} KB`;

const seen = new File(Paths.document, 'onboarded');
export const hasOnboarded = () => seen.exists;
export const setOnboarded = () => { if (!seen.exists) seen.create(); };
