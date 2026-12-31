import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { deflateSync, gzipSync } from 'node:zlib'

const WIDTH = 256
const HEIGHT = 192
const CELL = 64
const SPRITES = [
    '#STAGE_COVER', '#LANE', '#STAGE_LEFT_BORDER', '#STAGE_RIGHT_BORDER',
    '#JUDGMENT_LINE', '#NOTE_SLOT', '#NOTE_HEAD_CYAN', '#NOTE_HEAD_GREEN',
    '#NOTE_TAIL_GREEN', '#NOTE_CONNECTION_GREEN', '#GRID_NEUTRAL', '#GRID_PURPLE',
]

function crc32(buffer) {
    let crc = 0xffffffff
    for (const byte of buffer) {
        crc ^= byte
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    return (crc ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
    const name = Buffer.from(type)
    const body = Buffer.concat([name, data])
    const header = Buffer.alloc(4)
    header.writeUInt32BE(data.length)
    const checksum = Buffer.alloc(4)
    checksum.writeUInt32BE(crc32(body))
    return Buffer.concat([header, body, checksum])
}

function encodePng(width, height, pixels) {
    const header = Buffer.alloc(13)
    header.writeUInt32BE(width, 0)
    header.writeUInt32BE(height, 4)
    header[8] = 8
    header[9] = 6
    const rows = Buffer.alloc(height * (1 + width * 4))
    for (let y = 0; y < height; y++) {
        const offset = y * (1 + width * 4)
        rows[offset] = 0
        pixels.copy(rows, offset + 1, y * width * 4, (y + 1) * width * 4)
    }
    return Buffer.concat([
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        pngChunk('IHDR', header),
        pngChunk('IDAT', deflateSync(rows)),
        pngChunk('IEND', Buffer.alloc(0)),
    ])
}

function makeTexture() {
    const pixels = Buffer.alloc(WIDTH * HEIGHT * 4)
    const set = (x, y, color) => {
        if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return
        const i = (y * WIDTH + x) * 4
        pixels[i] = color[0]; pixels[i + 1] = color[1]
        pixels[i + 2] = color[2]; pixels[i + 3] = color[3] ?? 255
    }
    const rect = (x, y, w, h, color) => {
        for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) set(px, py, color)
    }
    const circle = (cx, cy, radius, color) => {
        for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++)
            if (x * x + y * y <= radius * radius) set(cx + x, cy + y, color)
    }
    const cyan = [52, 220, 245, 255]
    const green = [139, 245, 174, 255]
    const dark = [12, 18, 38, 255]
    const white = [235, 248, 255, 255]
    const purple = [160, 105, 255, 255]

    // Stage cover: original midnight-blue and violet pixel pattern.
    rect(0, 0, 64, 64, dark)
    for (let i = 0; i < 8; i++) {
        rect(4 + i * 7, 6 + (i % 3) * 5, 3, 3, purple)
        rect(7 + i * 6, 42 - (i % 4) * 5, 2, 2, cyan)
    }
    rect(8, 52, 48, 3, purple); rect(12, 57, 40, 2, cyan)

    // Lane and side borders.
    rect(64, 0, 64, 64, [15, 24, 48, 180]); rect(94, 0, 2, 64, [52, 220, 245, 180])
    rect(128, 0, 64, 64, [0, 0, 0, 0]); rect(188, 0, 4, 64, purple)
    rect(192, 0, 64, 64, [0, 0, 0, 0]); rect(192, 0, 4, 64, purple)

    // Judgment line and receptor.
    rect(0, 64, 64, 64, [0, 0, 0, 0])
    rect(2, 94, 60, 4, white); rect(2, 92, 60, 1, cyan)
    rect(64, 64, 64, 64, [0, 0, 0, 0])
    rect(76, 84, 40, 24, [20, 50, 76, 255]); rect(80, 88, 32, 16, cyan)
    rect(84, 92, 24, 8, white)

    // Cyan and green note heads.
    rect(128, 64, 64, 64, [0, 0, 0, 0])
    circle(160, 96, 24, [12, 90, 112, 255]); circle(160, 96, 19, cyan)
    rect(151, 93, 18, 6, white)
    rect(192, 64, 64, 64, [0, 0, 0, 0])
    circle(224, 96, 24, [32, 100, 66, 255]); circle(224, 96, 19, green)
    rect(215, 93, 18, 6, white)

    // Hold tail and connection.
    rect(0, 128, 64, 64, [0, 0, 0, 0])
    rect(27, 128, 10, 64, [35, 130, 85, 255]); rect(30, 128, 4, 64, green)
    rect(64, 128, 64, 64, [0, 0, 0, 0])
    rect(92, 128, 8, 64, green); rect(86, 128, 20, 6, white); rect(86, 186, 20, 6, white)

    // Preview grid sprites.
    rect(128, 128, 64, 64, [0, 0, 0, 0])
    for (let i = 0; i < 64; i += 16) { rect(128 + i, 128, 1, 64, [150, 170, 195, 190]); rect(128, 128 + i, 64, 1, [150, 170, 195, 190]) }
    rect(192, 128, 64, 64, [0, 0, 0, 0])
    for (let i = 0; i < 64; i += 16) { rect(192 + i, 128, 1, 64, [160, 105, 255, 220]); rect(192, 128 + i, 64, 1, [160, 105, 255, 220]) }
    return pixels
}

export async function generateSkin(output = join('source', 'skins', 'yemer-original')) {
    const pixels = makeTexture()
    const texture = encodePng(WIDTH, HEIGHT, pixels)
    const sprites = SPRITES.map((name, index) => ({
        name,
        x: (index % 4) * CELL,
        y: Math.floor(index / 4) * CELL,
        w: CELL,
        h: CELL,
        transform: {
            x1: { x1: 1 }, y1: { y1: 1 },
            x2: { x2: 1 }, y2: { y2: 1 },
            x3: { x3: 1 }, y3: { y3: 1 },
            x4: { x4: 1 }, y4: { y4: 1 },
        },
    }))
    const data = gzipSync(Buffer.from(JSON.stringify({
        width: WIDTH, height: HEIGHT, interpolation: false, sprites,
    })))
    await mkdir(output, { recursive: true })
    await Promise.all([
        writeFile(join(output, 'item.json'), JSON.stringify({
            version: 4,
            title: { en: 'YEMER RHYTHM — Neon Grid' },
            subtitle: { en: 'Original Mania skin' },
            author: { en: 'YEMER' },
            tags: [],
        }, null, 2) + '\n'),
        writeFile(join(output, 'data.json'), data),
        writeFile(join(output, 'texture.png'), texture),
        writeFile(join(output, 'thumbnail.png'), texture),
    ])
    return { output, sprites: SPRITES.length, texture: [WIDTH, HEIGHT], dataBytes: data.length }
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
    console.log(JSON.stringify(await generateSkin(process.argv[2]), null, 2))
}
