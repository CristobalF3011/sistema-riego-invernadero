export default defineEventHandler(async (event) => {
    await requireAdmin(event)

    // Se excluye la contraseña de la respuesta
    return await prisma.usuario.findMany({
        select: USUARIO_SELECT_PUBLICO,
        orderBy: [{ activo: 'desc' }, { nombre_completo: 'asc' }],
    })
})
