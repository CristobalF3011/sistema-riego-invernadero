export default defineEventHandler(async (event) => {
    await requireAdmin(event)

    const body = await readBody(event)
    const { resumen, prioridad } = validarDatosZona(body)

    const zona = await prisma.zonaInvernadero.create({
        data: {
            resumen_zona: resumen,
            prioridad_riego: prioridad,
        },
        include: ZONA_INCLUDE,
    })

    return { ok: true, zona }
})
