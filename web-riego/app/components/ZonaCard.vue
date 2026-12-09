<script setup lang="ts">
import type { Zona, ZonaCultivoAsignado } from '~/types/zona'
import { PRIORIDADES_RIEGO, ROL_ADMIN, buscarOpcion } from '#shared/utils/catalogos'

const props = defineProps<{
    zona: Zona
}>()

const emit = defineEmits<{
    'editar-zona': [zona: Zona]
    'borrar-zona': [zona: Zona]
    'agregar-cultivo': [zona: Zona]
    'quitar-cultivo': [zona: Zona, zonaCultivo: ZonaCultivoAsignado]
}>()

const { user } = useUserSession()
const esAdmin = computed(() => user.value?.rol === ROL_ADMIN)

const prioridad = computed(() => buscarOpcion(PRIORIDADES_RIEGO, props.zona.prioridad_riego))

const totalSensores = computed(() => props.zona.zonas_cultivos.reduce((acc, zc) => acc + zc._count.sensores, 0))
const totalValvulas = computed(() => props.zona.zonas_cultivos.reduce((acc, zc) => acc + zc._count.valvulas, 0))
</script>

<template>
    <div class="bg-white border border-brand-border/60 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col gap-4 h-full">

        <!-- Encabezado -->
        <header class="flex justify-between items-start gap-3">
            <div>
                <span class="text-xs font-bold uppercase tracking-wider text-brand-muted">Invernadero</span>
                <h3 class="text-xl font-bold text-brand-text mt-0.5">Zona {{ zona.id_zona }}</h3>
            </div>
            <UBadge :color="prioridad.color" variant="subtle" icon="i-lucide-droplets">
                Prioridad {{ prioridad.label }}
            </UBadge>
        </header>

        <p class="text-sm text-gray-600">
            {{ zona.resumen_zona || 'Sin descripción.' }}
        </p>

        <!-- Cultivos asignados -->
        <div class="bg-brand-bg/60 rounded-lg p-3 border border-brand-border/40">
            <div class="flex justify-between items-center mb-2">
                <p class="text-xs text-gray-600 font-semibold">
                    Cultivos en la zona ({{ zona.zonas_cultivos.length }})
                </p>
                <UButton v-if="esAdmin" size="xs" variant="ghost" color="primary" icon="i-lucide-plus"
                    @click="emit('agregar-cultivo', zona)">
                    Asignar
                </UButton>
            </div>

            <div v-if="zona.zonas_cultivos.length" class="flex flex-wrap gap-2">
                <div v-for="zc in zona.zonas_cultivos" :key="zc.id_zona_cultivo"
                    class="flex items-center gap-1 rounded-full bg-white border border-brand-border px-3 py-1 text-xs"
                    :title="`Humedad ${zc.cultivo.humedad_min_req}% - ${zc.cultivo.humedad_max_req}% · ${zc._count.sensores} sensores · ${zc._count.valvulas} válvulas`">
                    <span class="font-semibold text-brand-text">{{ zc.cultivo.nombre_cultivo }}</span>
                    <span class="text-brand-muted">{{ zc.cultivo.humedad_min_req }}–{{ zc.cultivo.humedad_max_req }}%</span>
                    <button v-if="esAdmin" type="button" class="ml-1 text-brand-muted hover:text-brand-red"
                        aria-label="Quitar cultivo" @click="emit('quitar-cultivo', zona, zc)">
                        <UIcon name="i-lucide-x" class="size-3.5" />
                    </button>
                </div>
            </div>
            <p v-else class="text-xs text-brand-muted italic">Aún no hay cultivos asignados.</p>
        </div>

        <!-- Dispositivos -->
        <div class="flex gap-4 text-xs text-brand-muted">
            <span class="flex items-center gap-1"><UIcon name="i-lucide-radio" class="size-4" /> {{ totalSensores }} sensores</span>
            <span class="flex items-center gap-1"><UIcon name="i-lucide-toggle-right" class="size-4" /> {{ totalValvulas }} válvulas</span>
        </div>

        <!-- Acciones (solo admin) -->
        <div v-if="esAdmin" class="mt-auto grid grid-cols-2 gap-2">
            <button type="button" @click="emit('editar-zona', zona)"
                class="w-full bg-blue-600/10 text-blue-600 font-semibold py-2 rounded-xl hover:bg-blue-600/20 transition-colors">
                Editar
            </button>
            <button type="button" @click="emit('borrar-zona', zona)"
                class="w-full bg-red-600/10 text-red-600 font-semibold py-2 rounded-xl hover:bg-red-600/20 transition-colors">
                Borrar
            </button>
        </div>
    </div>
</template>
