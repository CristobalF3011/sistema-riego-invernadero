export default defineNuxtRouteMiddleware((to)=>{
    const {loggedIn}= useUserSession()

    //Rutas que son publicas
    const rutasPublicas=["/login"];

    if(!loggedIn.value && !rutasPublicas.includes(to.path)){
        return navigateTo("/login")
    }
})