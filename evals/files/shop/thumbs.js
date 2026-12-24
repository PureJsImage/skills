import sharp from 'sharp'
import { mkdir, readdir } from 'node:fs/promises'

await mkdir('thumbs', { recursive: true })
for (const name of await readdir('pictures')) {
  await sharp('pictures/' + name).resize({ width: 200 }).jpeg({ quality: 82 }).toFile('thumbs/' + name)
}
