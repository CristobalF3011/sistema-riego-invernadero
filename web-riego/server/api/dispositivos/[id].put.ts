export default defineEventHandler(async (event) => {
    await requireUsuario(event)

    const id = Number(getRouterParam(event, 'id'))
    const body = await readBody(event)
    const tipo = String(body?.tipo || '')
    const idZonaCultivo = Number(body?.id_zona_cultivo)

    if (!id || Number.isNaN(id)) {
        throw createError({ statusCode: 400, statusMessage: 'ID de dispositivo inválido.' })
    }

    if (!idZonaCultivo || Number.isNaN(idZonaCultivo)) {
        throw createError({ statusCode: 400, statusMessage: 'Debes seleccionar una zona de cultivo válida.' })
    }

    if (tipo === 'sensor') {
        const sensor = await prisma.sensor.findUnique({
            where: { id_sensor: id },
            select: { id_zona_cultivo: true },
        })

        if (!sensor) {
            throw createError({ statusCode: 404, statusMessage: 'Sensor no encontrado.' })
        }

        const riegoActivoEnZona = await prisma.valvula.count({
            where: {
                id_zona_cultivo: sensor.id_zona_cultivo,
                estado_valvula: 1,
            },
        })

        if (riegoActivoEnZona > 0) {
            throw createError({
                statusCode: 400,
                statusMessage: 'No puedes cambiar de zona este sensor mientras su zona actual se está regando. Detén el riego primero.',
            })
        }

        await prisma.sensor.update({
            where: { id_sensor: id },
            data: { id_zona_cultivo: idZonaCultivo },
        })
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
                statusMessage: 'No puedes cambiar de zona una válvula mientras está abierta regando. Detén el riego primero.',
            })
        }

        await prisma.valvula.update({
            where: { id_valvula: id },
            data: { id_zona_cultivo: idZonaCultivo },
        })
        return { ok: true }
    }

    throw createError({ statusCode: 400, statusMessage: 'Tipo de dispositivo no válido.' })
})

