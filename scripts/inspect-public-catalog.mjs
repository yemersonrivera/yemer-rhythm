import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'

const headers = { 'Sonolus-Version': '1.0.0', 'User-Agent': 'YEMER-RHYTHM-resource-inspector/1.0' }
const required = {
    skins: ['#STAGE_COVER', '#LANE', '#STAGE_LEFT_BORDER', '#STAGE_RIGHT_BORDER', '#JUDGMENT_LINE', '#NOTE_SLOT', '#NOTE_HEAD_CYAN', '#NOTE_HEAD_GREEN', '#NOTE_TAIL_GREEN', '#NOTE_CONNECTION_GREEN', '#GRID_NEUTRAL', '#GRID_PURPLE'],
    effects: ['#STAGE', '#PERFECT', '#GREAT', '#GOOD', '#HOLD'],
    particles: ['#LANE_LINEAR', '#NOTE_CIRCULAR_TAP_CYAN', '#NOTE_CIRCULAR_TAP_GREEN', '#NOTE_CIRCULAR_HOLD_GREEN'],
}

function findDescriptors(value, path = '$', output = []) {
    if (!value || typeof value !== 'object') return output
    if (typeof value.url === 'string' && typeof value.hash === 'string') {
        output.push({ path, url: value.url, hash: value.hash, size: value.size })
    }
    for (const [key, child] of Object.entries(value)) {
        if (child && typeof child === 'object') findDescriptors(child, `${path}.${key}`, output)
    }
    return output
}

async function getJson(url) {
    const response = await fetch(url, { headers })
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`)
    return response.json()
}

async function inspectDescriptorFiles(descriptors, candidate, server, category) {
    for (const descriptor of descriptors) {
        try {
            const response = await fetch(descriptor.url, { headers })
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            const bytes = Buffer.from(await response.arrayBuffer())
            const actualHash = createHash('sha1').update(bytes).digest('hex')
            console.log('FILE CHECK:', JSON.stringify({
                server, category, candidate, path: descriptor.path,
                expectedSize: descriptor.size ?? null, actualSize: bytes.length,
                expectedHash: descriptor.hash, actualHash, hashMatches: actualHash === descriptor.hash,
                gzip: bytes[0] === 0x1f && bytes[1] === 0x8b,
                contentType: response.headers.get('content-type'),
            }))
        } catch (error) {
            console.log('FILE INSPECTION FAILED:', server, category, candidate, descriptor.path, error.message)
        }
    }
}

async function inspectData(category, descriptor, candidate, server) {
    if (!descriptor) return
    try {
        const response = await fetch(descriptor.url, { headers })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const bytes = Buffer.from(await response.arrayBuffer())
        const decoded = bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes) : bytes
        const data = JSON.parse(decoded.toString('utf8'))
        let names = []
        if (category === 'skins') names = (data.sprites ?? []).map(item => item.name)
        if (category === 'effects') names = (data.clips ?? []).map(item => item.name)
        if (category === 'particles') names = (data.effects ?? []).map(item => item.name)
        const matches = (required[category] ?? []).filter(name => names.includes(name))
        const missing = (required[category] ?? []).filter(name => !names.includes(name))
        console.log('DATA CHECK:', JSON.stringify({
            server, category, candidate, url: descriptor.url,
            gzip: bytes[0] === 0x1f && bytes[1] === 0x8b,
            keys: Object.keys(data), matchCount: matches.length, matches,
            requiredCount: (required[category] ?? []).length, missing,
            names: category === 'backgrounds' ? [] : names.slice(0, 100),
        }))
    } catch (error) {
        console.log('DATA INSPECTION FAILED:', server, category, candidate, error.message)
    }
}

async function inspectServer(server, base, fixedCandidates = {}) {
    for (const category of ['skins', 'backgrounds', 'effects', 'particles']) {
        console.log(`\n=== ${server} / ${category} ===`)
        const candidates = new Set(fixedCandidates[category] ?? [])
        let scannedItems = 0
        for (let page = 0; page < 5; page++) {
            try {
                const listing = await getJson(`${base}/${category}/list?page=${page}`)
                const items = Array.isArray(listing.items) ? listing.items : []
                scannedItems += items.length
                for (const entry of items) {
                    const name = entry.name ?? entry.item?.name
                    if (name) candidates.add(name)
                }
                if (items.length === 0 || items.length < 30) break
            } catch (error) {
                console.log('catalog listing failed:', server, category, `page=${page}`, error.message)
                break
            }
        }
        console.log('catalog items scanned:', scannedItems, 'unique candidates:', candidates.size)

        for (const name of candidates) {
            try {
                const detail = await getJson(`${base}/${category}/${encodeURIComponent(name)}`)
                const item = detail.item ?? detail
                const descriptors = findDescriptors(item)
                const data = descriptors.find(resource => resource.path.endsWith('.data'))
                    ?? descriptors.find(resource => resource.path === '$.data')
                console.log('candidate:', JSON.stringify({ server, category, name, title: item.title, version: item.version }))
                console.log('RESOURCE DESCRIPTORS:', JSON.stringify({
                    server, category, candidate: name,
                    descriptors: descriptors.map(({ path, url, hash, size }) => ({ path, url, hash, size })),
                }))
                await inspectDescriptorFiles(descriptors, name, server, category)
                await inspectData(category, data, name, server)
            } catch (error) {
                console.log('detail inspection failed:', server, category, name, error.message)
            }
        }
    }
}

await inspectServer('Haneoka', 'https://haneoka.org/sonolus')
await inspectServer(
    'Next SEKAI',
    'https://coconut.sonolus.com/next-sekai/sonolus',
    { skins: ['coconut-next-sekai-422', 'coconut-next-sekai-423', 'coconut-next-sekai-426', 'coconut-next-sekai-2', 'coconut-next-sekai-1'] },
)
