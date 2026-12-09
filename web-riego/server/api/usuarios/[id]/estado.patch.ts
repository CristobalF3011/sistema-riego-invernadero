import { ROL_ADMIN } from '#shared/utils/catalogos'

// Activa o desactiva un usuario.
// No se borran usuarios porque están ligados al historial de riegos y alertas;
// un usuario desactivado no puede iniciar sesión (ver auth/login.post.ts).
export default defineEventHandler(async (event) => {
    const admin = await requireAdmin(event)
    const id = leerIdParam(event)
    const { activo } = await readBody(event)

    if (typeof activo !== 'boolean') {
        throw createError({ statusCode: 400, statusMessage: 'Debes indicar si el usuario queda activo o no.' })
    }

    const usuario = await prisma.usuario.findUnique({ where: { id_usuario: id } })
    if (!usuario) {
        throw createError({ statusCode: 404, statusMessage: 'El usuario no existe.' })
    }

    if (!activo) {
        if (id === admin.id_usuario) {
            throw createError({ statusCode: 400, statusMessage: 'No puedes desactivar tu propia cuenta.' })
        }
        if (usuario.rol === ROL_ADMIN && await contarAdminsActivos(id) === 0) {
            throw createError({ statusCode: 400, statusMessage: 'Debe existir al menos un Administrador activo.' })
        }
    }

    const actualizado = await prisma.usuario.update({
        where: { id_usuario: id },
        data: { activo },
        select: USUARIO_SELECT_PUBLICO,
    })

    return { ok: true, usuario: actualizado }
})
