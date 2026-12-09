import {
    registrarLatidoSensor,
    limpiarSensorDisponible,
    registrarLatidoSensorVinculado,
    registrarLatidoValvula,
    limpiarValvulaDisponible,
    registrarLatidoValvulaVinculada,
} from '../../utils/dispositivos'

import { cerrarRiegosConVolumen,
    registrarAlertaSistema
} from '../../utils/accionesRiego'

export default defineEventHandler(async (event) => {
    const body = await readBody(event)

    // 1. SEÑAL DE SENSOR
    if (body?.tipo === 'sensor') {
        const idSensor = Number(body.id_sensor)
        const humedad = Number(body.humedad)

        if (!idSensor || Number.isNaN(humedad)) {
            throw createError({ statusCode: 400, statusMessage: 'Datos de sensor inválidos.' })
        }

        const sensorDb = await prisma.sensor.findUnique({
            where: { id_sensor: idSensor },
            include: {
                zona_cultivo: {
                    include: {
                        cultivo: true,
                        sensores: true,
                        valvulas: true,
                    },
                },
            },
        })

        if (!sensorDb) {
            registrarLatidoSensor(idSensor, humedad)
            return { vinculado: false, activo: false }
        }

        limpiarSensorDisponible(idSensor)
        registrarLatidoSensorVinculado(idSensor)

        // Si estaba en Falla (2) y volvió a encenderse el simulador, pasa a Apagado (0)
        if (sensorDb.estado_sensor === 2) {
            await prisma.sensor.update({
                where: { id_sensor: idSensor },
                data: { estado_sensor: 0 },
            })
            return { vinculado: true, activo: false }
        }

        // Si está en Apagado (0), espera orden de "Iniciar Riego Automático"
        if (sensorDb.estado_sensor === 0) {
            return { vinculado: true, activo: false }
        }

        const zc = sensorDb.zona_cultivo
        const humedadAnterior = sensorDb.nivel_humedad

        // Detección de anomalías en sensor (variación brusca > 25% o niveles críticos)
        if (zc && humedadAnterior > 0 && Math.abs(humedad - humedadAnterior) >= 25) {
            await registrarAlertaSistema({
                id_zona: zc.id_zona,
                id_sensor: idSensor,
                tipo_anomalia: 'Variación extrema de humedad',
                mensaje: `El Sensor #${String(idSensor).padStart(2, '0')} registró un salto brusco de ${humedadAnterior.toFixed(1)}% a ${humedad.toFixed(1)}%.`,
            })
        } else if (zc && (humedad <= 10 || humedad >= 95)) {
            await registrarAlertaSistema({
                id_zona: zc.id_zona,
                id_sensor: idSensor,
                tipo_anomalia: humedad <= 10 ? 'Sequía crítica en suelo' : 'Exceso crítico de humedad',
                mensaje: `El Sensor #${String(idSensor).padStart(2, '0')} detectó ${humedad.toFixed(1)}% de humedad en Zona #${String(zc.id_zona).padStart(2, '0')}.`,
            })
        }

        await prisma.sensor.update({
            where: { id_sensor: idSensor },
            data: { nivel_humedad: humedad },
        })

        await prisma.lecturaHumedad.create({
            data: {
                id_sensor: idSensor,
                porcentaje_humedad: humedad,
            },
        })

        // Automatización de riego con promedio de sensores de la misma ZonaCultivo
        if (zc && zc.valvulas.length > 0) {
            const sensoresOperativos = zc.sensores.filter((s) => s.estado_sensor === 1)
            const sumaHumedad = sensoresOperativos.reduce(
                (acc, s) => acc + (s.id_sensor === idSensor ? humedad : s.nivel_humedad),
                0
            )
            const humedadPromedio =
                sensoresOperativos.length > 0
                    ? Number((sumaHumedad / sensoresOperativos.length).toFixed(2))
                    : humedad

            const storage = useStorage('data')
            const umbralesIgualados =
                (await storage.getItem<Record<string, { humMinIgualada: number; humMaxIgualada: number }>>('umbrales:zona-cultivo')) || {}

            const override = umbralesIgualados[String(zc.id_zona_cultivo)]
            const humMin = override ? override.humMinIgualada : zc.cultivo.humedad_min_req
            const humMax = override ? override.humMaxIgualada : zc.cultivo.humedad_max_req

            const valvulasOperativas = zc.valvulas.filter((v) => v.estado_valvula !== 2)

            // Abrir válvulas si el promedio está bajo el mínimo
            if (humedadPromedio < humMin) {
                const valvulasCerradas = valvulasOperativas.filter((v) => v.estado_valvula === 0)
                if (valvulasCerradas.length > 0) {
                    await prisma.$transaction([
                        prisma.valvula.updateMany({
                            where: { id_valvula: { in: valvulasCerradas.map((v) => v.id_valvula) } },
                            data: { estado_valvula: 1 },
                        }),
                        ...valvulasCerradas.map((v) =>
                            prisma.riego.create({
                                data: {
                                    id_zona: zc.id_zona,
                                    id_valvula: v.id_valvula,
                                    id_usuario: null,
                                    tipo_activacion: 2,
                                },
                            })
                        ),
                    ])
                }
            }

            // Cerrar válvulas y calcular litros si el promedio alcanzó el máximo
            if (humedadPromedio >= humMax) {
                const valvulasAbiertas = valvulasOperativas.filter((v) => v.estado_valvula === 1)
                if (valvulasAbiertas.length > 0) {
                    const idsAbiertas = valvulasAbiertas.map((v) => v.id_valvula)
                    await prisma.valvula.updateMany({
                        where: { id_valvula: { in: idsAbiertas } },
                        data: { estado_valvula: 0 },
                    })
                    await cerrarRiegosConVolumen(idsAbiertas)
                }
            }
        }

        return { vinculado: true, activo: true }
    }

    // 2. SEÑAL DE VÁLVULA
    if (body?.tipo === 'valvula') {
        const idValvula = Number(body.id_valvula)
        const lpm = Number(body.lpm)
        const estadoReportado = Number(body.estado_valvula) === 1 ? 1 : 2

        if (!idValvula || Number.isNaN(lpm)) {
            throw createError({ statusCode: 400, statusMessage: 'Datos de válvula inválidos.' })
        }

        const valvulaDb = await prisma.valvula.findUnique({
            where: { id_valvula: idValvula },
            include: { zona_cultivo: true },
        })

        if (!valvulaDb) {
            registrarLatidoValvula(idValvula, lpm, estadoReportado)
            return { vinculado: false }
        }

        limpiarValvulaDisponible(idValvula)
        registrarLatidoValvulaVinculada(idValvula)

        let nuevoEstado = valvulaDb.estado_valvula

        if (estadoReportado === 2) {
            nuevoEstado = 2

            // Registra alerta de falla de válvula / corte de flujo
            await registrarAlertaSistema({
                id_zona: valvulaDb.zona_cultivo?.id_zona ?? null,
                id_valvula: idValvula,
                tipo_anomalia: 'Falla de válvula / Sin flujo',
                mensaje: `La Válvula #${String(idValvula).padStart(2, '0')} reportó 0 LPM (posible ruptura o corte de agua).`,
            })

            if (valvulaDb.estado_valvula === 1) {
                await cerrarRiegosConVolumen([idValvula])
            }
        } else if (valvulaDb.estado_valvula === 2 && estadoReportado === 1) {
            nuevoEstado = 0
        }

        await prisma.valvula.update({
            where: { id_valvula: idValvula },
            data: {
                lpm,
                estado_valvula: nuevoEstado,
            },
        })

        return { vinculado: true, estado_valvula: nuevoEstado }
    }

    throw createError({ statusCode: 400, statusMessage: 'Tipo de dispositivo no reconocido.' })
})

