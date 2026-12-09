import {
    limpiarSensorDisponible,
    limpiarValvulaDisponible,
    registrarLatidoSensorVinculado,
    registrarLatidoValvulaVinculada,
} from '../../utils/dispositivos'

export default defineEventHandler(async (event) => {
    await requireUsuario(event)

    const body = await readBody(event)
    const tipo = String(body?.tipo || '')
    const idZonaCultivo = Number(body?.id_zona_cultivo)

    if (!idZonaCultivo || Number.isNaN(idZonaCultivo)) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Debes seleccionar una zona y cultivo válidos.',
        })
    }

    if (tipo === 'sensor') {
        const idSensor = Number(body?.id_sensor)
        if (!idSensor || Number.isNaN(idSensor)) {
            throw createError({
                statusCode: 400,
                statusMessage: 'ID de sensor inválido.',
            })
        }

        // Validación de duplicado
        const existente = await prisma.sensor.findUnique({
            where: { id_sensor: idSensor },
        })

        if (existente) {
            throw createError({
                statusCode: 409,
                statusMessage: `El Sensor #${String(idSensor).padStart(2, '0')} ya se encuentra vinculado en el sistema.`,
            })
        }

        const nuevoSensor = await prisma.sensor.create({
            data: {
                id_sensor: idSensor,
                id_zona_cultivo: idZonaCultivo,
                nivel_humedad: 0,
                estado_sensor: 0,
            },
        })

        limpiarSensorDisponible(idSensor)
        registrarLatidoSensorVinculado(idSensor)

        return { ok: true, sensor: nuevoSensor }
    }

    if (tipo === 'valvula') {
        const idValvula = Number(body?.id_valvula)
        if (!idValvula || Number.isNaN(idValvula)) {
            throw createError({
                statusCode: 400,
                statusMessage: 'ID de válvula inválido.',
            })
        }

        // Validación de duplicado
        const existente = await prisma.valvula.findUnique({
            where: { id_valvula: idValvula },
        })

        if (existente) {
            throw createError({
                statusCode: 409,
                statusMessage: `La Válvula #${String(idValvula).padStart(2, '0')} ya se encuentra vinculada en el sistema.`,
            })
        }

        const nuevaValvula = await prisma.valvula.create({
            data: {
                id_valvula: idValvula,
                id_zona_cultivo: idZonaCultivo,
                lpm: 0,
                estado_valvula: 0,
            },
        })

        limpiarValvulaDisponible(idValvula)
        registrarLatidoValvulaVinculada(idValvula)

        return { ok: true, valvula: nuevaValvula }
    }

    throw createError({
        statusCode: 400,
        statusMessage: 'Tipo de dispositivo no válido.',
    })
})
