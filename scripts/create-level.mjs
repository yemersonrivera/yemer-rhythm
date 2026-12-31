import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { convertOsuManiaChart } from '../src/charts.js'
import { buildSonolusLevel } from '../src/level.js'

const [chartPath, name, title, artists, author, ratingText = '1', offsetText = '0'] =
    process.argv.slice(2)

if (!chartPath || !name || !title || !artists || !author) {
    console.error(
        'Uso: node scripts/create-level.mjs <chart.osu> <nombre> <título> <artistas> <autor> [dificultad] [offset]',
    )
    process.exit(1)
}

const rating = Number(ratingText)
const offset = Number(offsetText)
if (!Number.isFinite(rating) || !Number.isFinite(offset)) {
    throw new TypeError('La dificultad y el offset deben ser números finitos.')
}

const osuText = await readFile(resolve(chartPath), 'utf8')
const converted = convertOsuManiaChart(osuText, offset)
const level = buildSonolusLevel({
    name,
    title,
    artists,
    author,
    rating,
    levelData: converted.levelData,
})

const outputDir = resolve('source', 'levels', level.name)
await mkdir(outputDir, { recursive: true })
await Promise.all([
    writeFile(resolve(outputDir, 'item.json'), JSON.stringify(level.item, null, 2) + '\n'),
    writeFile(resolve(outputDir, 'data.json'), JSON.stringify(level.data) + '\n'),
])

console.log(`Nivel ${title} creado en ${outputDir}`)
console.log(`Carriles: ${converted.lanes}K | Notas: ${converted.noteCount}`)
console.log('Faltan cover.png y bgm.mp3 antes de publicar el nivel.')
