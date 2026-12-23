// Operator only. Review browser submissions before running in an isolated test environment.
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const [checkout, id, run] = process.argv.slice(2)
assert(run, 'Usage: node evals/grade.mjs CHECKOUT TASK RUN_DIR')
const root = realpathSync(run)
const load = name => import(pathToFileURL(resolve(checkout, 'benchmark/agent-tasks', name + '.ts')))
const { tasks, prompt } = await load('tasks')
const { source, digest } = await load('inputs')
const { grade } = await load('score')
const { page, input, files } = tasks[id]
const bytes = source(id)
assert.equal(digest(readFileSync(join(root, input))), digest(bytes), 'Original changed')
assert.equal(readFileSync(join(root, 'TASK.md'), 'utf8'), prompt(id))
// The task names index.html but leaves the containing folder open.
const site = existsSync(join(root, 'index.html')) ? root : join(root, 'answer')
const folder = page ? mkdtempSync(join(tmpdir(), 'downloads-')) : join(root, 'answer')

async function download() {
  const { chromium } = createRequire(resolve(checkout, 'package.json'))('playwright')
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined })
  try {
    const tab = await browser.newPage({ serviceWorkers: 'block' })
    tab.setDefaultTimeout(30000)
    const origin = 'http://submission.test'
    await tab.route('**/*', async route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || !/\.(html|m?js|css)$/i.test(url.pathname)) return route.abort()
      const path = join(site, decodeURIComponent(url.pathname))
      if (!existsSync(path) || !realpathSync(path).startsWith(site + sep)) return route.abort()
      await route.fulfill({ path })
    })
    await tab.goto(origin + '/index.html')
    const mime = { jpg: 'image/jpeg', webp: 'image/webp', gsf: 'application/octet-stream', png: 'image/png' }
    await tab.locator('input[type=file]').first().setInputFiles({
      name: input, mimeType: mime[input.split('.').pop()], buffer: bytes,
    })
    for (const name of files) {
      const link = tab.locator('a[href]:not([hidden])[download="' + name + '"]')
      const [file] = await Promise.all([tab.waitForEvent('download'), link.click()])
      assert.equal(file.suggestedFilename(), name)
      await file.saveAs(join(folder, name))
    }
  } finally {
    await browser.close()
  }
}

try {
  if (page && existsSync(join(site, 'index.html'))) await download()
  const artifacts = {}
  const result = await grade(id, folder)
  for (const name of files) {
    const path = join(folder, name)
    if (!existsSync(path) || result.verdict === 'invalid-output') continue
    const data = readFileSync(path)
    artifacts[name] = { bytes: data.length, sha256: digest(data) }
  }
  console.log(JSON.stringify({ id, ...result, artifacts }))
  if (!['pass', 'refused-correctly'].includes(result.verdict)) process.exitCode = 1
} finally {
  if (page) rmSync(folder, { recursive: true, force: true })
}
