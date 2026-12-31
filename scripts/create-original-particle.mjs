import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { deflateSync } from 'node:zlib'

const WIDTH = 128
const HEIGHT = 32
const EFFECTS = [
    '#LANE_LINEAR',
    '#NOTE_CIRCULAR_TAP_CYAN',
    '#NOTE_CIRCULAR_TAP_GREEN',
    '#NOTE_CIRCULAR_HOLD_GREEN',
]
const SPRITE_SIZE = 32

function crc32(buffer) {
    let crc = 0xffffffff
    for (const byte of buffer) {
        crc ^= byte
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
    const name = Buffer.from(type)
    const body = Buffer.concat([name, data])
    const length = Buffer.alloc(4); length.writeUInt32BE(data.length)
    const checksum = Buffer.alloc(4); checksum.writeUInt32BE(crc32(body))
    return Buffer.concat([length, body, checksum])
}

function encodePng(width, height, pixels) {
    const header = Buffer.alloc(13)
    header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4)
    header[8] = 8; header[9] = 6
    const rows = Buffer.alloc(height * (1 + width * 4))
    for (let y = 0; y < height; y++) {
        const offset = y * (1 + width * 4)
        rows[offset] = 0
        pixels.copy(rows, offset + 1, y * width * 4, (y + 1) * width * 4)
    }
    return Buffer.concat([
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0)),
    ])
}

function makeTexture() {
    const pixels = Buffer.alloc(WIDTH * HEIGHT * 4)
    const set = (x, y, color) => {
        const i = (y * WIDTH + x) * 4
        pixels[i] = color[0]; pixels[i + 1] = color[1]
        pixels[i + 2] = color[2]; pixels[i + 3] = color[3]
    }
    for (let sprite = 0; sprite < 4; sprite++) {
        const ox = sprite * SPRITE_SIZE
        for (let y = 0; y < SPRITE_SIZE; y++) for (let x = 0; x < SPRITE_SIZE; x++) {
            const dx = x - 15.5, dy = y - 15.5
            const radius = Math.sqrt(dx * dx + dy * dy)
            let alpha = 0
            if (sprite === 0) alpha = x >= 14 && x <= 17 ? Math.max(0, 180 - Math.abs(y - 15) * 5) : 0
            else if (sprite === 1) alpha = radius <= 14 ? Math.round(230 * (1 - radius / 19)) : 0
            else if (sprite === 2) alpha = radius <= 13 ? Math.round(230 * (1 - radius / 18)) : 0
            else alpha = (Math.abs(dx) <= 4 || Math.abs(dy) <= 4) && radius <= 15 ? 220 : 0
            const tint = sprite === 2 ? [139, 245, 174] : [52, 220, 245]
            set(ox + x, y, [...tint, alpha])
        }
    }
    return pixels
}

const identityTransform = () => Object.fromEntries(
    ['x1', 'y1', 'x2', 'y2', 'x3', 'y3', 'x4', 'y4'].map((key) => [key, { [key]: 1 }]),
)
const property = (from, to, ease = 'outCubic') => ({ from, to, ease })
const particle = (sprite, color, xFrom, xTo, yFrom, yTo, size = 0.12) => ({
    sprite, color, start: 0, duration: 1,
    x: property({ c: xFrom }, { c: xTo }),
    y: property({ c: yFrom }, { c: yTo }),
    w: property({ c: size }, { c: size * 0.25 }),
    h: property({ c: size }, { c: size * 0.25 }),
    r: property({ c: 0 }, { c: 1.2 }),
    a: property({ c: 1 }, { c: 0 }),
})

function makeEffects() {
    return [
        { name: EFFECTS[0], transform: identityTransform(), groups: [{ count: 1, particles: [particle(0, '#34DCF5', 0, 0, -0.2, 0.2, 0.18)] }] },
        { name: EFFECTS[1], transform: identityTransform(), groups: [{ count: 1, particles: Array.from({ length: 8 }, (_, i) => {
            const angle = i * Math.PI / 4
            return particle(1, '#34DCF5', 0, Math.cos(angle) * 0.55, 0, Math.sin(angle) * 0.55, 0.16)
        }) }] },
        { name: EFFECTS[2], transform: identityTransform(), groups: [{ count: 1, particles: Array.from({ length: 8 }, (_, i) => {
            const angle = i * Math.PI / 4
            return particle(2, '#8BF5AE', 0, Math.cos(angle) * 0.5, 0, Math.sin(angle) * 0.5, 0.16)
        }) }] },
        { name: EFFECTS[3], transform: identityTransform(), groups: [{ count: 1, particles: [particle(3, '#8BF5AE', 0, 0, -0.12, 0.12, 0.22)] }] },
    ]
}

export async function generateParticle(output = join('source', 'particles', 'yemer-neon')) {
    const pixels = encodePng(WIDTH, HEIGHT, makeTexture())
    const data = {
        width: WIDTH, height: HEIGHT, interpolation: true,
        sprites: EFFECTS.map((_, index) => ({ x: index * SPRITE_SIZE, y: 0, w: SPRITE_SIZE, h: SPRITE_SIZE })),
        effects: makeEffects(),
    }
    await mkdir(output, { recursive: true })
    await Promise.all([
        writeFile(join(output, 'item.json'), JSON.stringify({
            version: 3,
            title: { en: 'YEMER RHYTHM — Neon Particles' },
            subtitle: { en: 'Original Mania particle effects' },
            author: { en: 'YEMER' },
            tags: [],
        }, null, 2) + '\n'),
        writeFile(join(output, 'data.json'), JSON.stringify(data, null, 2) + '\n'),
        writeFile(join(output, 'texture.png'), pixels),
        writeFile(join(output, 'thumbnail.png'), pixels),
    ])
    return { output, effects: EFFECTS.length, sprites: data.sprites.length, texture: [WIDTH, HEIGHT] }
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
    console.log(JSON.stringify(await generateParticle(process.argv[2]), null, 2))
}
