// Quita un cultivo de una zona (borra el registro de ZonaCultivo)
export default defineEventHandler(async (event) => {
    await requireAdmin(event)
    const idZona = leerIdParam(event)
    const idZonaCultivo = leerIdParam(event, 'idZonaCultivo')

    const zonaCultivo = await prisma.zonaCultivo.findFirst({
        where: { id_zona_cultivo: idZonaCultivo, id_zona: idZona },
        include: { _count: { select: { sensores: true, valvulas: true } }, cultivo: true },
    })
    if (!zonaCultivo) {
        throw createError({ statusCode: 404, statusMessage: 'Ese cultivo no está asignado a esta zona.' })
    }

    if (zonaCultivo._count.sensores > 0 || zonaCultivo._count.valvulas > 0) {
        throw createError({
            statusCode: 400,
            statusMessage: `No se puede quitar ${zonaCultivo.cultivo.nombre_cultivo} porque tiene sensores o válvulas asignados.`,
        })
    }

    await prisma.zonaCultivo.delete({ where: { id_zona_cultivo: idZonaCultivo } })

    return { ok: true }
})
