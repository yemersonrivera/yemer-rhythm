/**
 * Build the source files for one Sonolus level.
 *
 * The official @sonolus/pack CLI processes data.json and creates the
 * compressed repository resource. Keep LevelData as plain JSON here.
 */
export function buildSonolusLevel({
    name,
    title,
    artists,
    author,
    rating = 0,
    engine = 'yemer-mania',
    levelData,
}) {
    if (typeof name !== 'string' || !/^[a-z0-9][a-z0-9_-]*$/.test(name)) {
        throw new TypeError('El nombre del nivel debe usar minúsculas, números, guiones o guiones bajos.')
    }

    for (const [field, value] of Object.entries({ title, artists, author, engine })) {
        if (typeof value !== 'string' || !value.trim()) {
            throw new TypeError(`El campo ${field} es obligatorio.`)
        }
    }

    if (!Number.isFinite(rating) || rating < 0) {
        throw new RangeError('La dificultad debe ser un número finito no negativo.')
    }

    if (
        !levelData ||
        typeof levelData !== 'object' ||
        !Number.isFinite(levelData.bgmOffset) ||
        !Array.isArray(levelData.entities)
    ) {
        throw new TypeError('Los datos del nivel no tienen el formato LevelData de Sonolus.')
    }

    const item = {
        version: 1,
        rating,
        engine,
        useSkin: { useDefault: true },
        useBackground: { useDefault: true },
        useEffect: { useDefault: true },
        useParticle: { useDefault: true },
        title,
        artists,
        author,
        tags: [],
    }

    return { name, item, data: levelData }
}
