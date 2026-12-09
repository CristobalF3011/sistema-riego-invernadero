<script setup lang="ts">
import { formBtnCTOUi, formBtnOutlineCTOUi } from '~/utils/formStyle'

const { user } = useUserSession()
const esAdmin = computed(() => user.value?.rol === 1)

interface ZonaItem {
    id_zona: number
    resumen_zona?: string | null
}

interface RiegoItem {
    id_riego: number
    id_zona: number
    id_valvula: number | null
    id_usuario: number | null
    volumen_agua: number | null
    tipo_activacion: number // 1: Manual, 2: Automático
    fecha_hora_inicio: string
    fecha_hora_termino: string | null
    zona?: ZonaItem
    valvula?: { id_valvula: number; lpm: number }
    usuario?: { nombre_completo: string } | null
}

interface AlertaItem {
    id_alerta: number
    id_usuario: number
    id_zona: number | null
    id_sensor: number | null
    id_valvula: number | null
    tipo_anomalia: string
    mensaje: string
    fecha_hora: string
    zona?: ZonaItem | null
    usuario?: { nombre_completo: string }
}

const toast = useToast()
const { data, pending, refresh } = await useFetch('/api/reportes')

const riegos = computed(() => (data.value?.riegos || []) as RiegoItem[])
const alertas = computed(() => (data.value?.alertas || []) as AlertaItem[])
const zonas = computed(() => (data.value?.zonas || []) as ZonaItem[])

// Navegación entre las 3 opciones principales
const vistaActiva = ref<'riegos' | 'alertas' | 'consumo'>('riegos')

const pestanas = [
    { id: 'riegos' as const, label: 'Historial de Riegos', icono: 'i-lucide-droplets' },
    { id: 'alertas' as const, label: 'Historial de Alertas', icono: 'i-lucide-triangle-alert' },
    { id: 'consumo' as const, label: 'Reporte de Consumo de Agua', icono: 'i-lucide-bar-chart-3' },
]

// Filtros compartidos
const filtroZona = ref<number | undefined>(undefined)
const filtroTipoRiego = ref<number | undefined>(undefined)
const fechaDesde = ref<string>('')
const fechaHasta = ref<string>('')

const opcionesZonas = computed(() => [
    { label: 'Todas las zonas', value: undefined },
    ...zonas.value.map((z) => ({
        label: `Zona #${String(z.id_zona).padStart(2, '0')}${z.resumen_zona ? ` - ${z.resumen_zona}` : ''}`,
        value: z.id_zona,
    })),
])

const opcionesTipoRiego = [
    { label: 'Todos los tipos', value: undefined },
    { label: 'Manual', value: 1 },
    { label: 'Automático', value: 2 },
]

function cumpleRangoFecha(fechaIso: string) {
    const fecha = new Date(fechaIso)
    if (fechaDesde.value) {
        const desde = new Date(`${fechaDesde.value}T00:00:00`)
        if (fecha < desde) return false
    }
    if (fechaHasta.value) {
        const hasta = new Date(`${fechaHasta.value}T23:59:59`)
        if (fecha > hasta) return false
    }
    return true
}

// 1. Riegos filtrados
const riegosFiltrados = computed(() =>
    riegos.value.filter((r) => {
        if (filtroZona.value && r.id_zona !== filtroZona.value) return false
        if (filtroTipoRiego.value && r.tipo_activacion !== filtroTipoRiego.value) return false
        if (!cumpleRangoFecha(r.fecha_hora_inicio)) return false
        return true
    })
)

// 2. Alertas filtradas
const alertasFiltradas = computed(() =>
    alertas.value.filter((a) => {
        if (filtroZona.value && a.id_zona !== filtroZona.value) return false
        if (!cumpleRangoFecha(a.fecha_hora)) return false
        return true
    })
)

// 3. Cálculos de consumo de agua
function calcularLitrosRiego(r: RiegoItem): number {
    if (typeof r.volumen_agua === 'number' && !Number.isNaN(r.volumen_agua)) {
        return r.volumen_agua
    }
    if (r.fecha_hora_termino && r.valvula?.lpm) {
        const ms = new Date(r.fecha_hora_termino).getTime() - new Date(r.fecha_hora_inicio).getTime()
        const minutos = Math.max(0, ms / 60000)
        return Number((minutos * r.valvula.lpm).toFixed(2))
    }
    return 0
}

const totalLitrosConsumidos = computed(() =>
    Number(riegosFiltrados.value.reduce((acc, r) => acc + calcularLitrosRiego(r), 0).toFixed(2))
)

const totalRiegosCompletados = computed(
    () => riegosFiltrados.value.filter((r) => r.fecha_hora_termino !== null).length
)

const promedioLitrosPorRiego = computed(() => {
    if (totalRiegosCompletados.value === 0) return 0
    return Number((totalLitrosConsumidos.value / totalRiegosCompletados.value).toFixed(2))
})

const consumoPorZona = computed(() => {
    const mapa = new Map<number, { id_zona: number; nombre: string; riegos: number; litros: number }>()

    for (const z of zonas.value) {
        mapa.set(z.id_zona, {
            id_zona: z.id_zona,
            nombre: `Zona #${String(z.id_zona).padStart(2, '0')}${z.resumen_zona ? ` - ${z.resumen_zona}` : ''}`,
            riegos: 0,
            litros: 0,
        })
    }

    for (const r of riegosFiltrados.value) {
        const item = mapa.get(r.id_zona) || {
            id_zona: r.id_zona,
            nombre: `Zona #${String(r.id_zona).padStart(2, '0')}`,
            riegos: 0,
            litros: 0,
        }
        item.riegos += 1
        item.litros = Number((item.litros + calcularLitrosRiego(r)).toFixed(2))
        mapa.set(r.id_zona, item)
    }

    return Array.from(mapa.values())
})

function formatearFecha(fechaIso: string | null) {
    if (!fechaIso) return 'En curso...'
    return new Date(fechaIso).toLocaleString('es-CL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    })
}

function limpiarFiltros() {
    filtroZona.value = undefined
    filtroTipoRiego.value = undefined
    fechaDesde.value = ''
    fechaHasta.value = ''
}

const eliminando = ref(false)

async function eliminarRegistrosFiltrados() {
    const hayFiltroActivo = Boolean(
        filtroZona.value ||
            (vistaActiva.value !== 'alertas' && filtroTipoRiego.value) ||
            fechaDesde.value ||
            fechaHasta.value
    )

    if (!hayFiltroActivo) {
        toast.add({
            duration: 3500,
            color: 'error',
            icon: 'i-lucide-alert-circle',
            title: 'Filtro requerido',
            description: 'Debes elegir al menos un filtro antes de eliminar registros.',
        })
        return
    }

    const totalActual =
        vistaActiva.value === 'alertas' ? alertasFiltradas.value.length : riegosFiltrados.value.length

    if (totalActual === 0) {
        toast.add({
            duration: 3000,
            color: 'info',
            icon: 'i-lucide-info',
            title: 'Sin registros',
            description: 'No hay registros que coincidan con los filtros actuales para eliminar.',
        })
        return
    }

    eliminando.value = true
    try {
                const res = await $fetch<{ ok: boolean; eliminados: number }>('/api/reportes/filtrados', {
            method: 'DELETE',
            query: {
                tipo: vistaActiva.value,
                id_zona: filtroZona.value,
                tipo_activacion: vistaActiva.value !== 'alertas' ? filtroTipoRiego.value : undefined,
                fecha_desde: fechaDesde.value || undefined,
                fecha_hasta: fechaHasta.value || undefined,
            },
        })


        await refresh()

        toast.add({
            duration: 3500,
            color: 'success',
            icon: 'i-lucide-trash-2',
            title: 'Registros eliminados',
            description: `Se eliminaron ${res.eliminados} registro(s) filtrados correctamente.`,
        })
    } catch (err: any) {
        toast.add({
            duration: 4000,
            color: 'error',
            icon: 'i-lucide-alert-circle',
            title: 'No se pudo eliminar',
            description: err?.data?.statusMessage || 'Ocurrió un error al eliminar los registros.',
        })
    } finally {
        eliminando.value = false
    }
}


function exportarReporteCSV() {
    const fechaHoy = new Date().toISOString().slice(0, 10)
    let filas: (string | number)[][] = []
    let nombreArchivo = `reporte_${fechaHoy}.csv`
    let descripcionToast = 'Se descargó el archivo CSV con los datos filtrados.'

    if (vistaActiva.value === 'alertas') {
        if (alertasFiltradas.value.length === 0) {
            toast.add({
                duration: 3000,
                color: 'info',
                icon: 'i-lucide-info',
                title: 'Sin datos para exportar',
                description: 'No hay alertas en la tabla actual para descargar.',
            })
            return
        }

        filas = [
            ['ID Alerta', 'Fecha y Hora', 'Tipo Anomalia', 'Zona', 'Sensor', 'Valvula', 'Detalle'],
            ...alertasFiltradas.value.map((a) => [
                a.id_alerta,
                formatearFecha(a.fecha_hora),
                a.tipo_anomalia,
                a.id_zona ? `Zona #${String(a.id_zona).padStart(2, '0')}` : 'Sin zona',
                a.id_sensor ? `Sensor #${String(a.id_sensor).padStart(2, '0')}` : '-',
                a.id_valvula ? `Valvula #${String(a.id_valvula).padStart(2, '0')}` : '-',
                a.mensaje.replace(/"/g, "'"),
            ]),
        ]
        nombreArchivo = `historial_alertas_${fechaHoy}.csv`
        descripcionToast = 'Se descargó el CSV con el historial de alertas filtrado.'
    } else {
        if (riegosFiltrados.value.length === 0) {
            toast.add({
                duration: 3000,
                color: 'info',
                icon: 'i-lucide-info',
                title: 'Sin datos para exportar',
                description: 'No hay riegos en la tabla actual para descargar.',
            })
            return
        }

        filas = [
            ['ID Riego', 'Zona', 'Valvula', 'Tipo Activacion', 'Operador', 'Inicio', 'Termino', 'Consumo (Litros)'],
            ...riegosFiltrados.value.map((r) => [
                r.id_riego,
                `Zona #${String(r.id_zona).padStart(2, '0')}`,
                r.id_valvula ? `#${String(r.id_valvula).padStart(2, '0')}` : 'Valvula eliminada',
                r.tipo_activacion === 1 ? 'Manual' : 'Automatico',
                r.usuario?.nombre_completo || 'Sistema Automatico',
                formatearFecha(r.fecha_hora_inicio),
                formatearFecha(r.fecha_hora_termino),
                calcularLitrosRiego(r),
            ]),
        ]
        nombreArchivo =
            vistaActiva.value === 'riegos'
                ? `historial_riegos_${fechaHoy}.csv`
                : `reporte_consumo_agua_${fechaHoy}.csv`
        descripcionToast =
            vistaActiva.value === 'riegos'
                ? 'Se descargó el CSV con el historial de riegos filtrado.'
                : 'Se descargó el CSV con el reporte de consumo de agua.'
    }

    // Agrega BOM (\uFEFF) para que Excel abra tildes y eñes correctamente en español
    const contenidoCsv = '\uFEFF' + filas.map((fila) => fila.map((v) => `"${v}"`).join(',')).join('\n')
    const blob = new Blob([contenidoCsv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.setAttribute('download', nombreArchivo)
    document.body.appendChild(enlace)
    enlace.click()
    document.body.removeChild(enlace)
    URL.revokeObjectURL(url)

    toast.add({
        duration: 2500,
        color: 'success',
        icon: 'i-lucide-download',
        title: 'Archivo CSV exportado',
        description: descripcionToast,
    })
}

const filtroDispositivo = ref<string | undefined>(undefined)

const opcionesDispositivos = computed(() => {
    const mapa = new Map<string, string>()
    for (const a of alertas.value) {
        if (a.id_sensor) {
            mapa.set(`sensor-${a.id_sensor}`, `Sensor #${String(a.id_sensor).padStart(2, '0')}`)
        }
        if (a.id_valvula) {
            mapa.set(`valvula-${a.id_valvula}`, `Válvula #${String(a.id_valvula).padStart(2, '0')}`)
        }
    }
    return Array.from(mapa.entries()).map(([value, label]) => ({ label, value }))
})


</script>


<template>
    <div class="p-6 max-w-7xl mx-auto space-y-6">
                <!-- Encabezado -->
        <section class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold text-brand-green">Reportes e Historial</h1>
                <p class="text-sm text-brand-muted">
                    Consulta de eventos de riego, registro de anomalías y consumo hídrico por zona
                </p>
            </div>

            <div class="flex items-center gap-2">
                <UButton
                    icon="i-lucide-refresh-cw"
                    variant="outline"
                    :loading="pending"
                    :ui="formBtnOutlineCTOUi"
                    @click="refresh()"
                >
                    Actualizar
                </UButton>
                <UButton
                    v-if="esAdmin"
                    icon="i-lucide-file-spreadsheet"
                    :ui="formBtnCTOUi"
                    @click="exportarReporteCSV"
                >
                    Exportar CSV
                </UButton>
            </div>
        </section>



        <!-- Selector de las 3 opciones -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
                v-for="tab in pestanas"
                :key="tab.id"
                type="button"
                class="flex items-center gap-3 p-4 rounded-xl border text-left transition cursor-pointer"
                :class="
                    vistaActiva === tab.id
                        ? 'bg-brand-green/10 border-brand-green text-brand-green font-semibold shadow-sm'
                        : 'bg-white border-brand-border/60 text-brand-text hover:bg-brand-surface'
                "
                @click="vistaActiva = tab.id"
            >
                <UIcon :name="tab.icono" class="size-5 shrink-0" />
                <span class="text-sm">{{ tab.label }}</span>
            </button>
        </div>

                <!-- Barra de filtros -->
        <div
            class="bg-white rounded-xl border border-brand-border/60 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end"
            :class="
                vistaActiva === 'consumo' || (vistaActiva === 'riegos' && !esAdmin)
                    ? 'lg:grid-cols-5'
                    : 'lg:grid-cols-6'
            "
        >
            <UFormField label="Filtrar por Zona" name="filtroZona">
                <USelect v-model="filtroZona" :items="opcionesZonas" placeholder="Todas las zonas" class="w-full" />
            </UFormField>

            <UFormField v-if="vistaActiva !== 'alertas'" label="Tipo de Activación" name="filtroTipo">
                <USelect v-model="filtroTipoRiego" :items="opcionesTipoRiego" placeholder="Todos" class="w-full" />
            </UFormField>

            <UFormField label="Desde" name="fechaDesde">
                <UInput v-model="fechaDesde" type="date" class="w-full" />
            </UFormField>

            <UFormField label="Hasta" name="fechaHasta">
                <UInput v-model="fechaHasta" type="date" class="w-full" />
            </UFormField>

            <UButton variant="outline" color="neutral" icon="i-lucide-x" class="justify-center" @click="limpiarFiltros">
                Limpiar filtros
            </UButton>

            <UButton
                v-if="vistaActiva === 'alertas' || (vistaActiva === 'riegos' && esAdmin)"
                color="error"
                variant="soft"
                icon="i-lucide-trash-2"
                :loading="eliminando"
                class="justify-center"
                @click="eliminarRegistrosFiltrados"
            >
                Eliminar filtrados
            </UButton>
        </div>



        <!-- VISTA 1: HISTORIAL DE RIEGOS -->
        <div v-if="vistaActiva === 'riegos'" class="bg-white rounded-xl border border-brand-border/60 overflow-hidden shadow-sm">
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                    <thead>
                        <tr class="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
                            <th class="py-3.5 px-4">ID</th>
                            <th class="py-3.5 px-4">Zona</th>
                            <th class="py-3.5 px-4">Válvula</th>
                            <th class="py-3.5 px-4">Activación</th>
                            <th class="py-3.5 px-4">Responsable</th>
                            <th class="py-3.5 px-4">Inicio</th>
                            <th class="py-3.5 px-4">Término</th>
                            <th class="py-3.5 px-4 text-right">Agua (L)</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100 text-sm">
                        <tr v-if="riegosFiltrados.length === 0">
                            <td colspan="8" class="py-8 text-center text-gray-400">
                                No se encontraron registros de riego con los filtros actuales.
                            </td>
                        </tr>
                        <tr v-for="r in riegosFiltrados" :key="r.id_riego" class="hover:bg-gray-50/80 transition">
                            <td class="py-3 px-4 font-bold text-gray-700">#{{ r.id_riego }}</td>
                            <td class="py-3 px-4 font-medium">Zona #{{ String(r.id_zona).padStart(2, '0') }}</td>
                            <td class="py-3 px-4 text-gray-600">
                                {{ r.id_valvula ? `Válvula #${String(r.id_valvula).padStart(2, '0')}` : 'Válvula eliminada' }}
                            </td>                            
                            <td class="py-3 px-4">
                                <span
                                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                                    :class="
                                        r.tipo_activacion === 1
                                            ? 'bg-sky-100 text-sky-800'
                                            : 'bg-emerald-100 text-emerald-800'
                                    "
                                >
                                    {{ r.tipo_activacion === 1 ? 'Manual' : 'Automático' }}
                                </span>
                            </td>
                            <td class="py-3 px-4 text-gray-600">
                                {{ r.usuario?.nombre_completo || 'Sistema Automático' }}
                            </td>
                            <td class="py-3 px-4 text-gray-600 text-xs">{{ formatearFecha(r.fecha_hora_inicio) }}</td>
                            <td class="py-3 px-4 text-xs">
                                <span v-if="r.fecha_hora_termino" class="text-gray-600">
                                    {{ formatearFecha(r.fecha_hora_termino) }}
                                </span>
                                <span v-else class="text-emerald-600 font-semibold animate-pulse">
                                    Regando ahora...
                                </span>
                            </td>
                            <td class="py-3 px-4 text-right font-semibold text-gray-800">
                                {{ calcularLitrosRiego(r).toFixed(2) }} L
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        <!-- VISTA 2: HISTORIAL DE ALERTAS -->
        <div v-else-if="vistaActiva === 'alertas'" class="bg-white rounded-xl border border-brand-border/60 overflow-hidden shadow-sm">
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                    <thead>
                        <tr class="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
                            <th class="py-3.5 px-4">ID</th>
                            <th class="py-3.5 px-4">Fecha y Hora</th>
                            <th class="py-3.5 px-4">Tipo Anomalía</th>
                            <th class="py-3.5 px-4">Zona / Dispositivo</th>
                            <th class="py-3.5 px-4">Detalle</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100 text-sm">
                        <tr v-if="alertasFiltradas.length === 0">
                            <td colspan="5" class="py-8 text-center text-gray-400">
                                No hay alertas registradas aún.
                            </td>
                        </tr>
                        <tr v-for="a in alertasFiltradas" :key="a.id_alerta" class="hover:bg-gray-50/80 transition">
                            <td class="py-3 px-4 font-bold text-gray-700">#{{ a.id_alerta }}</td>
                            <td class="py-3 px-4 text-xs text-gray-600">{{ formatearFecha(a.fecha_hora) }}</td>
                            <td class="py-3 px-4">
                                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                                    {{ a.tipo_anomalia }}
                                </span>
                            </td>
                            <td class="py-3 px-4 text-xs text-gray-700">
                                <span v-if="a.id_zona">Zona #{{ String(a.id_zona).padStart(2, '0') }} </span>
                                <span v-if="a.id_sensor">· Sensor #{{ String(a.id_sensor).padStart(2, '0') }} </span>
                                <span v-if="a.id_valvula">· Válvula #{{ String(a.id_valvula).padStart(2, '0') }}</span>
                            </td>
                            <td class="py-3 px-4 text-gray-700">{{ a.mensaje }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- VISTA 3: REPORTE DE CONSUMO DE AGUA -->
        <div v-else class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="bg-white rounded-xl border border-brand-border/60 p-5 shadow-sm">
                    <p class="text-xs uppercase font-semibold text-brand-muted">Consumo Total Filtrado</p>
                    <p class="text-3xl font-bold text-brand-green mt-1">{{ totalLitrosConsumidos }} L</p>
                </div>

                <div class="bg-white rounded-xl border border-brand-border/60 p-5 shadow-sm">
                    <p class="text-xs uppercase font-semibold text-brand-muted">Riegos Finalizados</p>
                    <p class="text-3xl font-bold text-brand-text mt-1">{{ totalRiegosCompletados }}</p>
                </div>

                <div class="bg-white rounded-xl border border-brand-border/60 p-5 shadow-sm">
                    <p class="text-xs uppercase font-semibold text-brand-muted">Promedio por Riego</p>
                    <p class="text-3xl font-bold text-sky-600 mt-1">{{ promedioLitrosPorRiego }} L</p>
                </div>
            </div>

            <div class="bg-white rounded-xl border border-brand-border/60 overflow-hidden shadow-sm">
                <div class="px-4 py-3 bg-gray-50 border-b border-gray-200">
                    <h2 class="text-sm font-bold text-gray-700">Desglose de Consumo por Zona de Invernadero</h2>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
                                <th class="py-3 px-4">Zona</th>
                                <th class="py-3 px-4 text-center">Total Riegos</th>
                                <th class="py-3 px-4 text-right">Consumo Acumulado (Litros)</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-100 text-sm">
                            <tr v-for="z in consumoPorZona" :key="z.id_zona" class="hover:bg-gray-50/80 transition">
                                <td class="py-3 px-4 font-medium text-gray-800">{{ z.nombre }}</td>
                                <td class="py-3 px-4 text-center text-gray-600">{{ z.riegos }}</td>
                                <td class="py-3 px-4 text-right font-bold text-brand-green">{{ z.litros.toFixed(2) }} L</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</template>
