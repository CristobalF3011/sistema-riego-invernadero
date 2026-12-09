import bcrypt from "bcryptjs";

export default defineEventHandler(async(event)=>{
    //obtener email y password que escribio el usuario
    const{correo,contrasena}=await readBody(event);

    //revisar si usuario omitio email o password
    if(!correo || !contrasena){
        throw createError ({statusCode:401,message:"Credenciales no válidas"})
    }

    //revisar que haya una cuenta asociada al email
    const usuario = await prisma.usuario.findUnique({
        where:{correo},
    });
    if(!usuario){
        throw createError({statusCode:401,message:"Credenciales no válidas"})
    }

    //revisar que la contraseña sea la correcta
    const contraValido=await bcrypt.compare(contrasena, usuario.contrasena);
    if(!contraValido){
        throw createError({statusCode:401,message:"Credenciales no válidas"})
    }

    //revisar que la cuenta no esté bloqueada
    if(!usuario.activo){
        throw createError({statusCode:401,message:"Acceso al sistema suspendido"})
    }

    //Guardar sesión
    await setUserSession(event,{
        user:{
            // No guardamos la contraseña (ni su hash) en la cookie de sesión
            id_usuario:usuario.id_usuario,
            nombre_completo:usuario.nombre_completo,
            rol:usuario.rol,
            correo:usuario.correo,
            telefono:usuario.telefono,
            activo:usuario.activo
        },
    });
    return{ok:true};

})