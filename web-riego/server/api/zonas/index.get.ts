export default defineEventHandler(async (event) => {
    await requireUsuario(event)

    const zonas = await prisma.zonaInvernadero.findMany({
        include: ZONA_INCLUDE,
        orderBy: [{ prioridad_riego: 'desc' }, { id_zona: 'asc' }],
    })

    const storage = useStorage('data')
    const umbralesIgualados =
        (await storage.getItem<Record<string, { humMinIgualada: number; humMaxIgualada: number }>>('umbrales:zona-cultivo')) || {}

    return zonas.map((zona) => ({
        ...zona,
        zonas_cultivos: zona.zonas_cultivos.map((zc) => {
            const override = umbralesIgualados[String(zc.id_zona_cultivo)]
            if (!override) return zc

            return {
                ...zc,
                cultivo: {
                    ...zc.cultivo,
                    humedad_min_req: override.humMinIgualada,
                    humedad_max_req: override.humMaxIgualada,
                },
            }
        }),
    }))
})

