import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { convertOsuManiaChart } from '../src/charts.js'
import { buildSonolusLevel } from '../src/level.js'

const [
    chartPath,
    name,
    title,
    artists,
    author,
    ratingText = '1',
    offsetText = '0',
    coverPath,
    bgmPath,
] = process.argv.slice(2)

if (!chartPath || !name || !title || !artists || !author) {
    console.error(
        'Uso: node scripts/create-level.mjs <chart.osu> <nombre> <título> <artistas> <autor> [dificultad] [offset] [cover.png bgm.mp3]',
    )
    process.exit(1)
}

if (Boolean(coverPath) !== Boolean(bgmPath)) {
    throw new TypeError('Debes indicar juntos los archivos cover.png y bgm.mp3.')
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

const writes = [
    writeFile(resolve(outputDir, 'item.json'), JSON.stringify(level.item, null, 2) + '\n'),
    writeFile(resolve(outputDir, 'data.json'), JSON.stringify(level.data) + '\n'),
]

if (coverPath && bgmPath) {
    writes.push(
        copyFile(resolve(coverPath), resolve(outputDir, 'cover.png')),
        copyFile(resolve(bgmPath), resolve(outputDir, 'bgm.mp3')),
    )
}

await Promise.all(writes)

console.log(`Nivel ${title} creado en ${outputDir}`)
console.log(`Carriles: ${converted.lanes}K | Notas: ${converted.noteCount}`)
console.log(
    coverPath && bgmPath
        ? 'Portada y audio copiados al nivel. Verifica que los archivos sean válidos y tengas permiso para usarlos.'
        : 'Faltan cover.png y bgm.mp3 antes de publicar el nivel.',
)
