export default defineEventHandler(async (event) => {
    const usuario = await requireUsuario(event)
    if (usuario.rol !== 1) {
        throw createError({
            statusCode: 403,
            statusMessage: 'Solo un Administrador puede modificar los umbrales de humedad.',
        })
    }

    const body = await readBody(event)
    const idZona = Number(body?.id_zona)
    const humMin = Number(body?.humMinIgualada)
    const humMax = Number(body?.humMaxIgualada)

    if (!idZona || Number.isNaN(humMin) || Number.isNaN(humMax)) {
        throw createError({ statusCode: 400, statusMessage: 'Parámetros de umbral inválidos.' })
    }

    if (humMin < 0 || humMax > 100 || humMin >= humMax) {
        throw createError({
            statusCode: 400,
            statusMessage: 'La humedad mínima debe ser menor que la máxima (entre 0% y 100%).',
        })
    }

    const zonasCultivos = await prisma.zonaCultivo.findMany({
        where: { id_zona: idZona },
        select: { id_zona_cultivo: true },
    })

    if (!zonasCultivos.length) {
        throw createError({
            statusCode: 404,
            statusMessage: 'Esta zona no tiene cultivos asignados para igualar.',
        })
    }

    const storage = useStorage('data')
    const umbralesActuales =
        (await storage.getItem<Record<string, { humMinIgualada: number; humMaxIgualada: number }>>('umbrales:zona-cultivo')) || {}

    for (const zc of zonasCultivos) {
        umbralesActuales[String(zc.id_zona_cultivo)] = {
            humMinIgualada: humMin,
            humMaxIgualada: humMax,
        }
    }

    await storage.setItem('umbrales:zona-cultivo', umbralesActuales)

    return { ok: true, actualizados: zonasCultivos.length }
})
