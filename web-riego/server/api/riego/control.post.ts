import { cerrarRiegosConVolumen } from '../../utils/accionesRiego'

export default defineEventHandler(async (event) => {
    await requireUsuario(event)

    const body = await readBody(event)
    const accion = body?.accion as 'iniciar' | 'detener'
    const apagarSensores = Boolean(body?.apagar_sensores)

    const storage = useStorage('data')
    const automaticoActivo = Boolean(await storage.getItem('riego:automaticoActivo'))

    if (accion === 'iniciar') {
        const sensoresApagados = await prisma.sensor.count({
            where: { estado_sensor: 0 },
        })

        // Si ya estaba marcado como activo y no hay sensores apagados por encender, avisamos
        if (automaticoActivo && sensoresApagados === 0) {
            return { ok: true, yaActivo: true, sensoresEncendidos: 0 }
        }

        const res = await prisma.sensor.updateMany({
            where: { estado_sensor: 0 },
            data: { estado_sensor: 1 },
        })

        await storage.setItem('riego:automaticoActivo', true)

        return { ok: true, yaActivo: false, sensoresEncendidos: res.count }
    }

    if (accion === 'detener') {
        const valvulasAbiertas = await prisma.valvula.findMany({
            where: { estado_valvula: 1 },
            select: { id_valvula: true },
        })

        const sensoresEncendidos = apagarSensores
            ? await prisma.sensor.count({ where: { estado_sensor: 1 } })
            : 0

        const hayAlgoQueDetener =
            automaticoActivo || valvulasAbiertas.length > 0 || sensoresEncendidos > 0

        if (!hayAlgoQueDetener) {
            return { ok: true, yaDetenido: true }
        }

        const idsValvulas = valvulasAbiertas.map((v) => v.id_valvula)

        if (idsValvulas.length > 0) {
            await prisma.valvula.updateMany({
                where: { id_valvula: { in: idsValvulas } },
                data: { estado_valvula: 0 },
            })

            await cerrarRiegosConVolumen(idsValvulas)
        }

        if (apagarSensores && sensoresEncendidos > 0) {
            await prisma.sensor.updateMany({
                where: { estado_sensor: 1 },
                data: { estado_sensor: 0 },
            })
        }

        await storage.setItem('riego:automaticoActivo', false)

        return { ok: true, yaDetenido: false }
    }

    throw createError({ statusCode: 400, statusMessage: 'Acción inválida.' })
})
