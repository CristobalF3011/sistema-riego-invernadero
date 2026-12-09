export default defineEventHandler(async (event) => {
    const idParam = getRouterParam(event, 'id')
    const idNumero = Number(idParam)
    
    // leer cuerpo del formulario
    const body = await readBody(event)
    const { nombre, humedadMin, humedadMax, info } = body

    // 3. Normalizamos las variables al igual que en el POST
    const limpiarMin = typeof humedadMin === 'string' ? humedadMin.replace(',', '.') : humedadMin
    const limpiarMax = typeof humedadMax === 'string' ? humedadMax.replace(',', '.') : humedadMax

    const normalizarNombre = typeof nombre === 'string' ? nombre.trim() : ''
    const normalizarHumedadMin = parseFloat(limpiarMin || '0')
    const normalizarHumedadMax = parseFloat(limpiarMax || '0')
    const normalizarInfo = typeof info === 'string' ? info.trim() : ''


    // validar campos en blanco
    if (!normalizarNombre || body.humedadMin === '' || body.humedadMax === '' || !normalizarInfo) {
        throw createError({ statusCode: 400, statusMessage: 'Todos los campos son obligatorios y no pueden quedar en blanco.' })
    }

    //validar nombres duplicados ignorando el registro propio
    const existe = await prisma.cultivo.findFirst({
        where: {
            nombre_cultivo: normalizarNombre,
            NOT: {
                id_cultivo: idNumero // Evita que salte error si mantienes el mismo nombre del cultivo actual
            }
        }
    })
    if (existe) {
        throw createError({ statusCode: 400, statusMessage: 'Este nombre de cultivo ya está registrado en otra plantación.' })
    }

    // validar los rangos de humedad minmax
    if (normalizarHumedadMin < 0 || normalizarHumedadMax < 0 || normalizarHumedadMax > 100) {
        throw createError({ statusCode: 400, statusMessage: 'Los rangos de humedad deben estar entre 0% y 100%.' })
    }

    if (normalizarHumedadMin >= normalizarHumedadMax) {
        throw createError({ statusCode: 400, statusMessage: 'La humedad mínima debe ser menor que la máxima.' })
    }

    // Actualizar
    await prisma.cultivo.update({
        where: {
            id_cultivo: idNumero
        },
        data: {
            nombre_cultivo: body.nombre,
            humedad_min_req: Number(body.humedadMin),
            humedad_max_req: Number(body.humedadMax),
            info_cultivo: body.info
        }
    })

    return {
        ok: true,
        message: 'Cultivo actualizado en la BD'
    }
})