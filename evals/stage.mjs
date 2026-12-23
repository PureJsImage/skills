// Stage one matched pair. Use only temporary folders, with no unrelated tools or instructions.
import { cpSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const [checkout, consumer, id, plain, assisted] = process.argv.slice(2)
assert(assisted, 'Usage: node evals/stage.mjs CHECKOUT CONSUMER TASK NEW_PLAIN_DIR NEW_SKILL_DIR')
const modules = resolve(consumer, 'node_modules')
const library = join(modules, 'purejsimage')
const version = JSON.parse(readFileSync(join(library, 'package.json'))).version
assert.equal(version, '0.29.0')
const { stage } = await import(pathToFileURL(resolve(checkout, 'benchmark/agent-tasks/inputs.ts')))
const name = 'image-processing-with-purejsimage'
for (const dest of [plain, assisted]) {
  stage(id, dest)
  mkdirSync(join(dest, 'node_modules'))
  for (const tool of ['purejsimage', 'esbuild', 'playwright', 'sharp']) {
    const from = tool === 'purejsimage' ? library : resolve(checkout, 'node_modules', tool)
    symlinkSync(from, join(dest, 'node_modules', tool), 'dir')
  }
  mkdirSync(join(dest, 'node_modules/.bin'))
  symlinkSync('../purejsimage/dist/analysis/measurements/cli.js', join(dest, 'node_modules/.bin/purejsimage'))
  symlinkSync('../esbuild/bin/esbuild', join(dest, 'node_modules/.bin/esbuild'))
  let inventory = 'Installed npm packages include esbuild, playwright, purejsimage 0.29.0 and sharp. Use any available local tools.\n'
  if (dest === assisted) {
    const skill = '.agents/skills/' + name
    cpSync(new URL('../skills/' + name, import.meta.url), join(dest, skill), { recursive: true })
    const description = readFileSync(join(dest, skill, 'SKILL.md'), 'utf8').match(/^description: (.+)$/m)[1]
    inventory += 'Optional skill: ' + skill + '/SKILL.md\n' + description + '\n'
  }
  writeFileSync(join(dest, 'TOOLS.md'), inventory)
}
