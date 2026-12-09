import {
    obtenerSensoresDisponibles,
    obtenerValvulasDisponibles,
    obtenerUltimoLatidoSensor,
    obtenerUltimoLatidoValvula,
} from '../../utils/dispositivos'
import { registrarAlertaSistema } from '../../utils/accionesRiego'

export default defineEventHandler(async () => {
    const [sensores, valvulas, zonasCultivos] = await Promise.all([
        prisma.sensor.findMany({
            include: {
                zona_cultivo: {
                    include: {
                        zona_invernadero: true,
                        cultivo: true,
                    },
                },
            },
            orderBy: { id_sensor: 'asc' },
        }),
        prisma.valvula.findMany({
            include: {
                zona_cultivo: {
                    include: {
                        zona_invernadero: true,
                        cultivo: true,
                    },
                },
            },
            orderBy: { id_valvula: 'asc' },
        }),
        prisma.zonaCultivo.findMany({
            include: {
                zona_invernadero: true,
                cultivo: true,
            },
            orderBy: { id_zona_cultivo: 'asc' },
        }),
    ])

    const ahora = Date.now()

    // 1. Verificar sensores desconectados (> 10s sin señal del simulador)
    const idsSensoresDesconectados: number[] = []
    for (const sensor of sensores) {
        const ultimoLatido = obtenerUltimoLatidoSensor(sensor.id_sensor)
        const tiempoSinSenal = ultimoLatido ? ahora - ultimoLatido : Infinity

        if (sensor.estado_sensor !== 2 && tiempoSinSenal > 10000) {
            sensor.estado_sensor = 2
            idsSensoresDesconectados.push(sensor.id_sensor)
        }
    }

    if (idsSensoresDesconectados.length > 0) {
        await prisma.sensor.updateMany({
            where: { id_sensor: { in: idsSensoresDesconectados } },
            data: { estado_sensor: 2 },
        })

        for (const s of sensores.filter((item) => idsSensoresDesconectados.includes(item.id_sensor))) {
            await registrarAlertaSistema({
                id_zona: s.zona_cultivo?.id_zona ?? null,
                id_sensor: s.id_sensor,
                tipo_anomalia: 'Sensor desconectado',
                mensaje: `El Sensor #${String(s.id_sensor).padStart(2, '0')} perdió conexión con el servidor.`,
            })
        }
    }

    // 2. Verificar válvulas desconectadas (> 10s sin señal del simulador)
    const idsValvulasDesconectadas: number[] = []
    for (const valvula of valvulas) {
        const ultimoLatido = obtenerUltimoLatidoValvula(valvula.id_valvula)
        const tiempoSinSenal = ultimoLatido ? ahora - ultimoLatido : Infinity

        if (valvula.estado_valvula !== 2 && tiempoSinSenal > 10000) {
            valvula.estado_valvula = 2
            valvula.lpm = 0
            idsValvulasDesconectadas.push(valvula.id_valvula)
        }
    }

    if (idsValvulasDesconectadas.length > 0) {
        await prisma.valvula.updateMany({
            where: { id_valvula: { in: idsValvulasDesconectadas } },
            data: { estado_valvula: 2, lpm: 0 },
        })

        for (const v of valvulas.filter((item) => idsValvulasDesconectadas.includes(item.id_valvula))) {
            await registrarAlertaSistema({
                id_zona: v.zona_cultivo?.id_zona ?? null,
                id_valvula: v.id_valvula,
                tipo_anomalia: 'Válvula desconectada',
                mensaje: `La Válvula #${String(v.id_valvula).padStart(2, '0')} perdió conexión con el servidor.`,
            })
        }
    }

    // 3. Filtrar dispositivos detectados en línea que aún no están registrados en MySQL
    const idsSensoresReg = new Set(sensores.map((s) => s.id_sensor))
    const sensoresDetectados = obtenerSensoresDisponibles().filter(
        (s) => !idsSensoresReg.has(s.id_sensor)
    )

    const idsValvulasReg = new Set(valvulas.map((v) => v.id_valvula))
    const valvulasDetectadas = obtenerValvulasDisponibles().filter(
        (v) => !idsValvulasReg.has(v.id_valvula)
    )

    return {
        sensores,
        valvulas,
        zonasCultivos,
        sensoresDetectados,
        valvulasDetectadas,
    }
})
