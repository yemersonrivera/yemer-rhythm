import { spawnSync } from 'node:child_process'
import { access, readFile, writeFile } from 'node:fs/promises'

function run(command, args) {
    const result = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32' })
    if (result.status !== 0) {
        throw new Error(`Command failed: ${command} ${args.join(' ')} (exit ${result.status})`)
    }
}

for (const script of [
    'skin:generate',
    'background:generate',
    'effect:generate',
    'particle:generate',
]) {
    run('npm', ['run', script])
}

run(process.execPath, ['scripts/create-demo-level.mjs'])

// Convert the community-provided osu!mania chart and attach its MP3 from the repository.
run(process.execPath, [
    'scripts/create-level.mjs',
    'Idol-oshi_no_ko.osu.txt',
    'idol-oshi-no-ko',
    'Idol — Oshi no Ko',
    'YOASOBI',
    'YEMER RHYTHM',
    '1',
    '0',
    'source/levels/anime-opening-01/cover.png',
    'audio.mp3',
])

run(process.execPath, [
    'scripts/prepare-engine-source.mjs',
    'yemer-original',
    'yemer-neon',
    'yemer-neon',
    'yemer-neon',
])

await writeFile('source/info.json', JSON.stringify({
    title: { en: 'YEMER RHYTHM' },
    description: { en: 'Original 2K / 3K / 4K rhythm charts for Sonolus.' },
    levels: { en: 'Levels' },
    engines: { en: 'Engines' },
    skins: { en: 'Skins' },
    backgrounds: { en: 'Backgrounds' },
    effects: { en: 'Effects' },
    particles: { en: 'Particles' },
}, null, 2) + '\n')

run('npx', ['sonolus-pack', '--input', 'source', '--output', 'pack'])

await access('pack/db.json')
await access('pack/repository')
const db = JSON.parse(await readFile('pack/db.json', 'utf8'))
for (const collection of ['engines', 'skins', 'backgrounds', 'effects', 'particles']) {
    if (!db[collection]?.some((item) => item.name === (collection === 'engines' ? 'yemer-mania' : ({
        skins: 'yemer-original',
        backgrounds: 'yemer-neon',
        effects: 'yemer-neon',
        particles: 'yemer-neon',
    })[collection]))) {
        throw new Error(`Generated pack is missing expected ${collection} entry`)
    }
}
console.log(JSON.stringify({
    status: 'packed',
    output: 'pack',
    engines: db.engines.length,
    skins: db.skins.length,
    backgrounds: db.backgrounds.length,
    effects: db.effects.length,
    particles: db.particles.length,
}, null, 2))
