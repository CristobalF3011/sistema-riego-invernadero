export async function cerrarRiegosConVolumen(idsValvulas: number[]) {
    if (idsValvulas.length === 0) return

    const riegosAbiertos = await prisma.riego.findMany({
        where: {
            id_valvula: { in: idsValvulas },
            fecha_hora_termino: null,
        },
        include: {
            valvula: { select: { lpm: true } },
        },
    })

    const ahora = new Date()

    for (const riego of riegosAbiertos) {
        const msTranscurridos = Math.max(0, ahora.getTime() - new Date(riego.fecha_hora_inicio).getTime())
        const minutos = msTranscurridos / 60000
        const lpm = riego.valvula?.lpm || 0
        const volumenCalculado = Number((minutos * lpm).toFixed(2))

        await prisma.riego.update({
            where: { id_riego: riego.id_riego },
            data: {
                fecha_hora_termino: ahora,
                volumen_agua: volumenCalculado,
            },
        })
    }
}

export async function registrarAlertaSistema(params: {
    id_zona?: number | null
    id_sensor?: number | null
    id_valvula?: number | null
    tipo_anomalia: string
    mensaje: string
}) {
    // Evita duplicar exactamente la misma alerta en menos de 2 minutos
    const haceDosMinutos = new Date(Date.now() - 2 * 60 * 1000)
    const alertaReciente = await prisma.alerta.findFirst({
        where: {
            tipo_anomalia: params.tipo_anomalia,
            id_zona: params.id_zona ?? null,
            id_sensor: params.id_sensor ?? null,
            id_valvula: params.id_valvula ?? null,
            fecha_hora: { gte: haceDosMinutos },
        },
    })

    if (alertaReciente) return

    // Busca el primer usuario administrador (rol: 1) o cualquier usuario registrado para cumplir la FK obligatoria
    const usuarioDestino =
        (await prisma.usuario.findFirst({ where: { rol: 1, activo: true } })) ||
        (await prisma.usuario.findFirst())

    if (!usuarioDestino) return

    await prisma.alerta.create({
        data: {
            id_usuario: usuarioDestino.id_usuario,
            id_zona: params.id_zona ?? null,
            id_sensor: params.id_sensor ?? null,
            id_valvula: params.id_valvula ?? null,
            tipo_anomalia: params.tipo_anomalia,
            mensaje: params.mensaje,
        },
    })
}
