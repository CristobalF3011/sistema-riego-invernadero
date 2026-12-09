export default defineEventHandler(async (event) => {
    const usuario = await requireUsuario(event)
    if (usuario.rol !== 1) {
        throw createError({
            statusCode: 403,
            statusMessage: 'Solo un Administrador puede restaurar los umbrales de humedad.',
        })
    }

    const body = await readBody(event)
    const idZonaCultivo = Number(body?.id_zona_cultivo)

    if (!idZonaCultivo) {
        throw createError({ statusCode: 400, statusMessage: 'Debes seleccionar una zona de cultivo.' })
    }

    const storage = useStorage('data')
    const umbralesActuales =
        (await storage.getItem<Record<string, { humMinIgualada: number; humMaxIgualada: number }>>('umbrales:zona-cultivo')) || {}

    delete umbralesActuales[String(idZonaCultivo)]

    await storage.setItem('umbrales:zona-cultivo', umbralesActuales)

    return { ok: true }
})
