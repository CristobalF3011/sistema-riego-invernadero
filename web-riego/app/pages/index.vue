<script setup lang="ts">
//const { user } = useUserSession()
import type { RespuestaMonitoreo } from '#shared/types/monitoreo'
import { formSwitchUi } from '~/utils/formStyle'


// Cada cuánto se refrescan los datos automáticamente
const INTERVALO_REFRESCO_MS = 10_000

const { data, error, refresh, pending } = await useFetch<RespuestaMonitoreo>('/api/monitoreo')

/* ---------------- refresco automático ---------------- */

const autoRefresco = ref(true)
let temporizador: ReturnType<typeof setInterval> | undefined

function iniciarTemporizador() {
    detenerTemporizador()
    temporizador = setInterval(() => {
        // no refrescar si la pestaña no está visible (ahorra consultas a la BD)
        if (autoRefresco.value && document.visibilityState === 'visible') refresh()
    }, INTERVALO_REFRESCO_MS)
}
function detenerTemporizador() {
    if (temporizador) clearInterval(temporizador)
    temporizador = undefined
}

onMounted(iniciarTemporizador)
onBeforeUnmount(detenerTemporizador)

const horaActualizacion = computed(() =>
    data.value ? new Date(data.value.generado_en).toLocaleTimeString('es-CL') : '--',
)

/* ---------------- filtro ---------------- */

const soloConProblemas = ref(false)
const zonasMostradas = computed(() => {
    const zonas = data.value?.zonas || []
    return soloConProblemas.value ? zonas.filter(z => z.estado_humedad !== 'optimo') : zonas
})

/* ---------------- tarjetas resumen ---------------- */

const tarjetas = computed(() => {
    const r = data.value?.resumen
    if (!r) return []
    return [
        {
            titulo: 'Zonas bajo umbral',
            valor: `${r.zonas_bajo_umbral} / ${r.total_zonas}`,
            icono: 'i-lucide-droplet-off',
            alerta: r.zonas_bajo_umbral > 0,
        },
        {
            titulo: 'Sensores operativos',
            valor: `${r.sensores_operativos} / ${r.total_sensores}`,
            icono: 'i-lucide-radio',
            alerta: r.sensores_operativos < r.total_sensores,
        },
        {
            titulo: 'Válvulas abiertas',
            valor: `${r.valvulas_abiertas}`,
            icono: 'i-lucide-toggle-right',
            alerta: r.valvulas_falla > 0,
            detalle: r.valvulas_falla > 0 ? `${r.valvulas_falla} con falla` : undefined,
        },
        {
            titulo: 'Riegos en curso',
            valor: `${r.riegos_activos}`,
            icono: 'i-lucide-shower-head',
            alerta: false,
        },
    ]
})

function fechaHora(iso: string) {
    return new Date(iso).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
    <div class="p-6">
        <!-- Banner de bienvenida animado -->
        <BannerPrincipal />
        <!-- Banner de bienvenida animado -->

        <!-- Encabezado -->
        <section class="mb-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
                <h1 class="text-2xl font-bold text-brand-green">Monitoreo</h1>
                <p class="text-sm text-brand-muted">Estado en tiempo real de la humedad, sensores y válvulas</p>
            </div>

            <div class="flex flex-wrap items-center gap-3">
                <span class="text-xs text-brand-muted">Actualizado: {{ horaActualizacion }}</span>
                <USwitch v-model="autoRefresco" label="Auto (10 s)" :ui="formSwitchUi" />
                <UButton icon="i-lucide-refresh-cw" variant="outline" color="neutral" size="sm" :loading="pending"
                    @click="() => refresh()">
                    Actualizar
                </UButton>
            </div>
        </section>

        <div v-if="error" class="bg-brand-red/10 border border-brand-red text-brand-red p-4 rounded-lg mb-6 text-sm">
            Error al cargar el monitoreo: {{ error.statusMessage || error.message }}
        </div>

        <!-- Tarjetas resumen -->
        <div v-if="data" class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div v-for="t in tarjetas" :key="t.titulo" class="rounded-xl border bg-white p-4 shadow-sm"
                :class="t.alerta ? 'border-brand-red/50' : 'border-brand-border/60'">
                <div class="flex items-center justify-between">
                    <p class="text-xs font-semibold uppercase tracking-wide text-brand-muted">{{ t.titulo }}</p>
                    <UIcon :name="t.icono" class="size-5" :class="t.alerta ? 'text-brand-red' : 'text-brand-green'" />
                </div>
                <p class="mt-2 text-2xl font-bold text-brand-text">{{ t.valor }}</p>
                <p v-if="t.detalle" class="text-xs text-brand-red">{{ t.detalle }}</p>
            </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
            <!-- Zonas -->
            <div>
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-lg font-bold text-brand-text">Zonas</h2>
                    <UCheckbox v-model="soloConProblemas" label="Solo zonas que requieren atención" />
                </div>

                <div v-if="zonasMostradas.length" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <MonitoreoZonaCard v-for="zona in zonasMostradas" :key="zona.id_zona" :zona="zona" />
                </div>
                <div v-else-if="data && !data.zonas.length"
                    class="text-center py-12 border-2 border-dashed border-brand-border rounded-xl bg-brand-surface">
                    <UIcon name="i-lucide-warehouse" class="size-10 text-brand-muted" />
                    <h3 class="mt-4 text-sm font-semibold text-brand-text">No hay zonas registradas</h3>
                    <p class="mt-1 text-xs text-brand-muted">
                        Crea zonas en la sección <NuxtLink to="/zonas" class="text-brand-green underline">Zonas</NuxtLink>.
                    </p>
                </div>
                <div v-else-if="data"
                    class="text-center py-12 border-2 border-dashed border-brand-border rounded-xl bg-brand-surface">
                    <UIcon name="i-lucide-check-circle" class="size-10 text-brand-green" />
                    <p class="mt-2 text-sm text-brand-muted">Todas las zonas están en rango óptimo.</p>
                </div>
            </div>

            <!-- Alertas recientes -->
            <aside>
                <h2 class="text-lg font-bold text-brand-text mb-4">Alertas recientes</h2>
                <div class="rounded-xl border border-brand-border/60 bg-white divide-y divide-brand-border/30">
                    <div v-for="a in data?.alertas_recientes || []" :key="a.id_alerta" class="p-3">
                        <div class="flex items-center justify-between gap-2">
                            <span class="flex items-center gap-1.5 text-sm font-semibold text-brand-red">
                                <UIcon name="i-lucide-triangle-alert" class="size-4" />
                                {{ a.tipo_anomalia }}
                            </span>
                            <span class="text-[11px] text-brand-muted whitespace-nowrap">{{ fechaHora(a.fecha_hora) }}</span>
                        </div>
                        <p class="text-xs text-gray-600 mt-1 line-clamp-2">{{ a.mensaje }}</p>
                        <p class="text-[11px] text-brand-muted mt-1">
                            <span v-if="a.id_zona">Zona {{ a.id_zona }}</span>
                            <span v-if="a.id_sensor"> · Sensor #{{ a.id_sensor }}</span>
                            <span v-if="a.id_valvula"> · Válvula #{{ a.id_valvula }}</span>
                        </p>
                    </div>
                    <p v-if="!data?.alertas_recientes?.length" class="p-4 text-sm text-brand-muted text-center">
                        Sin alertas registradas.
                    </p>
                </div>
            </aside>
        </div>
    </div>
</template>
