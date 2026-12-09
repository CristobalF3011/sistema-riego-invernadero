import { ROLES, ROL_ADMIN } from '#shared/utils/catalogos'

// Campos que se devuelven al frontend (nunca la contraseña)
export const USUARIO_SELECT_PUBLICO = {
    id_usuario: true,
    nombre_completo: true,
    rol: true,
    correo: true,
    telefono: true,
    activo: true,
} as const

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REGEX_TELEFONO = /^\+?\d{8,14}$/

interface OpcionesValidacion {
    contrasenaObligatoria: boolean
}

// Normaliza y valida los datos del formulario de usuario.
// Lanza un error 400 con un mensaje claro si algo está mal.
export function validarDatosUsuario(body: any, { contrasenaObligatoria }: OpcionesValidacion) {
    const nombre = typeof body?.nombre === 'string' ? body.nombre.trim().replace(/\s+/g, ' ') : ''
    const correo = typeof body?.correo === 'string' ? body.correo.trim().toLowerCase() : ''
    const telefonoTexto = typeof body?.telefono === 'string' ? body.telefono.replace(/[\s-]/g, '') : ''
    const contrasena = typeof body?.contrasena === 'string' ? body.contrasena : ''
    const rol = Number(body?.rol)

    if (!nombre || !correo) {
        throw createError({ statusCode: 400, statusMessage: 'El nombre y el correo son obligatorios.' })
    }
    if (nombre.length < 3 || nombre.length > 100) {
        throw createError({ statusCode: 400, statusMessage: 'El nombre debe tener entre 3 y 100 caracteres.' })
    }
    if (!REGEX_CORREO.test(correo) || correo.length > 100) {
        throw createError({ statusCode: 400, statusMessage: 'El correo no tiene un formato válido.' })
    }
    if (telefonoTexto && !REGEX_TELEFONO.test(telefonoTexto)) {
        throw createError({ statusCode: 400, statusMessage: 'El teléfono debe tener solo números (ej: +56912345678).' })
    }
    if (!ROLES.some(r => r.value === rol)) {
        throw createError({ statusCode: 400, statusMessage: 'Debes seleccionar un rol válido.' })
    }
    if (contrasenaObligatoria && !contrasena) {
        throw createError({ statusCode: 400, statusMessage: 'La contraseña es obligatoria.' })
    }
    if (contrasena && (contrasena.length < 8 || !/[A-Za-z]/.test(contrasena) || !/\d/.test(contrasena))) {
        throw createError({ statusCode: 400, statusMessage: 'La contraseña debe tener al menos 8 caracteres, con letras y números.' })
    }

    return {
        nombre,
        correo,
        telefono: telefonoTexto || null,
        contrasena,
        rol,
    }
}

// Cuenta los administradores activos, opcionalmente excluyendo a uno
export async function contarAdminsActivos(excluirId?: number) {
    return prisma.usuario.count({
        where: {
            rol: ROL_ADMIN,
            activo: true,
            ...(excluirId ? { NOT: { id_usuario: excluirId } } : {}),
        },
    })
}
