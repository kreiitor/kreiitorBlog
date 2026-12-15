import { readdir, readFile, rename, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
// Replace complete files so concurrent previews never read a half-written PNG.
async function writeAsset(target, data) {
 const temporary = `${target}.tmp`;
 await writeFile(temporary, data);
 await rename(temporary, target);
}
const sources = ['public/social-card.svg', ...(await readdir('public/covers')).filter(file => file.endsWith('.svg')).map(file => `public/covers/${file}`)];
for (const source of sources) {
 // librsvg does not resolve SVG custom properties, so bake the light palette.
 let svg = await readFile(source, 'utf8');
 if (source === 'public/social-card.svg') {
  // The SVG renderer reads a buffer with no base URL for the relative landscape.
  const river = await sharp('public/wuhan.webp').resize(1320, 440).png().toBuffer();
  svg = svg.replace('xlink:href="wuhan.webp"', `xlink:href="data:image/png;base64,${river.toString('base64')}"`);
 }
 const declarations = svg.match(/<style>:root\{([^}]+)\}/)?.[1];
 const colors = new Map((declarations ?? '').split(';').filter(Boolean).map(entry => entry.split(':')));
 const staticSvg = svg.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/var\((--cover-[\w-]+)\)/g, (_, name) => {
  if (!colors.has(name)) throw new Error(`Missing light palette token ${name} in ${source}`);
  return colors.get(name);
 });
 const image = await sharp(Buffer.from(staticSvg)).resize(1200, 630, { fit: 'cover' }).png({ compressionLevel: 9 }).toBuffer();
 await writeAsset(source.replace(/\.svg$/, '.png'), image);
}
const researchCovers = (await readdir('public/covers/research')).filter(file => file.endsWith('.webp'));
for (const file of researchCovers) {
 const source = `public/covers/research/${file}`;
 const image = await sharp(source).resize(1200, 630, { fit: 'contain', background: '#f4f3ef' }).png({ compressionLevel: 9 }).toBuffer();
 await writeAsset(source.replace(/\.webp$/, '.png'), image);
}
console.log(`Prepared ${sources.length + researchCovers.length} sharing images at 1200×630.`);

// Keep the legacy favicon in sync with the vector mark. PNG frames are supported
// in ICO and preserve sharp edges at each native browser / shortcut size.
const faviconSizes = [16, 32, 48];
const faviconFrames = await Promise.all(faviconSizes.map(size => sharp('public/favicon.svg').resize(size, size).png().toBuffer()));
const icoHeader = Buffer.alloc(6 + faviconFrames.length * 16);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(faviconFrames.length, 4);
let frameOffset = icoHeader.length;
faviconFrames.forEach((frame, index) => {
 const entry = 6 + index * 16;
 icoHeader[entry] = faviconSizes[index];
 icoHeader[entry + 1] = faviconSizes[index];
 icoHeader.writeUInt16LE(1, entry + 4);
 icoHeader.writeUInt16LE(32, entry + 6);
 icoHeader.writeUInt32LE(frame.length, entry + 8);
 icoHeader.writeUInt32LE(frameOffset, entry + 12);
 frameOffset += frame.length;
});
await writeAsset('public/favicon.ico', Buffer.concat([icoHeader, ...faviconFrames]));
console.log('Prepared the favicon at 16, 32 and 48 pixels.');
