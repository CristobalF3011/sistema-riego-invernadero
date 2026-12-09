// Catálogos compartidos entre el frontend (app/) y el backend (server/).
// En la BD estos valores se guardan como TINYINT, aquí está su significado.
// Si se cambia algún número, hay que cambiarlo solo en este archivo.

export interface OpcionCatalogo {
    value: number
    label: string
    color: 'primary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
}

// ---------------- Usuarios ----------------
export const ROL_ADMIN = 1
export const ROL_EMPLEADO = 2

export const ROLES: OpcionCatalogo[] = [
    { value: ROL_ADMIN, label: 'Administrador', color: 'primary' },
    { value: ROL_EMPLEADO, label: 'Empleado', color: 'neutral' },
]

// ---------------- Zonas ----------------
export const PRIORIDADES_RIEGO: OpcionCatalogo[] = [
    { value: 1, label: 'Baja', color: 'neutral' },
    { value: 2, label: 'Media', color: 'warning' },
    { value: 3, label: 'Alta', color: 'error' },
]

// ---------------- Dispositivos ----------------
export const SENSOR_OPERATIVO = 1
export const ESTADOS_SENSOR: OpcionCatalogo[] = [
    { value: SENSOR_OPERATIVO, label: 'Operativo', color: 'success' },
    { value: 2, label: 'Falla', color: 'error' },
    { value: 3, label: 'Desconectado', color: 'neutral' },
]

export const VALVULA_ABIERTA = 1
export const VALVULA_FALLA = 3
export const ESTADOS_VALVULA: OpcionCatalogo[] = [
    { value: VALVULA_ABIERTA, label: 'Abierta', color: 'info' },
    { value: 2, label: 'Cerrada', color: 'neutral' },
    { value: VALVULA_FALLA, label: 'Falla', color: 'error' },
]

export const TIPOS_ACTIVACION: OpcionCatalogo[] = [
    { value: 1, label: 'Manual', color: 'neutral' },
    { value: 2, label: 'Automático', color: 'primary' },
]

// Devuelve la opción del catálogo (o una genérica si el valor no existe)
export function buscarOpcion(catalogo: OpcionCatalogo[], value: number | null | undefined): OpcionCatalogo {
    return catalogo.find(o => o.value === value) ?? { value: value ?? 0, label: 'Desconocido', color: 'neutral' }
}
