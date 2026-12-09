export default defineEventHandler(async (event) => {
    const usuario = await requireUsuario(event)

    const query = getQuery(event)
    const tipo = String(query.tipo || '') as 'riegos' | 'alertas' | 'consumo'
    const idZona = query.id_zona ? Number(query.id_zona) : undefined
    const tipoActivacion = query.tipo_activacion ? Number(query.tipo_activacion) : undefined
    const fechaDesde = query.fecha_desde ? String(query.fecha_desde) : ''
    const fechaHasta = query.fecha_hasta ? String(query.fecha_hasta) : ''

    const tieneAlMenosUnFiltro = Boolean(idZona || tipoActivacion || fechaDesde || fechaHasta)

    if (!tieneAlMenosUnFiltro) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Debes elegir al menos un filtro antes de eliminar registros.',
        })
    }

    if (tipo === 'alertas') {
        const whereAlerta: any = {}

        if (idZona) {
            whereAlerta.id_zona = idZona
        }
        if (fechaDesde || fechaHasta) {
            whereAlerta.fecha_hora = {}
            if (fechaDesde) whereAlerta.fecha_hora.gte = new Date(`${fechaDesde}T00:00:00`)
            if (fechaHasta) whereAlerta.fecha_hora.lte = new Date(`${fechaHasta}T23:59:59`)
        }

        const res = await prisma.alerta.deleteMany({ where: whereAlerta })
        return { ok: true, eliminados: res.count }
    }

    if (tipo === 'riegos' || tipo === 'consumo') {
        if (usuario.rol !== 1) {
            throw createError({
                statusCode: 403,
                statusMessage: 'Solo un Administrador puede eliminar el historial de riegos.',
            })
        }

        const whereRiego: any = {}

        if (idZona) {
            whereRiego.id_zona = idZona
        }
        if (tipoActivacion) {
            whereRiego.tipo_activacion = tipoActivacion
        }
        if (fechaDesde || fechaHasta) {
            whereRiego.fecha_hora_inicio = {}
            if (fechaDesde) whereRiego.fecha_hora_inicio.gte = new Date(`${fechaDesde}T00:00:00`)
            if (fechaHasta) whereRiego.fecha_hora_inicio.lte = new Date(`${fechaHasta}T23:59:59`)
        }

        const res = await prisma.riego.deleteMany({ where: whereRiego })
        return { ok: true, eliminados: res.count }
    }

    throw createError({ statusCode: 400, statusMessage: 'Vista de reporte no válida.' })
})
