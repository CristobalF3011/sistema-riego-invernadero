export default defineEventHandler(async (event) => {
    await requireUsuario(event)

    const [riegos, alertas, zonas] = await Promise.all([
        prisma.riego.findMany({
            include: {
                zona: true,
                valvula: true,
                usuario: {
                    select: {
                        id_usuario: true,
                        nombre_completo: true,
                    },
                },
            },
            orderBy: { fecha_hora_inicio: 'desc' },
            take: 200,
        }),
        prisma.alerta.findMany({
            include: {
                zona: true,
                sensor: true,
                valvula: true,
                usuario: {
                    select: {
                        id_usuario: true,
                        nombre_completo: true,
                    },
                },
            },
            orderBy: { fecha_hora: 'desc' },
            take: 200,
        }),
        prisma.zonaInvernadero.findMany({
            orderBy: { id_zona: 'asc' },
        }),
    ])

    return {
        riegos,
        alertas,
        zonas,
    }
})
