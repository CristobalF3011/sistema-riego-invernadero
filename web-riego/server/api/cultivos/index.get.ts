export default defineEventHandler(async(event)=>{
    const cultivos = await prisma.cultivo.findMany({
        
    })
    return cultivos
})