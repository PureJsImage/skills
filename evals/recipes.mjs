// Local only. Read fixtures and dev tools from a sibling library checkout.
// Run the Markdown examples and commands against a separately installed npm package.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Without VERSION this expects 0.29.0, as in the record of skill 0.1.0.
const [library, consumer, expected = '0.29.0'] = process.argv.slice(2)
assert(library && consumer, 'Usage: node evals/recipes.mjs LIBRARY_CHECKOUT CONSUMER_PROJECT [VERSION]')
const { version, bin } = JSON.parse(readFileSync(resolve(consumer, 'node_modules/purejsimage/package.json')))
assert.equal(version, expected, 'Another version of purejsimage is installed')
const tools = createRequire(resolve(library, 'package.json'))
const sharp = tools('sharp')
const { chromium } = tools('playwright')
const work = mkdtempSync(resolve(consumer, 'image-test-'))
const skills = new URL('../skills/', import.meta.url)
const refs = new URL('image-processing-with-purejsimage/references/', skills)
const read = path => readFileSync(join(work, path))
const run = (...args) => spawnSync(process.execPath, args, { cwd: work, encoding: 'utf8' })
const examples = file => [...readFileSync(new URL(file, refs), 'utf8')
  .matchAll(/^```js\n([\s\S]+?)^```/gm)].map(match => match[1])
const inputs = {
  'geyser.jpg': 'benchmark/agent-tasks/inputs/geyser.jpg',
  'orientation-6.jpg': 'docs-astro/public/fixtures/exif/orientation-6.jpg',
  'box.gif': 'benchmark/agent-tasks/inputs/box.gif',
  'hela-z.gsf': 'docs-astro/public/demo-data/scientific/hela/hela-z.gsf',
  'alpha.webp': 'benchmark/corpus/files/webp-lossless-tux-386x395.webp',
}

async function checkPhoto(bytes, width, height) {
  const meta = await sharp(bytes).metadata()
  assert.deepEqual([meta.format, meta.width, meta.height], ['webp', width, height])
  assert(bytes.length <= 100000)
  await sharp(bytes).raw().toBuffer()
}
async function comparePixels(actual, expected, tolerance) {
  const a = await sharp(actual).removeAlpha().raw().toBuffer()
  const b = await expected.removeAlpha().raw().toBuffer()
  assert.equal(a.length, b.length)
  const error = a.reduce((sum, x, i) => sum + Math.abs(x - b[i]), 0) / a.length
  assert(error < tolerance, 'mean channel error ' + error)
}

// The command line. Every command here ends with exit code 0 and prints one JSON object.
const cli = resolve(consumer, 'node_modules/purejsimage', bin.purejsimage)
function purejsimage(...args) {
  const { status, stdout, stderr } = run(cli, ...args)
  assert.equal(status, 0, args.join(' ') + '\n' + stderr)
  return JSON.parse(stdout)
}
const near = (actual, wanted, by) => assert(Math.abs(actual - wanted) <= by, `${actual} is not near ${wanted}`)

// The skills for finding, comparing and PDF work. They need 0.30.0.
async function newSkills() {
  const files = new URL('files/', import.meta.url)
  cpSync(files, work, { recursive: true })
  copyFileSync(join(work, 'geyser.jpg'), join(work, 'photo.jpg'))
  copyFileSync(join(work, 'report.pdf'), join(work, 'paper.pdf'))

  // Every command in the instructions, with a real file in place of FILE.pdf.
  const commands = readdirSync(skills).flatMap(name =>
    [...readFileSync(new URL(name + '/SKILL.md', skills), 'utf8')
      .matchAll(/(?:`npx |`\.\/node_modules\/\.bin\/|^\.\/node_modules\/\.bin\/)purejsimage ([^`\n]+)/gm)].map(match => match[1]))
  assert(commands.length >= 10)
  for (const command of commands) purejsimage(...command.replace('FILE.pdf', 'report.pdf').split(' '))
  console.log('All', commands.length, 'commands of the skills OK')

  // The crop shows 368 x 274 pixels at 148, 90 of the galaxy. The copies have half of that size.
  const where = place => place.picture.file.split(/[\\/]/).slice(-2).join('/')
  const search = purejsimage('copies', 'photos', '--of', 'crop.jpg', '--sheet', 'places.png')
  assert.deepEqual(search.places.map(where).sort(), ['2024/IMG_0001.jpg', '2025/IMG_0003.jpg'])
  const place = search.places.find(p => where(p) === '2024/IMG_0001.jpg')
  assert.equal(place.kind, 'inside')
  for (const [key, wanted] of Object.entries({ x: 74, y: 45, width: 184, height: 137 })) near(place.box[key], wanted, 2)
  const turned = search.places.find(p => where(p) === '2025/IMG_0003.jpg')
  assert.deepEqual([turned.kind, turned.turn], ['turned', 90])
  const groups = purejsimage('copies', 'photos', '--sheet', 'groups.png')
  assert.deepEqual(groups.groups.map(group => group.names), [['2024/IMG_0001.jpg', '2025/IMG_0003.jpg']])
  for (const { failed } of [search, groups]) assert.deepEqual(failed.map(f => f.file), ['2025/IMG_0004.jpg'])
  for (const sheet of ['places.png', 'groups.png']) await sharp(read(sheet)).raw().toBuffer()
  console.log('Crop, copies, equal names and the damaged file OK')

  // The price is the third line of contract-a.png, with its letters from 254 to 272.
  const { changes, turn } = purejsimage('compare', 'contract-a.png', 'contract-b.png', '--align', 'auto', '--sheet', 'changes.png')
  assert.equal(changes.length, 1)
  near(changes[0].withY, 254, 4)
  near(changes[0].withHeight, 18, 6)
  near(Math.abs(turn), 1, 0.05)
  console.log('One change in two scans that do not line up OK')

  const stored = ['photos/2024/IMG_0001.jpg', 'photos/2024/IMG_0002.jpg']
  const { datasets, pdf } = purejsimage('inspect', 'report.pdf')
  assert.deepEqual([pdf.pageCount, datasets.length], [4, 2])
  for (const [i, original] of stored.entries()) {
    const name = `figure-${i}.png`
    assert.equal(datasets[i].pdf.page, 2)
    purejsimage('convert', 'report.pdf', name, '--dataset', String(i))
    await comparePixels(read(name), sharp(read(original)), 1)
  }
  const drawn = purejsimage('convert', 'report.pdf', 'page-4.png', '--page', '4', '--width', '1600')
  assert.deepEqual([drawn.width, drawn.height], [1600, 2265])
  const { data, info } = await sharp(read('page-4.png')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const scale = 1600 / 595
  const pixel = (x, y) => [...data.subarray((Math.round(y * scale) * info.width + Math.round(x * scale)) * 3)].slice(0, 3)
  pixel(120, 400).forEach((value, i) => near(value, [51, 102, 179][i], 2))
  assert.deepEqual(pixel(300, 700), [255, 255, 255])
  console.log('Two figures with their stored pixels and a drawn page OK')

  const { lines } = purejsimage('text', 'invoice.pdf', '--page', '1', '--json')
  const words = lines.flat()
  const label = words.find(([word]) => word === 'Order')
  const number = words.find(([word]) => word === 'PP-48213-K')
  assert(label && number)
  near(number[2], label[2], 1)
  const [, x, y, width, height] = number
  const part = purejsimage('view', 'invoice.pdf', '--page', '1', '--zoom', [x, y, width, height].join())
  assert.deepEqual(part.region, { x, y, width, height })
  const scan = purejsimage('text', 'invoice-scan.pdf', '--page', '1', '--json')
  assert.deepEqual(scan.lines, [])
  assert.match(scan.notes.join(), /OCR/)
  const page = purejsimage('convert', 'invoice-scan.pdf', 'scan.png', '--page', '1', '--width', '1600')
  assert.equal(page.width, 1240)
  console.log('Stored words and a scan without words OK')

  // contract-b.png is turned by about one degree. The layer comes from a test file of the library.
  const psd = 'transparentbg-gimp.psd'
  copyFileSync(resolve(library, 'tests/fixtures/psd', psd), join(work, psd))
  const steps = run('--input-type=module', '-e', `
    import { writeFileSync } from 'node:fs'
    import { convert, inspect, openImage } from 'purejsimage'
    const page = await openImage('contract-b.png').straighten().evenLight().file({ format: 'png' })
    writeFileSync('clean.png', page.bytes)
    const [{ dataset }] = (await inspect('${psd}')).layers.items
    writeFileSync('layer.png', (await convert('${psd}', { format: 'png', dataset })).bytes)
    console.log(page.report)
  `)
  assert.equal(steps.status, 0, steps.stderr)
  near(Number(steps.stdout.match(/Lines at ([\d.]+) degrees clockwise/)[1]), 1, 0.1)
  await sharp(read('clean.png')).raw().toBuffer()
  const alpha = (await sharp(read('layer.png')).stats()).channels[3]
  assert.deepEqual([alpha.min, alpha.max], [0, 255])
  console.log('Straight page and a PSD layer with its transparency OK')

  const print = purejsimage('view', 'poster.tif', '--zoom', '10800,8800,1200,200')
  assert.deepEqual(print.pictureSize, { width: 1200, height: 200 })
  await comparePixels(read(print.picture), sharp(read('poster.tif'), { limitInputPixels: false })
    .extract({ left: 10800, top: 8800, width: 1200, height: 200 }).toColourspace('srgb'), 1)
  const code = run('--input-type=module', '-e', `
    import { findCopies, locate, openImage, openView } from 'purejsimage'
    import { openPdfPages } from 'purejsimage/pdf-pages'
    const spot = async file => {
      const table = await openImage(file).threshold({ below: 130 }).objects().table()
      const [{ area, physicalArea = null }] = table.rows()
      return [table.rowCount, area, physicalArea, table.columns.find(c => c.name === 'physicalArea')?.unit ?? null]
    }
    const view = await openView('poster.tif')
    const paper = await openPdfPages('report.pdf')
    console.log(JSON.stringify({
      spots: [await spot('cell.ome.tif'), await spot('cell.png')],
      hidden: view.hidden,
      pages: paper.pages.length,
      drawn: (await paper.draw(4, { width: 1600 })).width,
      places: (await findCopies('photos', { of: 'crop.jpg' })).places.length,
      groups: (await findCopies('photos')).groups.length,
      found: (await locate('crop.jpg', { in: 'photos/2024/IMG_0001.jpg' })).answer,
      changes: (await openImage('contract-b.png').compare({ with: 'contract-a.png', align: 'auto' }).table()).rowCount - 1,
    }))
    await view.close()
    paper.close()
  `)
  assert.equal(code.status, 0, code.stderr)
  const { hidden, ...answers } = JSON.parse(code.stdout)
  assert.match(hidden, /not readable/)
  assert.deepEqual(answers, { spots: [[1, 1881, 117.5625, 'µm²'], [1, 1881, null, null]],
    pages: 4, drawn: 1600, places: 2, groups: 1, found: 'yes', changes: 1 })
  console.log('Large picture, areas and the calls in code OK')
  for (const name of readdirSync(files, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile())) {
    const path = join(name.parentPath, name.name).slice(fileURLToPath(files).length)
    assert.deepEqual(read(path), readFileSync(new URL(path, files)))
  }
}
try {
  for (const [name, path] of Object.entries(inputs)) {
    copyFileSync(resolve(library, path), join(work, name))
  }
  const [batch, prepare] = examples('photos.md')
  const [sample] = examples('samples.md')
  writeFileSync(join(work, 'uploads.mjs'), batch)
  writeFileSync(join(work, 'point.mjs'), sample)
  const photos = run('uploads.mjs', 'geyser.jpg', 'orientation-6.jpg')
  assert.equal(photos.status, 0, photos.stderr)
  const upload = read('geyser.jpg.upload.webp')
  const upright = read('orientation-6.jpg.upload.webp')
  await checkPhoto(upload, 1024, 683)
  await checkPhoto(upright, 384, 256)
  await comparePixels(upload, sharp(read('geyser.jpg')).resize(1024, 683), 12)
  await comparePixels(upright, sharp(read('orientation-6.jpg')).rotate(), 12)
  console.log('Upload and EXIF 6 OK:', upload.length, upright.length, 'bytes')

  const refused = run('uploads.mjs', 'orientation-6.jpg', 'box.gif')
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /EEXIST/)
  assert.match(refused.stderr, /box.gif Check the input/)
  assert.deepEqual(read('orientation-6.jpg.upload.webp'), upright)
  console.log('Overwrite and animation refused')

  const point = run('point.mjs')
  assert.equal(point.status, 0, point.stderr)
  const gsf = read('hela-z.gsf')
  const offset = (gsf.indexOf(0) + 4) & ~3
  const height = (x, y) => gsf.readFloatLE(offset + 4 * (y * 300 + x))
  assert.equal(point.stdout.split('\n')[0], height(144, 81) + ' m')
  const npy = read('heights.npy')
  assert.equal(npy.subarray(1, 6).toString(), 'NUMPY')
  const start = npy[6] === 1 ? 10 + npy.readUInt16LE(8) : 12 + npy.readUInt32LE(8)
  assert.match(npy.toString('ascii', 0, start), /<f4.*False.*\(2,\s*3\)/)
  assert.equal(npy.length - start, 24)
  for (let i = 0; i < 6; i++) {
    assert.equal(npy.readFloatLE(start + i * 4), height(143 + i % 3, 81 + Math.floor(i / 3)))
  }
  console.log('Sample, unit and six original heights OK')

  const { outputFiles } = await tools('esbuild').build({
    stdin: { contents: prepare, resolveDir: work }, bundle: true, platform: 'browser',
    format: 'iife', globalName: 'example', write: false,
  })
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined })
  try {
    const page = await browser.newPage({ offline: true })
    await page.addScriptTag({ content: outputFiles[0].text })
    const data = await page.evaluate(async base64 => {
      const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
      const file = new File([bytes], 'geyser.jpg', { type: 'image/jpeg' })
      const { copy } = await window.example.prepareUpload(file)
      return [...new Uint8Array(await copy.arrayBuffer())]
    }, read('geyser.jpg').toString('base64'))
    await checkPhoto(Buffer.from(data), 1024, 683)
    console.log('Offline Chromium upload OK:', data.length, 'bytes')
  } finally {
    await browser.close()
  }
  const white = run('--input-type=module', '-e', `
    import { convert } from 'purejsimage'
    import { writeFile } from 'node:fs/promises'
    const out = await convert('alpha.webp', { format: 'jpeg', background: '#ffffff' })
    await writeFile('white.jpg', out.bytes, { flag: 'wx' })
  `)
  assert.equal(white.status, 0, white.stderr)
  await comparePixels(read('white.jpg'), sharp(read('alpha.webp')).flatten({ background: '#fff' }), 10)
  for (const [name, path] of Object.entries(inputs)) {
    assert.deepEqual(read(name), readFileSync(resolve(library, path)))
  }
  console.log('White background and all five unchanged inputs OK')
  const [major, minor] = version.split('.').map(Number)
  if (major || minor >= 30) await newSkills()
} finally {
  rmSync(work, { recursive: true, force: true })
}
