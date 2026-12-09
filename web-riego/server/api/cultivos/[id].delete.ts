export default defineEventHandler(async (event) =>{

    const idParam = getRouterParam(event, 'id')
    const idNumero = Number(idParam)

    await prisma.cultivo.delete({
        where: {
            id_cultivo: idNumero
        }
    })
    return {
        ok:true,
        message: 'Cultivo eliminado de la BD'
    }

})