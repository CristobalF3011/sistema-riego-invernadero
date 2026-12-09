export default defineEventHandler(async (event) => {
    await requireUsuario(event)

    const id = Number(getRouterParam(event, 'id'))
    const query = getQuery(event)
    const tipo = String(query.tipo || '')

    if (!id || Number.isNaN(id)) {
        throw createError({ statusCode: 400, statusMessage: 'ID de dispositivo inválido.' })
    }

    if (tipo === 'sensor') {
        const sensor = await prisma.sensor.findUnique({
            where: { id_sensor: id },
            select: { id_zona_cultivo: true },
        })

        if (!sensor) {
            throw createError({ statusCode: 404, statusMessage: 'Sensor no encontrado.' })
        }

        // Verificar si hay alguna válvula regando actualmente en la misma zona cultivo
        const riegoActivoEnZona = await prisma.valvula.count({
            where: {
                id_zona_cultivo: sensor.id_zona_cultivo,
                estado_valvula: 1,
            },
        })

        if (riegoActivoEnZona > 0) {
            throw createError({
                statusCode: 400,
                statusMessage: 'No puedes desvincular este sensor mientras la zona se está regando. Detén el riego primero.',
            })
        }

        await prisma.$transaction([
            prisma.lecturaHumedad.deleteMany({ where: { id_sensor: id } }),
            prisma.alerta.updateMany({ where: { id_sensor: id }, data: { id_sensor: null } }),
            prisma.sensor.delete({ where: { id_sensor: id } }),
        ])
        return { ok: true }
    }

    if (tipo === 'valvula') {
        const valvula = await prisma.valvula.findUnique({
            where: { id_valvula: id },
            select: { estado_valvula: true },
        })

        if (!valvula) {
            throw createError({ statusCode: 404, statusMessage: 'Válvula no encontrada.' })
        }

        if (valvula.estado_valvula === 1) {
            throw createError({
                statusCode: 400,
                statusMessage: 'No puedes desvincular una válvula mientras está abierta regando. Detén el riego primero.',
            })
        }

        await prisma.$transaction([
            prisma.riego.updateMany({ where: { id_valvula: id }, data: { id_valvula: null } }),
            prisma.alerta.updateMany({ where: { id_valvula: id }, data: { id_valvula: null } }),
            prisma.valvula.delete({ where: { id_valvula: id } }),
        ])
        return { ok: true }
    }

    throw createError({ statusCode: 400, statusMessage: 'Tipo de dispositivo no válido.' })
})
