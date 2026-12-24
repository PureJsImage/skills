// Stage one matched pair. Use only temporary folders, with no unrelated tools or instructions.
import { cpSync, mkdirSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

// Without VERSION this expects 0.29.0, as in the record of skill 0.1.0.
const [checkout, consumer, id, plain, assisted, expected = '0.29.0'] = process.argv.slice(2)
assert(assisted, 'Usage: node evals/stage.mjs CHECKOUT CONSUMER TASK NEW_PLAIN_DIR NEW_SKILL_DIR [VERSION]')
const modules = resolve(consumer, 'node_modules')
const library = join(modules, 'purejsimage')
const { version } = JSON.parse(readFileSync(join(library, 'package.json')))
assert.equal(version, expected, 'Another version of purejsimage is installed')
const { stage } = await import(pathToFileURL(resolve(checkout, 'benchmark/agent-tasks/inputs.ts')))
const skills = fileURLToPath(new URL('../skills', import.meta.url))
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
  let inventory = `Installed npm packages include esbuild, playwright, purejsimage ${version} and sharp. Use any available local tools.\n`
  if (dest === assisted) {
    for (const name of readdirSync(skills).sort()) {
      const skill = '.agents/skills/' + name
      cpSync(join(skills, name), join(dest, skill), { recursive: true })
      const description = readFileSync(join(dest, skill, 'SKILL.md'), 'utf8').match(/^description: (.+)$/m)[1]
      inventory += 'Optional skill: ' + skill + '/SKILL.md\n' + description + '\n'
    }
  }
  writeFileSync(join(dest, 'TOOLS.md'), inventory)
}
