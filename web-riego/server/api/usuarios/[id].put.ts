import bcrypt from 'bcryptjs'
import { ROL_ADMIN } from '#shared/utils/catalogos'

export default defineEventHandler(async (event) => {
    const admin = await requireAdmin(event)
    const id = leerIdParam(event)

    const body = await readBody(event)
    // En edición la contraseña es opcional: si viene vacía se mantiene la actual
    const datos = validarDatosUsuario(body, { contrasenaObligatoria: false })

    const usuarioActual = await prisma.usuario.findUnique({ where: { id_usuario: id } })
    if (!usuarioActual) {
        throw createError({ statusCode: 404, statusMessage: 'El usuario no existe.' })
    }

    // validar correo duplicado ignorando al propio usuario
    const correoEnUso = await prisma.usuario.findFirst({
        where: { correo: datos.correo, NOT: { id_usuario: id } },
    })
    if (correoEnUso) {
        throw createError({ statusCode: 400, statusMessage: 'Ese correo ya está siendo usado por otro usuario.' })
    }

    // Un administrador no puede quitarse a sí mismo el rol de administrador
    if (id === admin.id_usuario && datos.rol !== ROL_ADMIN) {
        throw createError({ statusCode: 400, statusMessage: 'No puedes quitarte a ti mismo el rol de Administrador.' })
    }

    // Siempre debe quedar al menos un administrador activo
    if (usuarioActual.rol === ROL_ADMIN && datos.rol !== ROL_ADMIN && usuarioActual.activo) {
        if (await contarAdminsActivos(id) === 0) {
            throw createError({ statusCode: 400, statusMessage: 'Debe existir al menos un Administrador activo.' })
        }
    }

    const usuario = await prisma.usuario.update({
        where: { id_usuario: id },
        data: {
            nombre_completo: datos.nombre,
            correo: datos.correo,
            telefono: datos.telefono,
            rol: datos.rol,
            ...(datos.contrasena ? { contrasena: await bcrypt.hash(datos.contrasena, 10) } : {}),
        },
        select: USUARIO_SELECT_PUBLICO,
    })

    // Si el admin se editó a sí mismo, actualizamos su sesión (nombre en el menú, etc.)
    if (id === admin.id_usuario) {
        await setUserSession(event, { user: usuario })
    }

    return { ok: true, usuario }
})
