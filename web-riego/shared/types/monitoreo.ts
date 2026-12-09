// Estado de la humedad comparada con los umbrales del cultivo
export type EstadoHumedad = 'bajo' | 'optimo' | 'alto' | 'sin_datos'

export interface SensorMonitoreo {
    id_sensor: number
    estado_sensor: number
    ultima_lectura: number | null      // % de la última lectura
    fecha_ultima_lectura: string | null
    promedio: number | null            // promedio de las últimas lecturas
    desactualizado: boolean            // true si no reporta hace mucho
}

export interface ValvulaMonitoreo {
    id_valvula: number
    estado_valvula: number
    lpm: number
}

export interface CultivoMonitoreo {
    id_zona_cultivo: number
    id_cultivo: number
    nombre_cultivo: string
    humedad_min_req: number
    humedad_max_req: number
    humedad_promedio: number | null
    estado_humedad: EstadoHumedad
    sensores: SensorMonitoreo[]
    valvulas: ValvulaMonitoreo[]
}

export interface RiegoActivoMonitoreo {
    id_riego: number
    id_valvula: number
    tipo_activacion: number
    fecha_hora_inicio: string
}

export interface ZonaMonitoreo {
    id_zona: number
    resumen_zona: string | null
    prioridad_riego: number
    estado_humedad: EstadoHumedad
    cultivos: CultivoMonitoreo[]
    riegos_activos: RiegoActivoMonitoreo[]
}

export interface AlertaMonitoreo {
    id_alerta: number
    tipo_anomalia: string
    mensaje: string
    fecha_hora: string
    id_zona: number | null
    id_sensor: number | null
    id_valvula: number | null
}

export interface ResumenMonitoreo {
    total_zonas: number
    zonas_bajo_umbral: number
    sensores_operativos: number
    total_sensores: number
    valvulas_abiertas: number
    valvulas_falla: number
    riegos_activos: number
}

export interface RespuestaMonitoreo {
    generado_en: string
    resumen: ResumenMonitoreo
    zonas: ZonaMonitoreo[]
    alertas_recientes: AlertaMonitoreo[]
}
