// Make the small files that triggers.json and cases.json name. Credits are in files/SOURCES.md.
// Read sharp and five sample pictures from a library checkout of 0.30.0 or newer. Text needs the DejaVu fonts.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { crc32 } from 'node:zlib'

const [library] = process.argv.slice(2)
assert(library, 'Usage: node evals/make-files.mjs LIBRARY_CHECKOUT')
const sharp = createRequire(resolve(library, 'package.json'))('sharp')
const samples = resolve(library, 'docs-astro/public/demo-data/app')
const out = fileURLToPath(new URL('files/', import.meta.url))
const write = (name, data) => {
  mkdirSync(dirname(join(out, name)), { recursive: true })
  writeFileSync(join(out, name), data)
}
const svg = (width, height, body, paper = '#ffffff') => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
  `<rect width="100%" height="100%" fill="${paper}"/>${body}</svg>`)

// A line of text is [x, y, size, text] in points from the top left of an A4 page.
const drawn = (lines, scale) => lines.map(([x, y, size, text]) => `<text x="${x * scale}" y="${y * scale}" ` +
  `font-family="DejaVu Sans" font-size="${size * scale}">${text}</text>`).join('')
const stored = lines => lines.map(([x, y, size, text]) => {
  assert(!/[()\\]/.test(text))
  return `BT /F ${size} Tf ${x} ${842 - y} Td (${text}) Tj ET`
}).join('\n')

// Each page is { lines, drawing, pictures: [{ jpeg, width, height, box: [x, y, w, h] }] }.
function pdf(pages) {
  const objects = ['<</Type/Catalog/Pages 2 0 R>>', '', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>']
  const add = (head, data) => objects.push(data === undefined ? head : { head, data })
  const kids = pages.map(({ lines = [], drawing = '', pictures = [] }) => {
    const names = pictures.map(({ jpeg, width, height, space = 'DeviceRGB' }, i) => `/P${i} ${add(
      `<</Type/XObject/Subtype/Image/Width ${width}/Height ${height}/ColorSpace/${space}` +
      `/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.length}>>`, jpeg)} 0 R`).join('')
    const text = [...pictures.map(({ box: [x, y, w, h] }, i) =>
      `q ${w} 0 0 ${h} ${x} ${842 - y - h} cm /P${i} Do Q`), drawing, stored(lines)].join('\n')
    const contents = add(`<</Length ${text.length}>>`, Buffer.from(text))
    return `${add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents ${contents} 0 R` +
      `/Resources<</Font<</F 3 0 R>>/XObject<<${names}>>>>>>`)} 0 R`
  })
  objects[1] = `<</Type/Pages/Count ${kids.length}/Kids[${kids.join(' ')}]>>`
  const parts = [Buffer.from('%PDF-1.4\n')]
  let size = parts[0].length
  const push = data => { parts.push(Buffer.from(data)); size += parts.at(-1).length }
  const offsets = objects.map((object, i) => {
    const at = size
    push(`${i + 1} 0 obj\n${object.head ?? object}\n`)
    if (object.data) { push('stream\n'); push(object.data); push('\nendstream\n') }
    push('endobj\n')
    return `${String(at).padStart(10, '0')} 00000 n \n`
  })
  const start = size
  push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.join('')}` +
    `trailer<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${start}\n%%EOF\n`)
  return Buffer.concat(parts)
}

// A ZIP file without compression, enough for a small Word file.
function zip(entries) {
  const local = [], central = []
  let at = 0
  for (const [name, text] of entries) {
    const data = Buffer.from(text), head = Buffer.alloc(30), entry = Buffer.alloc(46)
    head.writeUInt32LE(0x04034b50); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x21, 12)
    head.writeUInt32LE(crc32(data), 14); head.writeUInt32LE(data.length, 18)
    head.writeUInt32LE(data.length, 22); head.writeUInt16LE(name.length, 26)
    entry.writeUInt32LE(0x02014b50); entry.writeUInt16LE(20, 4); head.copy(entry, 6, 4, 30)
    entry.writeUInt32LE(at, 42)
    local.push(head, Buffer.from(name), data)
    central.push(entry, Buffer.from(name))
    at += head.length + name.length + data.length
  }
  const end = Buffer.alloc(22), size = Buffer.concat(central).length
  end.writeUInt32LE(0x06054b50); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(size, 12); end.writeUInt32LE(at, 16)
  return Buffer.concat([...local, ...central, end])
}

const sample = async name => {
  const jpeg = readFileSync(join(samples, name))
  const { width, height } = await sharp(jpeg).metadata()
  return { jpeg, width, height }
}
const galaxy = await sample('copies/small.jpg')
const fields = await sample('copies/left.jpg')

// The same invoice, once with stored words and once as one picture.
const invoice = [
  [60, 90, 24, 'Invoice'], [60, 120, 11, 'Paper and Post, 4 Harbor Lane'],
  [60, 170, 11, 'Invoice number'], [200, 170, 11, '2026-0117'],
  [60, 190, 11, 'Order number'], [200, 190, 11, 'PP-48213-K'],
  [60, 210, 11, 'Date'], [200, 210, 11, '14 March 2026'],
  [60, 270, 11, 'Item'], [320, 270, 11, 'Count'], [420, 270, 11, 'Price'],
  [60, 295, 11, 'Envelopes, C5'], [320, 295, 11, '400'], [420, 295, 11, '36.00'],
  [60, 315, 11, 'Labels, white'], [320, 315, 11, '250'], [420, 315, 11, '18.50'],
  [60, 355, 11, 'Total in euros'], [420, 355, 11, '54.50'],
]
write('invoice.pdf', pdf([{ lines: invoice }]))
const scanned = await sharp(svg(1240, 1754, drawn(invoice, 1240 / 595), '#f7f5ef'))
  .rotate(0.4, { background: '#f7f5ef' }).resize(1240, 1754, { fit: 'cover' })
  .blur(0.5).removeAlpha().toColourspace('b-w').jpeg({ quality: 60 }).toBuffer()
write('invoice-scan.pdf', pdf([{ pictures: [
  { jpeg: scanned, width: 1240, height: 1754, space: 'DeviceGray', box: [0, 0, 595, 842] }] }]))

// Photos on page 2, a drawn chart on page 4.
const bars = [120, 180, 90, 240]
const chart = '0.2 0.4 0.7 rg\n' + bars.map((h, i) => `${90 + i * 100} 380 60 ${h} re f`).join('\n') +
  '\n0 0 0 RG 1 w 70 380 m 500 380 l S'
write('report.pdf', pdf([
  { lines: [[60, 100, 26, 'Four quiet places'], [60, 140, 12, 'A short report with two photos and one chart.']] },
  { lines: [[60, 80, 18, 'Seen from far away'], [60, 330, 10, 'Figure 1. The Whirlpool Galaxy.'],
      [60, 620, 10, 'Figure 2. Fields in California.']],
    pictures: [{ ...galaxy, box: [60, 100, 300, 300 * galaxy.height / galaxy.width] },
      { ...fields, box: [60, 360, 300, 300 * fields.height / fields.width] }] },
  { lines: [[60, 80, 18, 'How we counted'], [60, 110, 12, 'We counted visitors for four weeks.']] },
  { lines: [[60, 80, 18, 'Visitors each week'],
      ...bars.map((h, i) => [100 + i * 100, 480, 12, 'Week ' + (i + 1)]),
      ...bars.map((h, i) => [105 + i * 100, 455 - h, 12, String(h * 5)])], drawing: chart },
]))
for (const [i, title] of ['Opening hours', 'Prices', 'How to find us'].entries()) {
  write(`leaflet/part-${i + 1}.pdf`, pdf([{ lines: [[60, 100, 24, title]] }]))
}

// Two scans of a page. The second one lies turned by one degree and has another price.
const contract = price => [
  'Contract for the delivery of paper', '1. The seller delivers 40 boxes each month.',
  `2. The price is ${price} euros for each box.`, '3. Payment is due after 30 days.',
  '4. Either side can end this in writing.', '5. Boxes that arrive wet are replaced.',
  '6. The seller pays for the transport.', '7. Changes need a signature from both sides.',
].map((text, i) => [35, 60 + i * 38, i ? 12 : 16, text])
const page = price => svg(900, 1200, drawn(contract(price), 2), '#fdfcf8')
write('contract-a.png', await sharp(page('18.50')).removeAlpha().toColourspace('b-w').png().toBuffer())
write('contract-b.png', await sharp(page('13.50')).rotate(1, { background: '#e9e7e0' })
  .blur(0.5).removeAlpha().toColourspace('b-w').png().toBuffer())

// A house front with 24 equal windows, and one of them.
const windows = Array.from({ length: 24 }, (_, i) => {
  const x = 60 + (i % 6) * 190, y = 60 + Math.floor(i / 6) * 190
  return `<rect x="${x}" y="${y}" width="110" height="130" fill="#f4f1ea"/>` +
    `<rect x="${x + 10}" y="${y + 10}" width="40" height="50" fill="#39506b"/>` +
    `<rect x="${x + 60}" y="${y + 10}" width="40" height="50" fill="#4a6482"/>` +
    `<rect x="${x + 10}" y="${y + 70}" width="40" height="50" fill="#2f4259"/>` +
    `<rect x="${x + 60}" y="${y + 70}" width="40" height="50" fill="#39506b"/>`
}).join('')
const facade = await sharp(svg(1180, 800, windows, '#b9785a')).jpeg({ quality: 85 }).toBuffer()
write('facade.jpg', facade)
write('window.jpg', await sharp(facade).extract({ left: 420, top: 230, width: 150, height: 170 })
  .jpeg({ quality: 90 }).toBuffer())

// Two folders with one name in both, a turned copy and a photo that is cut off.
write('photos/2024/IMG_0001.jpg', galaxy.jpeg)
write('photos/2024/IMG_0002.jpg', fields.jpeg)
write('photos/2025/IMG_0001.jpg', await sharp(join(samples, 'harbor.png')).resize(640).jpeg().toBuffer())
write('photos/2025/IMG_0003.jpg', readFileSync(join(samples, 'copies/turned.jpg')))
write('photos/2025/IMG_0004.jpg', facade.subarray(0, 9000))
write('crop.jpg', readFileSync(join(samples, 'copies/crop.jpg')))

// A poster of 108 million pixels with one small line in its lower right corner.
write('poster.tif', await sharp({ create: { width: 12000, height: 9000, channels: 3, background: '#f2ead8' } })
  .composite([
    { input: svg(9000, 3000, '<text x="0" y="2000" font-family="DejaVu Sans" font-size="1500">Harbor day</text>',
      '#f2ead8'), left: 1200, top: 1500 },
    { input: svg(1100, 60, '<text x="0" y="42" font-family="DejaVu Sans" font-size="30">' +
      'Printed in 2024 by the city press, sheet 4417</text>', '#f2ead8'), left: 10850, top: 8880 },
  ]).removeAlpha().toColourspace('b-w').tiff({ compression: 'deflate', tile: true, tileWidth: 1024, tileHeight: 1024 }).toBuffer())

// One dark spot of 1,881 pixels on uneven light, with and without a pixel size of 0.25 micrometers.
const side = 256, cell = Buffer.alloc(side * side)
let seed = 1, spot = 0
for (let y = 0; y < side; y++) {
  for (let x = 0; x < side; x++) {
    seed = (seed * 48271) % 2147483647
    const inside = ((x - 140) / 30) ** 2 + ((y - 110) / 20) ** 2 <= 1
    spot += inside
    cell[y * side + x] = (inside ? 70 : 190 + x / 16) + seed % 5
  }
}
console.log('Dark spot', spot, 'pixels', spot * 0.25 * 0.25, 'square micrometers')
write('cell.png', await sharp(cell, { raw: { width: side, height: side, channels: 1 } }).toColourspace('b-w').png().toBuffer())
const xml = Buffer.from('<?xml version="1.0" encoding="UTF-8"?><OME xmlns="http://www.openmicroscopy.org/Schemas/OME/2016-06">' +
  `<Image ID="Image:0"><Pixels ID="Pixels:0" DimensionOrder="XYZCT" Type="uint8" SizeX="${side}" SizeY="${side}" ` +
  'SizeZ="1" SizeC="1" SizeT="1" PhysicalSizeX="0.25" PhysicalSizeXUnit="µm" PhysicalSizeY="0.25" PhysicalSizeYUnit="µm">' +
  '<Channel ID="Channel:0:0" SamplesPerPixel="1"/><TiffData/></Pixels></Image></OME>\0')
const tags = [[256, 4, 1, side], [257, 4, 1, side], [258, 3, 1, 8], [259, 3, 1, 1], [262, 3, 1, 1],
  [270, 2, xml.length, 8 + cell.length], [273, 4, 1, 8], [277, 3, 1, 1], [278, 4, 1, side], [279, 4, 1, cell.length]]
const head = Buffer.alloc(8), directory = Buffer.alloc(2 + tags.length * 12 + 4)
head.write('II*\0', 'latin1')
head.writeUInt32LE(8 + cell.length + xml.length + xml.length % 2, 4)
directory.writeUInt16LE(tags.length)
for (const [i, [tag, type, count, value]] of tags.entries()) {
  directory.writeUInt16LE(tag, 2 + i * 12); directory.writeUInt16LE(type, 4 + i * 12)
  directory.writeUInt32LE(count, 6 + i * 12); directory.writeUInt32LE(value, 10 + i * 12)
}
write('cell.ome.tif', Buffer.concat([head, cell, xml, Buffer.alloc(xml.length % 2), directory]))

// Files for requests that do not fit.
write('shop/package.json', JSON.stringify({ type: 'module', scripts: { thumbs: 'node thumbs.js' },
  dependencies: { sharp: '^0.35.0' } }, null, 2) + '\n')
write('shop/thumbs.js', `import sharp from 'sharp'
import { mkdir, readdir } from 'node:fs/promises'

await mkdir('thumbs', { recursive: true })
for (const name of await readdir('pictures')) {
  await sharp('pictures/' + name).resize({ width: 200 }).jpeg({ quality: 82 }).toFile('thumbs/' + name)
}
`)
write('shop/pictures/galaxy.jpg', galaxy.jpeg)
for (const [i, lines] of [['Corner Bakery', 'Bread 3.20', 'Coffee 2.40', 'Total 5.60'],
  ['Bike repair', 'New tube 7.50', 'Work 12.00', 'Total 19.50']].entries()) {
  write(`scans/receipt-${i + 1}.png`, await sharp(svg(400, 420,
    drawn(lines.map((text, row) => [15, 30 + row * 25, 11, text]), 2.4), '#f4f2ea')).removeAlpha().toColourspace('b-w').png().toBuffer())
}
write('contract.docx', zip([
  ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
  ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
  ['word/document.xml', '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
    contract('18.50').map(([, , , text]) => `<w:p><w:r><w:t>${text}</w:t></w:r></w:p>`).join('') + '</w:body></w:document>'],
]))
