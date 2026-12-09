<script setup lang="ts">
import type { EstadoHumedad, ZonaMonitoreo } from '#shared/types/monitoreo'
import {
    ESTADOS_SENSOR,
    ESTADOS_VALVULA,
    PRIORIDADES_RIEGO,
    TIPOS_ACTIVACION,
    SENSOR_OPERATIVO,
    buscarOpcion,
} from '#shared/utils/catalogos'

const props = defineProps<{
    zona: ZonaMonitoreo
}>()

const ESTADO_HUMEDAD_UI: Record<EstadoHumedad, { label: string, color: 'error' | 'warning' | 'success' | 'neutral', icon: string }> = {
    bajo: { label: 'Bajo umbral', color: 'error', icon: 'i-lucide-droplet-off' },
    alto: { label: 'Sobre umbral', color: 'warning', icon: 'i-lucide-waves' },
    optimo: { label: 'Óptimo', color: 'success', icon: 'i-lucide-check-circle' },
    sin_datos: { label: 'Sin datos', color: 'neutral', icon: 'i-lucide-circle-help' },
}

const prioridad = computed(() => buscarOpcion(PRIORIDADES_RIEGO, props.zona.prioridad_riego))
const estadoZona = computed(() => ESTADO_HUMEDAD_UI[props.zona.estado_humedad])

const bordeZona = computed(() => ({
    bajo: 'border-brand-red/60',
    alto: 'border-brand-amber/60',
    optimo: 'border-brand-border/60',
    sin_datos: 'border-gray-200',
}[props.zona.estado_humedad]))

function haceCuanto(iso: string | null) {
    if (!iso) return 'nunca'
    const seg = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
    if (seg < 60) return `hace ${Math.max(seg, 0)} s`
    const min = Math.round(seg / 60)
    if (min < 60) return `hace ${min} min`
    const horas = Math.round(min / 60)
    if (horas < 24) return `hace ${horas} h`
    return new Date(iso).toLocaleDateString('es-CL')
}

function horaInicio(iso: string) {
    return new Date(iso).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
    <article class="bg-white border-2 rounded-xl p-5 shadow-sm flex flex-col gap-4" :class="bordeZona">
        <!-- Encabezado de zona -->
        <header class="flex justify-between items-start gap-3">
            <div class="min-w-0">
                <div class="flex items-center gap-2">
                    <h3 class="text-lg font-bold text-brand-text">Zona {{ zona.id_zona }}</h3>
                    <UBadge :color="prioridad.color" variant="outline" size="sm">{{ prioridad.label }}</UBadge>
                </div>
                <p class="text-xs text-brand-muted truncate">{{ zona.resumen_zona || 'Sin descripción' }}</p>
            </div>
            <UBadge :color="estadoZona.color" variant="soft" :icon="estadoZona.icon">
                {{ estadoZona.label }}
            </UBadge>
        </header>

        <!-- Riego en curso -->
        <div v-if="zona.riegos_activos.length"
            class="flex items-center gap-2 rounded-lg bg-sky-50 border border-sky-200 px-3 py-2 text-xs text-sky-800">
            <UIcon name="i-lucide-shower-head" class="size-4 animate-pulse" />
            <span v-for="r in zona.riegos_activos" :key="r.id_riego">
                Regando (válvula {{ r.id_valvula }}, {{ buscarOpcion(TIPOS_ACTIVACION, r.tipo_activacion).label.toLowerCase() }})
                desde las {{ horaInicio(r.fecha_hora_inicio) }}
            </span>
        </div>

        <!-- Cultivos de la zona -->
        <div v-if="zona.cultivos.length" class="space-y-4">
            <section v-for="c in zona.cultivos" :key="c.id_zona_cultivo"
                class="rounded-lg border border-brand-border/40 bg-brand-bg/40 p-3">
                <div class="flex justify-between items-baseline mb-2">
                    <p class="font-semibold text-brand-text">{{ c.nombre_cultivo }}</p>
                    <p class="text-sm">
                        <span class="text-xl font-bold" :class="{
                            'text-brand-red': c.estado_humedad === 'bajo',
                            'text-brand-amber': c.estado_humedad === 'alto',
                            'text-brand-green': c.estado_humedad === 'optimo',
                            'text-brand-muted': c.estado_humedad === 'sin_datos',
                        }">{{ c.humedad_promedio !== null ? `${c.humedad_promedio}%` : '--' }}</span>
                    </p>
                </div>

                <HumedadBar :humedad="c.humedad_promedio" :min="c.humedad_min_req" :max="c.humedad_max_req"
                    :estado="c.estado_humedad" />
                <div class="flex justify-between text-[11px] text-brand-muted mt-1">
                    <span>Rango óptimo {{ c.humedad_min_req }}% – {{ c.humedad_max_req }}%</span>
                    <span>{{ ESTADO_HUMEDAD_UI[c.estado_humedad].label }}</span>
                </div>

                <!-- Sensores y válvulas -->
                <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                        <p class="font-semibold text-gray-600 mb-1">Sensores</p>
                        <p v-if="!c.sensores.length" class="text-brand-muted italic">Sin sensores</p>
                        <ul class="space-y-1">
                            <li v-for="s in c.sensores" :key="s.id_sensor" class="flex items-center gap-1.5">
                                <span class="size-2 rounded-full" :class="s.estado_sensor !== SENSOR_OPERATIVO
                                    ? 'bg-brand-red'
                                    : s.desactualizado ? 'bg-gray-300' : 'bg-brand-green'" />
                                <span class="font-medium">#{{ s.id_sensor }}</span>
                                <span v-if="s.estado_sensor !== SENSOR_OPERATIVO" class="text-brand-red">
                                    {{ buscarOpcion(ESTADOS_SENSOR, s.estado_sensor).label }}
                                </span>
                                <span v-else class="text-brand-muted">
                                    {{ s.ultima_lectura !== null ? `${s.ultima_lectura}%` : 'sin lecturas' }}
                                    · {{ haceCuanto(s.fecha_ultima_lectura) }}
                                </span>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <p class="font-semibold text-gray-600 mb-1">Válvulas</p>
                        <p v-if="!c.valvulas.length" class="text-brand-muted italic">Sin válvulas</p>
                        <ul class="space-y-1">
                            <li v-for="v in c.valvulas" :key="v.id_valvula" class="flex items-center gap-1.5">
                                <span class="font-medium">#{{ v.id_valvula }}</span>
                                <UBadge size="sm" variant="subtle" :color="buscarOpcion(ESTADOS_VALVULA, v.estado_valvula).color">
                                    {{ buscarOpcion(ESTADOS_VALVULA, v.estado_valvula).label }}
                                </UBadge>
                                <span class="text-brand-muted">{{ v.lpm }} L/min</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>
        </div>

        <p v-else class="text-sm text-brand-muted italic">
            Esta zona no tiene cultivos asignados.
            <NuxtLink to="/zonas" class="text-brand-green underline">Asignar en Zonas</NuxtLink>
        </p>
    </article>
</template>
