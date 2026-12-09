import { cerrarRiegosConVolumen } from '../../utils/accionesRiego'

export default defineEventHandler(async (event) => {
    const usuario = await requireUsuario(event)

    const body = await readBody(event)
    const idZona = Number(body?.id_zona)
    const accion = (body?.accion as 'iniciar' | 'detener') || 'iniciar'

    if (!idZona) {
        throw createError({ statusCode: 400, statusMessage: 'Debes seleccionar una zona.' })
    }

    if (accion === 'detener') {
        const valvulasAbiertas = await prisma.valvula.findMany({
            where: {
                zona_cultivo: { id_zona: idZona },
                estado_valvula: 1,
            },
            select: { id_valvula: true },
        })

        const sensoresEncendidos = await prisma.sensor.count({
            where: {
                zona_cultivo: { id_zona: idZona },
                estado_sensor: 1,
            },
        })

        if (valvulasAbiertas.length === 0 && sensoresEncendidos === 0) {
            return { ok: true, yaDetenido: true, valvulasDetenidas: 0 }
        }

        const idsValvulas = valvulasAbiertas.map((v) => v.id_valvula)

        if (idsValvulas.length > 0) {
            await prisma.valvula.updateMany({
                where: { id_valvula: { in: idsValvulas } },
                data: { estado_valvula: 0 },
            })

            await cerrarRiegosConVolumen(idsValvulas)
        }

        if (sensoresEncendidos > 0) {
            await prisma.sensor.updateMany({
                where: {
                    zona_cultivo: { id_zona: idZona },
                    estado_sensor: 1,
                },
                data: { estado_sensor: 0 },
            })
        }

        return { ok: true, yaDetenido: false, valvulasDetenidas: idsValvulas.length }
    }

    // Acción: iniciar riego manual en la zona
    const valvulas = await prisma.valvula.findMany({
        where: {
            zona_cultivo: { id_zona: idZona },
            estado_valvula: { not: 2 },
        },
    })

    if (!valvulas.length) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Esta zona no tiene válvulas operativas vinculadas.',
        })
    }

    const valvulasCerradas = valvulas.filter((v) => v.estado_valvula === 0)

    // Si todas las válvulas operativas de esta zona ya están abiertas, no crea registros nuevos
    if (valvulasCerradas.length === 0) {
        return { ok: true, yaActivo: true, valvulasActivadas: 0 }
    }

    await prisma.$transaction([
        prisma.sensor.updateMany({
            where: {
                zona_cultivo: { id_zona: idZona },
                estado_sensor: 0,
            },
            data: { estado_sensor: 1 },
        }),
        prisma.valvula.updateMany({
            where: { id_valvula: { in: valvulasCerradas.map((v) => v.id_valvula) } },
            data: { estado_valvula: 1 },
        }),
        ...valvulasCerradas.map((v) =>
            prisma.riego.create({
                data: {
                    id_zona: idZona,
                    id_valvula: v.id_valvula,
                    id_usuario: usuario.id_usuario,
                    tipo_activacion: 1,
                },
            })
        ),
    ])

    return { ok: true, yaActivo: false, valvulasActivadas: valvulasCerradas.length }
})
