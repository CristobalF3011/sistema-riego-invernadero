<script setup lang="ts">
const { user } = useUserSession()

const animandoBanner = ref(false)
const cantidadBloques = 16
let intervaloBanner: ReturnType<typeof setInterval> | undefined

function activarOndaBanner() {
    animandoBanner.value = true
    setTimeout(() => {
        animandoBanner.value = false
    }, 2050)
}

onMounted(() => {
    setTimeout(activarOndaBanner, 1500)
    intervaloBanner = setInterval(activarOndaBanner, 8000)
})

onBeforeUnmount(() => {
    if (intervaloBanner) clearInterval(intervaloBanner)
})
</script>

<template>
    <!-- Banner Animado con Efecto Ola de Agua en Azul Suave -->
    <div class="mb-6 relative overflow-hidden rounded-2xl border border-[#A8CBE0] bg-[#F4F9FC] shadow-sm min-h-[148px] flex items-center">
        
        <!-- Capa de 16 bloques rectangulares azul agua animados en cascada -->
        <div
            class="pointer-events-none absolute inset-0 grid z-0"
            :style="{ gridTemplateColumns: `repeat(${cantidadBloques}, minmax(0, 1fr))` }"
        >
        <!-- Para cambiar los colores del banner cambiar los codigos de abajo from/via/to -->
            <div
                v-for="n in cantidadBloques"
                :key="n"
                class="h-full w-full bg-gradient-to-b from-[#B4D8EE] via-[#D3EAF7] to-[#EBF5FB]" 
                :class="{ 'bloque-flotante': animandoBanner }"
                :style="{ animationDelay: `${(n - 1) * 55}ms` }"
            />
        </div>

        <!-- Contenido principal del Banner -->
        <div class="relative z-10 w-full p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div class="space-y-1.5 max-w-2xl">
                <div class="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brand-green shadow-2xs">
                    <UIcon name="i-lucide-droplets" class="size-3.5 text-[#3B82A6]" />
                    <span>AgroFlow v1.0 · Sistema Inteligente de Riego</span>
                </div>
                <h2 class="text-xl sm:text-2xl font-bold text-brand-text">
                    ¡Bienvenido de vuelta, {{ user?.nombre_completo || 'Usuario' }}!
                </h2>
                <p class="text-sm text-brand-text/80">
                    Supervisa la humedad de tus cultivos, el estado de sensores y controla las válvulas en tiempo real.
                </p>
            </div>

            <!-- Accesos rapidos opcionales si se necesitan para mas adelante -->
            <!-- <div class="flex flex-wrap items-center gap-2.5 shrink-0">
                <UButton to="/zonas" icon="i-lucide-warehouse" size="sm" class="bg-brand-green text-white hover:bg-brand-green/90 shadow-xs">
                    Gestionar Zonas
                </UButton>
                <UButton to="/cultivos" icon="i-lucide-leaf" variant="outline" color="neutral" size="sm" class="bg-white/95 hover:bg-white">
                    Ver Cultivos
                </UButton>
            </div> -->
        </div>
    </div>
</template>

<style scoped>
@keyframes flotarBloque {
    0% {
        transform: translateY(0);
        opacity: 1;
    }
    40% {
        transform: translateY(-100%);
        opacity: 0;
    }
    55% {
        transform: translateY(100%);
        opacity: 0;
    }
    100% {
        transform: translateY(0);
        opacity: 1;
    }
}

.bloque-flotante {
    animation: flotarBloque 1.1s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
</style>



