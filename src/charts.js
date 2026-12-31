import { mcToLevelData, osuToMC } from 'sonolus-mania-engine'

/**
 * Convert an osu!mania .osu file into Sonolus Mania level data.
 * Only 2K, 3K, and 4K charts are accepted by YEMER RHYTHM.
 */
export function convertOsuManiaChart(osuText, offset = 0) {
    if (typeof osuText !== 'string' || !osuText.trim()) {
        throw new TypeError('El archivo .osu está vacío o no es texto.')
    }

    const mc = osuToMC(osuText)

    if (!Number.isInteger(mc.lanes) || mc.lanes < 2 || mc.lanes > 4) {
        throw new RangeError(`YEMER RHYTHM admite únicamente 2K, 3K y 4K; el chart indica ${mc.lanes}K.`)
    }

    if (!Array.isArray(mc.objects) || !mc.objects.some(object => object.type === 'tap' || object.type === 'hold')) {
        throw new Error('El chart no contiene notas ni cambios de BPM.')
    }

    if (!Number.isFinite(offset)) {
        throw new TypeError('El offset debe ser un número finito.')
    }

    for (const object of mc.objects) {
        if (!Number.isFinite(object.beat) || object.beat < 0) {
            throw new RangeError('El chart contiene un objeto con beat inválido.')
        }

        if (object.type === 'tap' || object.type === 'hold') {
            if (!Number.isFinite(object.lane) || object.lane < -(mc.lanes - 1) / 2 || object.lane > (mc.lanes - 1) / 2) {
                throw new RangeError('El chart contiene una nota fuera de sus carriles.')
            }
            if (object.type === 'hold' && (!Number.isFinite(object.tailBeat) || object.tailBeat <= object.beat)) {
                throw new RangeError('El chart contiene un hold con final inválido.')
            }
        }
    }

    return {
        lanes: mc.lanes,
        noteCount: mc.objects.filter(object => object.type === 'tap' || object.type === 'hold').length,
        levelData: mcToLevelData(mc, offset),
    }
}
