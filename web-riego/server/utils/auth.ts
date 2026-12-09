import type { H3Event } from 'h3'
import { ROL_ADMIN } from '#shared/utils/catalogos'

interface UsuarioSesion {
    id_usuario: number
    nombre_completo: string
    rol: number
}

// Exige que haya una sesión iniciada (si no, responde 401)
export async function requireUsuario(event: H3Event) {
    const session = await requireUserSession(event)
    return session.user as unknown as UsuarioSesion
}

// Exige que el usuario conectado sea Administrador (si no, responde 403)
export async function requireAdmin(event: H3Event) {
    const usuario = await requireUsuario(event)
    if (usuario.rol !== ROL_ADMIN) {
        throw createError({ statusCode: 403, statusMessage: 'No tienes permisos para realizar esta acción.' })
    }
    return usuario
}

// Lee y valida un id numérico de la URL (ej: /api/zonas/3)
export function leerIdParam(event: H3Event, nombre = 'id') {
    const id = Number(getRouterParam(event, nombre))
    if (!Number.isInteger(id) || id <= 0) {
        throw createError({ statusCode: 400, statusMessage: 'Identificador inválido.' })
    }
    return id
}
