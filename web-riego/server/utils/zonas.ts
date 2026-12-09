import { PRIORIDADES_RIEGO } from '#shared/utils/catalogos'

// Normaliza y valida el formulario de zona
export function validarDatosZona(body: any) {
    const resumen = typeof body?.resumen === 'string' ? body.resumen.trim() : ''
    const prioridad = Number(body?.prioridad)

    if (!resumen) {
        throw createError({ statusCode: 400, statusMessage: 'El resumen de la zona es obligatorio.' })
    }
    if (resumen.length > 150) {
        throw createError({ statusCode: 400, statusMessage: 'El resumen no puede superar los 150 caracteres.' })
    }
    if (!PRIORIDADES_RIEGO.some(p => p.value === prioridad)) {
        throw createError({ statusCode: 400, statusMessage: 'Debes seleccionar una prioridad de riego válida.' })
    }

    return { resumen, prioridad }
}

// Qué datos de la zona se devuelven al frontend
export const ZONA_INCLUDE = {
    zonas_cultivos: {
        orderBy: { id_zona_cultivo: 'asc' },
        include: {
            cultivo: { select: { id_cultivo: true, nombre_cultivo: true, humedad_min_req: true, humedad_max_req: true } },
            _count: { select: { sensores: true, valvulas: true } },
        },
    },
} as const
