import express from 'express'
import { Sonolus } from '@sonolus/express'
import { fileURLToPath } from 'node:url'

const app = express()
const port = Number(process.env.PORT ?? 3000)
const publicAddress = process.env.PUBLIC_ADDRESS ?? process.env.RENDER_EXTERNAL_URL

if (!publicAddress) {
    throw new Error('Define PUBLIC_ADDRESS con la URL pública del servidor antes de iniciar.')
}

const sonolus = new Sonolus({
    address: publicAddress,
    fallbackLocale: 'en',
})

sonolus.load('./pack')

app.get('/health', (_request, response) => {
    response.json({
        status: 'ok',
        name: 'YEMER RHYTHM',
        catalog: 'not-configured',
    })
})

app.get(['/editor', '/editor/'], (_request, response) => {
    response.sendFile(fileURLToPath(new URL('../public/editor.html', import.meta.url)))
})

app.use(sonolus.router)

app.listen(port, '0.0.0.0', () => {
    console.log(`YEMER RHYTHM escuchando en el puerto ${port}`)
})
