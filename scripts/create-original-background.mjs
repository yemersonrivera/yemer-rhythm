import { mkdir, writeFile } from 'node:fs/promises'
import { deflateSync } from 'node:zlib'
import { join } from 'node:path'

const WIDTH = 640
const HEIGHT = 360

function crc32(buffer) {
    let crc = 0xffffffff
    for (const byte of buffer) {
        crc ^= byte
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
    const body = Buffer.concat([Buffer.from(type), data])
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length)
    const checksum = Buffer.alloc(4)
    checksum.writeUInt32BE(crc32(body))
    return Buffer.concat([length, body, checksum])
}

function makePng() {
    const pixels = Buffer.alloc(WIDTH * HEIGHT * 4)
    const put = (x, y, r, g, b, a = 255) => {
        const i = (y * WIDTH + x) * 4
        pixels[i] = r; pixels[i + 1] = g; pixels[i + 2] = b; pixels[i + 3] = a
    }
    for (let y = 0; y < HEIGHT; y++) {
        for (let x = 0; x < WIDTH; x++) {
            const glow = Math.max(0, 1 - Math.hypot((x - 470) / 420, (y - 100) / 270))
            const lower = Math.max(0, 1 - Math.abs(y - 275) / 160)
            put(x, y,
                Math.round(7 + glow * 48 + lower * 7),
                Math.round(12 + glow * 18 + lower * 4),
                Math.round(30 + glow * 75 + lower * 22))
        }
    }
    const rect = (x, y, w, h, color) => {
        for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++)
            if (px >= 0 && py >= 0 && px < WIDTH && py < HEIGHT) put(px, py, ...color)
    }
    // Subtle neon grid and horizon lines.
    for (let x = 0; x < WIDTH; x += 40) rect(x, 0, 1, HEIGHT, [30, 65, 100, 90])
    for (let y = 0; y < HEIGHT; y += 40) rect(0, y, WIDTH, 1, [30, 65, 100, 90])
    rect(0, 274, WIDTH, 2, [75, 45, 145, 180])
    rect(0, 279, WIDTH, 1, [35, 170, 205, 130])
    // Decorative stars and small violet/cyan signal marks.
    for (let i = 0; i < 70; i++) {
        const x = (i * 97 + 31) % WIDTH
        const y = (i * 53 + 17) % 245
        const color = i % 3 === 0 ? [165, 120, 255, 220] : [80, 220, 245, 190]
        rect(x, y, i % 9 === 0 ? 3 : 2, i % 9 === 0 ? 3 : 2, color)
    }
    const header = Buffer.alloc(13)
    header.writeUInt32BE(WIDTH, 0); header.writeUInt32BE(HEIGHT, 4)
    header[8] = 8; header[9] = 6
    const rows = Buffer.alloc(HEIGHT * (1 + WIDTH * 4))
    for (let y = 0; y < HEIGHT; y++) {
        const offset = y * (1 + WIDTH * 4)
        rows[offset] = 0
        pixels.copy(rows, offset + 1, y * WIDTH * 4, (y + 1) * WIDTH * 4)
    }
    return Buffer.concat([
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0)),
    ])
}

export async function generateBackground(output = join('source', 'backgrounds', 'yemer-neon')) {
    const image = makePng()
    await mkdir(output, { recursive: true })
    await Promise.all([
        writeFile(join(output, 'item.json'), JSON.stringify({
            version: 2,
            title: { en: 'YEMER RHYTHM — Neon Horizon' },
            subtitle: { en: 'Original midnight neon background' },
            author: { en: 'YEMER' },
            tags: [],
        }, null, 2) + '\\n'),
        writeFile(join(output, 'data.json'), JSON.stringify({
            fit: 'contain',
            color: '#080d20',
        }, null, 2) + '\\n'),
        writeFile(join(output, 'configuration.json'), JSON.stringify({
            blur: 0,
            mask: '#00000000',
        }, null, 2) + '\\n'),
        writeFile(join(output, 'image.png'), image),
        writeFile(join(output, 'thumbnail.png'), image),
    ])
    return { output, image: [WIDTH, HEIGHT], bytes: image.length }
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
    console.log(JSON.stringify(await generateBackground(process.argv[2]), null, 2))
}
