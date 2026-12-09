<script setup lang="ts">
import { ROLES, ROL_ADMIN, buscarOpcion } from '#shared/utils/catalogos'

const route = useRoute()
const {user}= useUserSession()
const isActive = (to: String) => route.path === to

const todosLosLinks = [
    {label: 'Monitoreo',to: '/'},
    {label: 'Gestion de riego',to: '/riego'},
    {label: 'Reportes e Historial',to: '/reportes'},
    {label: 'Zonas',to: '/zonas'},
    {label: 'Cultivos',to: '/cultivos'}, /*,requiresAuth:true */
    {label: 'Dispositivos',to: '/dispositivos'}, /*,requiresAuth:true */
    {label: 'Usuarios',to: '/usuarios', soloAdmin: true},
]

// Los empleados no ven las opciones marcadas como soloAdmin
const navigationLinks = computed(() =>
    todosLosLinks.filter(link => !link.soloAdmin || user.value?.rol === ROL_ADMIN)
)

const nombreRol = computed(() => buscarOpcion(ROLES, user.value?.rol).label)


async function logout(){
    await $fetch('/api/auth/logout',{method:'POST'})
    await navigateTo('/login')
}

const userMenuItems = [[
    {
        label: 'Cerrar sesión',
        icon: 'i-lucide-log-out',
        onSelect:logout
    }
]]

</script>

<template>
    <div class="min-h-screen bg-brand-surface font-sans flex">
        
        <!-- 1. ASIDE PRIMERO (A LA IZQUIERDA) -->
        <aside class="w-64 bg-brand-bg border-r border-brand-border/60 flex flex-col p-5 shrink-0">
            <!-- Parte Superior: Nombre del Usuario conectado dinámico -->
            <div class="pb-6 border-b border-brand-border/80 mb-6">
                <p class="text-[10px] text-brand-muted uppercase font-bold tracking-wider">Usuario Conectado</p>
                <!-- Aquí mostrará tu nombre real o "Cargando..." si aún no llega del backend -->
                <h2 class="text-base font-bold text-brand-text truncate mt-1">
                    {{ user?.nombre_completo || 'Cargando...' }}
                </h2>
            </div>

            
            <nav class="grow space-y-1 overflow-y-auto">
                <NuxtLink v-for="link in navigationLinks" :key="link.label":to="link.to"
                class="flex items-center px-4 py-3 rounded-lg text-sm font-medium text-brand-text hover:bg-brand-green/10 hover:text-brand-green transition-colors duration-150"
                active-class="bg-brand-green/20 !text-brand-green font-bold">
                    <span class="mr-2 text-xs opacity-60"> + </span>
                    {{ link.label }}
                </NuxtLink>
            </nav>

            <div class="pt-4 border-t border-brand-border/40 text-[11px] text-brand-muted text-center">
                AgroFlow v1.0
            </div>
        </aside>

        <div class="flex-1 flex flex-col min-w-0">
            
            
            <!-- Header con ola verde animada -->
            <header class="relative overflow-hidden border-b border-brand-border">
                <HeaderAnimado />
                
                <div class="relative z-10 mx-auto flex w-full flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center justify-end lg:px-8">
            <!-- ------ -->
                    
                    <div class="flex flex-col gap-4 lg:flex-row lg:items-center">
                        <div class="flex flex-wrap items-center gap-3 rounded-2xl border border-brand-border bg-white px-4 py-2">
                            <div class="hidden text-right sm:block">
                                <p class="text-sm font-semibold text-brand-blue">
                                    {{ user?.nombre_completo }}
                                </p>
                                <p class="text-xs text-brand-muted">
                                    {{ nombreRol }}
                                </p>
                            </div>

                            <UDropdownMenu :items="userMenuItems" :content="{ align: 'end', sideOffset: 12 }"
                                :ui="{ content: 'min-w-48', item: 'cursor-pointer', itemLeadingIcon: 'text-brand-blue', itemLabel: 'font-semibold text-brand-muted' }">
                                <div class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-brand-green text-sm font-bold text-white transition-transform hover:scale-105"
                                    role="button" tabindex="0" aria-label="Abrir menú de usuario">
                                    <Icon name="i-lucide-user" size="20"/>
                                </div>
                            </UDropdownMenu>
                        </div>
                    </div>
                </div>
            </header>

            
            <main class="flex-1 w-full p-4 sm:p-6 lg:p-8 overflow-y-auto">
                <slot />
            </main>

        </div>
    </div>
</template>