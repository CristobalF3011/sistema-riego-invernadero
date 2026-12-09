import { ROL_ADMIN } from '#shared/utils/catalogos'

// Middleware para páginas solo de Administrador.
// Uso en la página:  definePageMeta({ middleware: 'admin' })
export default defineNuxtRouteMiddleware(() => {
    const { user } = useUserSession()
    if (user.value?.rol !== ROL_ADMIN) {
        return navigateTo('/')
    }
})
