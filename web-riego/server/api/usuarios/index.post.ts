import bcrypt from 'bcryptjs'

export default defineEventHandler(async (event) => {
    await requireAdmin(event)

    const body = await readBody(event)
    const datos = validarDatosUsuario(body, { contrasenaObligatoria: true })

    // validar que el correo no esté registrado
    const existe = await prisma.usuario.findUnique({ where: { correo: datos.correo } })
    if (existe) {
        throw createError({ statusCode: 400, statusMessage: 'Ya existe un usuario con ese correo.' })
    }

    const usuario = await prisma.usuario.create({
        data: {
            nombre_completo: datos.nombre,
            correo: datos.correo,
            telefono: datos.telefono,
            rol: datos.rol,
            contrasena: await bcrypt.hash(datos.contrasena, 10),
            activo: true,
        },
        select: USUARIO_SELECT_PUBLICO,
    })

    return { ok: true, usuario }
})
