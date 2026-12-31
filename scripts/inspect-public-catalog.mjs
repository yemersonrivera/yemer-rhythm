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

for (const category of categories) {
    console.log(`\n=== ${category} ===`)
    try {
        const listing = await getJson(`${base}/${category}/list?page=0`)
        const items = Array.isArray(listing.items) ? listing.items : []
        console.log('list keys:', Object.keys(listing).join(', '))
        console.log('items on first page:', items.length)
        for (const entry of items.slice(0, 3)) {
            const name = entry.name ?? entry.item?.name
            console.log('candidate:', JSON.stringify({ name, title: entry.title, version: entry.version, source: entry.source }))
            if (!name) continue
            try {
                const detail = await getJson(`${base}/${category}/${encodeURIComponent(name)}`)
                const descriptors = findDescriptors(detail)
                console.log('detail keys:', Object.keys(detail).join(', '))
                console.log('item keys:', Object.keys(detail.item ?? {}).join(', '))
                console.log('resource descriptors:', JSON.stringify(descriptors))
            } catch (error) {
                console.log('detail inspection failed:', error.message)
            }
        }
    } catch (error) {
        console.log('catalog inspection failed:', error.message)
    }
}
