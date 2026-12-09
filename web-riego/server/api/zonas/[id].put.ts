export default defineEventHandler(async (event) => {
    await requireAdmin(event)
    const id = leerIdParam(event)

    const body = await readBody(event)
    const { resumen, prioridad } = validarDatosZona(body)

    const existe = await prisma.zonaInvernadero.findUnique({ where: { id_zona: id } })
    if (!existe) {
        throw createError({ statusCode: 404, statusMessage: 'La zona no existe.' })
    }

    const zona = await prisma.zonaInvernadero.update({
        where: { id_zona: id },
        data: {
            resumen_zona: resumen,
            prioridad_riego: prioridad,
        },
        include: ZONA_INCLUDE,
    })

    return { ok: true, zona }
})
