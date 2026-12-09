export interface ZonaCultivoAsignado {
    id_zona_cultivo: number
    id_zona: number
    id_cultivo: number
    cultivo: {
        id_cultivo: number
        nombre_cultivo: string
        humedad_min_req: number
        humedad_max_req: number
    }
    _count: {
        sensores: number
        valvulas: number
    }
}

export interface Zona {
    id_zona: number
    resumen_zona: string | null
    prioridad_riego: number
    zonas_cultivos: ZonaCultivoAsignado[]
}
