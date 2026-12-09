export interface SensorEnLinea {
    id_sensor: number
    humedad: number
    ultimo_latido: number
}

export interface ValvulaEnLinea {
    id_valvula: number
    lpm: number
    estado_valvula: number
    ultimo_latido: number
}

const sensoresDetectados = new Map<number, SensorEnLinea>()
const valvulasDetectadas = new Map<number, ValvulaEnLinea>()
const latidosSensoresVinculados = new Map<number, number>()
const latidosValvulasVinculadas = new Map<number, number>()

// --- SENSORES ---
export function registrarLatidoSensor(id_sensor: number, humedad: number) {
    sensoresDetectados.set(id_sensor, {
        id_sensor,
        humedad,
        ultimo_latido: Date.now(),
    })
}

export function obtenerSensoresDisponibles(): SensorEnLinea[] {
    const ahora = Date.now()
    const activos: SensorEnLinea[] = []

    for (const [id, data] of sensoresDetectados.entries()) {
        if (ahora - data.ultimo_latido <= 10000) {
            activos.push(data)
        } else {
            sensoresDetectados.delete(id)
        }
    }

    return activos
}

export function limpiarSensorDisponible(id_sensor: number) {
    sensoresDetectados.delete(id_sensor)
}

export function registrarLatidoSensorVinculado(id_sensor: number) {
    latidosSensoresVinculados.set(id_sensor, Date.now())
}

export function obtenerUltimoLatidoSensor(id_sensor: number): number | undefined {
    return latidosSensoresVinculados.get(id_sensor)
}

// --- VÁLVULAS ---
export function registrarLatidoValvula(id_valvula: number, lpm: number, estado_valvula: number) {
    valvulasDetectadas.set(id_valvula, {
        id_valvula,
        lpm,
        estado_valvula,
        ultimo_latido: Date.now(),
    })
}

export function obtenerValvulasDisponibles(): ValvulaEnLinea[] {
    const ahora = Date.now()
    const activas: ValvulaEnLinea[] = []

    for (const [id, data] of valvulasDetectadas.entries()) {
        if (ahora - data.ultimo_latido <= 10000) {
            activas.push(data)
        } else {
            valvulasDetectadas.delete(id)
        }
    }
    return activas
}

export function limpiarValvulaDisponible(id_valvula: number) {
    valvulasDetectadas.delete(id_valvula)
}

export function registrarLatidoValvulaVinculada(id_valvula: number) {
    latidosValvulasVinculadas.set(id_valvula, Date.now())
}

export function obtenerUltimoLatidoValvula(id_valvula: number): number | undefined {
    return latidosValvulasVinculadas.get(id_valvula)
}
