export default defineEventHandler(async (event) => {
    await requireAdmin(event)
    const id = leerIdParam(event)

    const zona = await prisma.zonaInvernadero.findUnique({
        where: { id_zona: id },
        include: {
            _count: { select: { riegos: true, alertas: true } },
            zonas_cultivos: { include: { _count: { select: { sensores: true, valvulas: true } } } },
        },
    })
    if (!zona) {
        throw createError({ statusCode: 404, statusMessage: 'La zona no existe.' })
    }

    // No se puede borrar una zona con historial (riegos/alertas), se perdería información
    if (zona._count.riegos > 0 || zona._count.alertas > 0) {
        throw createError({
            statusCode: 400,
            statusMessage: 'No se puede borrar la zona porque tiene historial de riegos o alertas.',
        })
    }

    // Tampoco si aún tiene sensores o válvulas instalados
    const tieneDispositivos = zona.zonas_cultivos.some(zc => zc._count.sensores > 0 || zc._count.valvulas > 0)
    if (tieneDispositivos) {
        throw createError({
            statusCode: 400,
            statusMessage: 'No se puede borrar la zona porque tiene sensores o válvulas asignados. Muévelos o elimínalos primero.',
        })
    }

    // Se borran primero las asignaciones de cultivos y luego la zona
    await prisma.$transaction([
        prisma.zonaCultivo.deleteMany({ where: { id_zona: id } }),
        prisma.zonaInvernadero.delete({ where: { id_zona: id } }),
    ])

    return { ok: true, message: 'Zona eliminada de la BD' }
})
