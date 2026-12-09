// Endpoint que usan los sensores (ESP32 o el simulador) para enviar lecturas.
// Body: { id_sensor: number, porcentaje_humedad: number }
//
// Seguridad: si en el .env existe NUXT_DEVICE_API_KEY, el dispositivo debe
// enviar el header  x-api-key: <esa clave>. Si no existe (desarrollo), se acepta igual.
export default defineEventHandler(async (event) => {
    const claveEsperada = process.env.NUXT_DEVICE_API_KEY
    if (claveEsperada && getHeader(event, 'x-api-key') !== claveEsperada) {
        throw createError({ statusCode: 401, statusMessage: 'Clave de dispositivo inválida.' })
    }

    const body = await readBody(event)
    const idSensor = Number(body?.id_sensor)
    const humedad = Number(typeof body?.porcentaje_humedad === 'string'
        ? body.porcentaje_humedad.replace(',', '.')
        : body?.porcentaje_humedad)

    if (!Number.isInteger(idSensor) || idSensor <= 0) {
        throw createError({ statusCode: 400, statusMessage: 'id_sensor inválido.' })
    }
    if (!Number.isFinite(humedad) || humedad < 0 || humedad > 100) {
        throw createError({ statusCode: 400, statusMessage: 'La humedad debe estar entre 0 y 100.' })
    }

    const sensor = await prisma.sensor.findUnique({ where: { id_sensor: idSensor } })
    if (!sensor) {
        throw createError({ statusCode: 404, statusMessage: 'El sensor no existe.' })
    }

    const lectura = await prisma.lecturaHumedad.create({
        data: { id_sensor: idSensor, porcentaje_humedad: humedad },
    })

    return { ok: true, lectura }
})
