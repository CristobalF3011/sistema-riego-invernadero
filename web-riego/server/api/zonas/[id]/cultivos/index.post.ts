// Asigna un cultivo a una zona (crea un registro en ZonaCultivo)
export default defineEventHandler(async (event) => {
    await requireAdmin(event)
    const idZona = leerIdParam(event)

    const { idCultivo } = await readBody(event)
    const idCultivoNum = Number(idCultivo)

    if (!Number.isInteger(idCultivoNum) || idCultivoNum <= 0) {
        throw createError({ statusCode: 400, statusMessage: 'Debes seleccionar un cultivo.' })
    }

    const [zona, cultivo] = await Promise.all([
        prisma.zonaInvernadero.findUnique({ where: { id_zona: idZona } }),
        prisma.cultivo.findUnique({ where: { id_cultivo: idCultivoNum } }),
    ])
    if (!zona) {
        throw createError({ statusCode: 404, statusMessage: 'La zona no existe.' })
    }
    if (!cultivo) {
        throw createError({ statusCode: 404, statusMessage: 'El cultivo no existe.' })
    }

    const yaAsignado = await prisma.zonaCultivo.findFirst({
        where: { id_zona: idZona, id_cultivo: idCultivoNum },
    })
    if (yaAsignado) {
        throw createError({ statusCode: 400, statusMessage: `El cultivo ${cultivo.nombre_cultivo} ya está asignado a esta zona.` })
    }

    const zonaCultivo = await prisma.zonaCultivo.create({
        data: { id_zona: idZona, id_cultivo: idCultivoNum },
    })

    return { ok: true, zonaCultivo }
})
