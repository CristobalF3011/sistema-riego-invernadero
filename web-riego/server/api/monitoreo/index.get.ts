import { SENSOR_OPERATIVO, VALVULA_ABIERTA, VALVULA_FALLA } from '#shared/utils/catalogos'
import type {
    CultivoMonitoreo,
    EstadoHumedad,
    RespuestaMonitoreo,
    SensorMonitoreo,
    ZonaMonitoreo,
} from '#shared/types/monitoreo'

// Cuántas lecturas se promedian por sensor (evita que una lectura errónea
// dispare un riego innecesario, ver "Procesamiento de promedios de humedad")
const LECTURAS_PARA_PROMEDIO = 5
// Si un sensor no reporta en este tiempo se marca como desactualizado
const MINUTOS_DESACTUALIZADO = 15

const redondear = (n: number) => Math.round(n * 10) / 10

function calcularEstado(humedad: number | null, min: number, max: number): EstadoHumedad {
    if (humedad === null) return 'sin_datos'
    if (humedad < min) return 'bajo'
    if (humedad > max) return 'alto'
    return 'optimo'
}

// Para resumir una zona se toma el estado "más preocupante" de sus cultivos
const GRAVEDAD: Record<EstadoHumedad, number> = { bajo: 3, alto: 2, sin_datos: 1, optimo: 0 }
function peorEstado(estados: EstadoHumedad[]): EstadoHumedad {
    if (estados.length === 0) return 'sin_datos'
    return estados.reduce((peor, e) => (GRAVEDAD[e] > GRAVEDAD[peor] ? e : peor))
}

export default defineEventHandler(async (event): Promise<RespuestaMonitoreo> => {
    await requireUsuario(event)

    const ahora = Date.now()

    const [zonasBD, alertasBD] = await Promise.all([
        prisma.zonaInvernadero.findMany({
            orderBy: [{ prioridad_riego: 'desc' }, { id_zona: 'asc' }],
            include: {
                zonas_cultivos: {
                    orderBy: { id_zona_cultivo: 'asc' },
                    include: {
                        cultivo: true,
                        valvulas: { orderBy: { id_valvula: 'asc' } },
                        sensores: {
                            orderBy: { id_sensor: 'asc' },
                            include: {
                                lecturas: { orderBy: { fecha_hora: 'desc' }, take: LECTURAS_PARA_PROMEDIO },
                            },
                        },
                    },
                },
                riegos: {
                    where: { fecha_hora_termino: null },
                    orderBy: { fecha_hora_inicio: 'desc' },
                },
            },
        }),
        prisma.alerta.findMany({
            orderBy: { fecha_hora: 'desc' },
            take: 8,
        }),
    ])

    const zonas: ZonaMonitoreo[] = zonasBD.map((zona) => {
        const cultivos: CultivoMonitoreo[] = zona.zonas_cultivos.map((zc) => {
            const sensores: SensorMonitoreo[] = zc.sensores.map((s) => {
                const ultima = s.lecturas[0]
                const promedio = s.lecturas.length
                    ? s.lecturas.reduce((acc, l) => acc + l.porcentaje_humedad, 0) / s.lecturas.length
                    : null
                return {
                    id_sensor: s.id_sensor,
                    estado_sensor: s.estado_sensor,
                    ultima_lectura: ultima ? redondear(ultima.porcentaje_humedad) : null,
                    fecha_ultima_lectura: ultima ? ultima.fecha_hora.toISOString() : null,
                    promedio: promedio === null ? null : redondear(promedio),
                    desactualizado: !ultima || ahora - ultima.fecha_hora.getTime() > MINUTOS_DESACTUALIZADO * 60_000,
                }
            })

            // Solo cuentan los sensores operativos y con datos recientes
            const validos = sensores.filter(s =>
                s.estado_sensor === SENSOR_OPERATIVO && !s.desactualizado && s.promedio !== null,
            )
            const humedadPromedio = validos.length
                ? redondear(validos.reduce((acc, s) => acc + (s.promedio as number), 0) / validos.length)
                : null

            return {
                id_zona_cultivo: zc.id_zona_cultivo,
                id_cultivo: zc.cultivo.id_cultivo,
                nombre_cultivo: zc.cultivo.nombre_cultivo,
                humedad_min_req: zc.cultivo.humedad_min_req,
                humedad_max_req: zc.cultivo.humedad_max_req,
                humedad_promedio: humedadPromedio,
                estado_humedad: calcularEstado(humedadPromedio, zc.cultivo.humedad_min_req, zc.cultivo.humedad_max_req),
                sensores,
                valvulas: zc.valvulas.map(v => ({
                    id_valvula: v.id_valvula,
                    estado_valvula: v.estado_valvula,
                    lpm: v.lpm,
                })),
            }
        })

        return {
            id_zona: zona.id_zona,
            resumen_zona: zona.resumen_zona,
            prioridad_riego: zona.prioridad_riego,
            estado_humedad: peorEstado(cultivos.map(c => c.estado_humedad)),
            cultivos,
            riegos_activos: zona.riegos.map(r => ({
                id_riego: r.id_riego,
                id_valvula: r.id_valvula,
                tipo_activacion: r.tipo_activacion,
                fecha_hora_inicio: r.fecha_hora_inicio.toISOString(),
            })),
        }
    })

    const todosSensores = zonas.flatMap(z => z.cultivos.flatMap(c => c.sensores))
    const todasValvulas = zonas.flatMap(z => z.cultivos.flatMap(c => c.valvulas))

    return {
        generado_en: new Date(ahora).toISOString(),
        resumen: {
            total_zonas: zonas.length,
            zonas_bajo_umbral: zonas.filter(z => z.estado_humedad === 'bajo').length,
            total_sensores: todosSensores.length,
            sensores_operativos: todosSensores.filter(s => s.estado_sensor === SENSOR_OPERATIVO).length,
            valvulas_abiertas: todasValvulas.filter(v => v.estado_valvula === VALVULA_ABIERTA).length,
            valvulas_falla: todasValvulas.filter(v => v.estado_valvula === VALVULA_FALLA).length,
            riegos_activos: zonas.reduce((acc, z) => acc + z.riegos_activos.length, 0),
        },
        zonas,
        alertas_recientes: alertasBD.map(a => ({
            id_alerta: a.id_alerta,
            tipo_anomalia: a.tipo_anomalia,
            mensaje: a.mensaje,
            fecha_hora: a.fecha_hora.toISOString(),
            id_zona: a.id_zona,
            id_sensor: a.id_sensor,
            id_valvula: a.id_valvula,
        })),
    }
})
