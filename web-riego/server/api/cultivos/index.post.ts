export default defineEventHandler(async (event) => {

    const body = await readBody(event)
    const { nombre,humedadMin,humedadMax,info} = body

    const limpiarMin = typeof humedadMin === 'string' ? humedadMin.replace(',', '.') : humedadMin
    const limpiarMax = typeof humedadMax === 'string' ? humedadMax.replace(',', '.') : humedadMax

    const normalizarNombre = typeof nombre  === 'string' ? nombre.trim(): ''
    const normalizarHumedadMin = parseFloat(limpiarMin || '0')
    const normalizarHumedadMax = parseFloat(limpiarMax || '0')
    const normalizarInfo = typeof info  === 'string' ? info.trim(): ''

    //validar que los datos no esten en blanco
    if (!normalizarNombre || body.humedadMin === '' || body.humedadMax === '' || !normalizarInfo) {
        throw createError({ statusCode: 400, statusMessage: 'Todos los campos son obligatorios y no pueden quedar en blanco.' })
    }

    //validar si ya existe el nombre
    const existe = await prisma.cultivo.findFirst({ where: { nombre_cultivo: normalizarNombre } })
    if (existe) {
        throw createError({ statusCode: 400, statusMessage: 'Este cultivo ya está registrado.' })
    }

    //validar humedad
    if (normalizarHumedadMin < 0 || normalizarHumedadMax < 0 || normalizarHumedadMax > 100) {
        throw createError({ statusCode: 400, statusMessage: 'Los rangos de humedad deben estar entre 0% y 100%.' })
    }

    if (normalizarHumedadMin >= normalizarHumedadMax) {
        throw createError({ statusCode: 400, statusMessage: 'La humedad mínima debe ser menor que la máxima.' })
    }

    const cultivo = await prisma.cultivo.create({
        data: {
            nombre_cultivo: normalizarNombre,
            humedad_min_req: normalizarHumedadMin,
            humedad_max_req:normalizarHumedadMax,
            info_cultivo:normalizarInfo
        }
    })

    return {
        ok:true,
        cultivo
    }


})