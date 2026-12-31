import { gunzipSync } from 'node:zlib'

const base = 'https://haneoka.org/sonolus'
const categories = ['skins', 'backgrounds', 'effects', 'particles']
const headers = { 'Sonolus-Version': '1.0.0', 'User-Agent': 'YEMER-RHYTHM-resource-inspector/1.0' }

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

async function inspectData(category, descriptor) {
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
        console.log('DATA CHECK:', JSON.stringify({
            category,
            url: descriptor.url,
            gzip: bytes[0] === 0x1f && bytes[1] === 0x8b,
            keys: Object.keys(data),
            names: names.slice(0, 100),
        }))
    } catch (error) {
        console.log('DATA INSPECTION FAILED:', category, descriptor.url, error.message)
    }
}

for (const category of categories) {
    console.log(`\n=== ${category} ===`)
    try {
        const listing = await getJson(`${base}/${category}/list?page=0`)
        const items = Array.isArray(listing.items) ? listing.items : []
        console.log('items on first page:', items.length)
        for (const entry of items.slice(0, 4)) {
            const name = entry.name ?? entry.item?.name
            console.log('candidate:', JSON.stringify({ name, title: entry.title, version: entry.version, source: entry.source }))
            if (!name) continue
            try {
                const detail = await getJson(`${base}/${category}/${encodeURIComponent(name)}`)
                const item = detail.item ?? detail
                const descriptors = findDescriptors(item)
                console.log('item keys:', Object.keys(item).join(', '))
                console.log('resource descriptors:', JSON.stringify(descriptors))
                const data = descriptors.find(resource => resource.path.endsWith('.data'))
                    ?? descriptors.find(resource => resource.path === '$.data')
                await inspectData(category, data)
            } catch (error) {
                console.log('detail inspection failed:', error.message)
            }
        }
    } catch (error) {
        console.log('catalog inspection failed:', error.message)
    }
}
