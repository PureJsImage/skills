// Local only. Read fixtures and dev tools from a sibling library checkout.
// Run the Markdown examples against a separately installed npm package.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const [library, consumer] = process.argv.slice(2)
assert(library && consumer, 'Usage: node evals/recipes.mjs LIBRARY_CHECKOUT CONSUMER_PROJECT')
assert.equal(JSON.parse(readFileSync(resolve(consumer, 'node_modules/purejsimage/package.json'))).version, '0.29.0')
const tools = createRequire(resolve(library, 'package.json'))
const sharp = tools('sharp')
const { chromium } = tools('playwright')
const work = mkdtempSync(resolve(consumer, 'image-test-'))
const refs = new URL('../skills/image-processing-with-purejsimage/references/', import.meta.url)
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
} finally {
  rmSync(work, { recursive: true, force: true })
}
