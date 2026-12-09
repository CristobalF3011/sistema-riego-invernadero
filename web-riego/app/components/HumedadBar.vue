<script setup lang="ts">
import type { EstadoHumedad } from '#shared/types/monitoreo'

// Barra de 0 a 100% que muestra el rango óptimo del cultivo (franja verde)
// y la humedad actual (marcador).
const props = defineProps<{
    humedad: number | null
    min: number
    max: number
    estado: EstadoHumedad
}>()

const clamp = (n: number) => Math.min(100, Math.max(0, n))

const colorMarcador = computed(() => ({
    bajo: 'bg-brand-red',
    alto: 'bg-brand-amber',
    optimo: 'bg-brand-green',
    sin_datos: 'bg-gray-400',
}[props.estado]))
</script>

<template>
    <div class="relative h-3 w-full rounded-full bg-gray-100 overflow-visible" role="meter"
        :aria-valuenow="humedad ?? undefined" aria-valuemin="0" aria-valuemax="100">
        <!-- rango óptimo -->
        <div class="absolute inset-y-0 rounded-full bg-brand-green/25"
            :style="{ left: `${clamp(min)}%`, width: `${clamp(max) - clamp(min)}%` }" />
        <!-- humedad actual -->
        <div v-if="humedad !== null"
            class="absolute top-1/2 h-5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white transition-all duration-500"
            :class="colorMarcador" :style="{ left: `${clamp(humedad)}%` }" />
    </div>
</template>
