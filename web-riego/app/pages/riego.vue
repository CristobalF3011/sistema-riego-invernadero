<script setup lang="ts">
import type { Zona } from '~/types/zona'
import { formBtnCTOUi, formBtnError, formBtnOutlineCTOUi } from '~/utils/formStyle'

const toast = useToast()
const { data: zonas, refresh: refrescarZonas } = await useFetch<Zona[]>('/api/zonas')

const opcionesZonas = computed(() =>
    (zonas.value || []).map(z => ({
        label: `Zona #${z.id_zona}${z.resumen_zona ? ` - ${z.resumen_zona}` : ''}`,
        value: z.id_zona,
    }))
)

const opcionesZonaCultivo = computed(() =>
    (zonas.value || []).flatMap(z =>
        z.zonas_cultivos.map(zc => ({
            label: `Zona #${z.id_zona} · ${zc.cultivo.nombre_cultivo} (Base: ${zc.cultivo.humedad_min_req}% - ${zc.cultivo.humedad_max_req}%)`,
            value: zc.id_zona_cultivo,
        }))
    )
)

const { user } = useUserSession()
const esAdmin = computed(() => user.value?.rol === 1)

const todasLasSecciones = [
    {
        id: 'automatico',
        titulo: 'Control de Riego Automático',
        subtitulo: 'Enciende o detiene la operación automática de válvulas y sensores',
        icono: 'i-lucide-droplets',
    },
    {
        id: 'umbrales',
        titulo: 'Igualar Umbrales de Zona',
        subtitulo: 'Unifica o restaura la humedad mínima y máxima de los cultivos en un invernadero',
        icono: 'i-lucide-sliders-horizontal',
    },
    {
        id: 'manual',
        titulo: 'Riego Manual Puntual',
        subtitulo: 'Activa una zona específica de forma manual fuera de programación',
        icono: 'i-lucide-hand',
    },
]

const secciones = computed(() =>
    esAdmin.value ? todasLasSecciones : todasLasSecciones.filter((s) => s.id !== 'umbrales')
)

const indiceActivo = ref(0)

function irAnterior() {
    indiceActivo.value = (indiceActivo.value - 1 + secciones.value.length) % secciones.value.length
}

function irSiguiente() {
    indiceActivo.value = (indiceActivo.value + 1) % secciones.value.length
}

const tarjetasVisibles = computed(() => {
    const total = secciones.value.length
    if (total === 0) return []

    if (total === 2) {
        return secciones.value.map((sec, idx) => ({
            posicion: idx === indiceActivo.value ? ('centro' as const) : ('derecha' as const),
            data: sec,
        }))
    }

    const idxIzq = (indiceActivo.value - 1 + total) % total
    const idxDer = (indiceActivo.value + 1) % total

    return [
        { posicion: 'izquierda' as const, data: secciones.value[idxIzq] },
        { posicion: 'centro' as const, data: secciones.value[indiceActivo.value] },
        { posicion: 'derecha' as const, data: secciones.value[idxDer] },
    ]
})


const cargando = ref(false)
const modalDetenerAbierto = ref(false)

async function iniciarRiegoAutomatico() {
    cargando.value = true
    try {
        const res = await $fetch<{ ok: boolean; yaActivo?: boolean }>('/api/riego/control', {
            method: 'POST',
            body: { accion: 'iniciar' },
        })

        if (res.yaActivo) {
            toast.add({
                duration: 3000,
                color: 'info',
                icon: 'i-lucide-info',
                title: 'El riego automático ya está iniciado',
                description: 'Todos los sensores operativos ya se encuentran activos.',
            })
            return
        }

        toast.add({
            duration: 3000,
            color: 'success',
            icon: 'i-lucide-check-circle',
            title: 'Sistema automático iniciado',
            description: 'Sensores y válvulas habilitados.',
        })
    } catch (err) {
        toast.add({
            color: 'error',
            icon: 'i-lucide-alert-circle',
            title: 'Error al iniciar riego',
            description: getApiErrorMessage(err, 'No se pudo iniciar el riego automático.'),
        })
    } finally {
        cargando.value = false
    }
}

async function confirmarDetencion(apagarSensores: boolean) {
    modalDetenerAbierto.value = false
    cargando.value = true
    try {
        const res = await $fetch<{ ok: boolean; yaDetenido?: boolean }>('/api/riego/control', {
            method: 'POST',
            body: { accion: 'detener', apagar_sensores: apagarSensores },
        })

        if (res.yaDetenido) {
            toast.add({
                duration: 3000,
                color: 'info',
                icon: 'i-lucide-info',
                title: 'El sistema ya está detenido',
                description: 'No hay válvulas regando actualmente.',
            })
            return
        }

        toast.add({
            duration: 3000,
            color: 'warning',
            icon: 'i-lucide-check-circle',
            title: 'Riego automático detenido',
            description: apagarSensores
                ? 'Válvulas cerradas y sensores de humedad apagados.'
                : 'Válvulas cerradas. Los sensores siguen monitoreando.',
        })
    } catch (err) {
        toast.add({
            color: 'error',
            icon: 'i-lucide-alert-circle',
            title: 'Error al detener',
            description: getApiErrorMessage(err, 'No se pudo detener el sistema.'),
        })
    } finally {
        cargando.value = false
    }
}


const zonaSeleccionadaUmbral = ref<number | undefined>(undefined)
const humMinIgualada = ref<number>(40)
const humMaxIgualada = ref<number>(75)
const zonaCultivoRestaurar = ref<number | undefined>(undefined)

async function igualarUmbralesZona() {
    if (!zonaSeleccionadaUmbral.value) {
        toast.add({ color: 'error', icon: 'i-lucide-alert-circle', title: 'Selecciona una zona de invernadero primero.' })
        return
    }
    if (humMinIgualada.value >= humMaxIgualada.value) {
        toast.add({ color: 'error', icon: 'i-lucide-alert-circle', title: 'La humedad mínima debe ser menor que la máxima.' })
        return
    }

    cargando.value = true
    try {
        await $fetch('/api/riego/umbrales', {
            method: 'PUT',
            body: {
                id_zona: zonaSeleccionadaUmbral.value,
                humMinIgualada: humMinIgualada.value,
                humMaxIgualada: humMaxIgualada.value,
            },
        })
        await refrescarZonas()
        toast.add({
            duration: 2500,
            icon: 'i-lucide-check-circle',
            title: 'Umbrales igualados',
            description: `Aplicado (${humMinIgualada.value}% - ${humMaxIgualada.value}%) en la Zona #${zonaSeleccionadaUmbral.value}.`,
        })
    } catch (err) {
        toast.add({
            color: 'error',
            icon: 'i-lucide-alert-circle',
            title: 'Error al actualizar',
            description: getApiErrorMessage(err, 'No se pudieron igualar los umbrales.'),
        })
    } finally {
        cargando.value = false
    }
}

async function restaurarUmbralOriginal() {
    if (!zonaCultivoRestaurar.value) {
        toast.add({ color: 'error', icon: 'i-lucide-alert-circle', title: 'Selecciona una zona de cultivo primero.' })
        return
    }
    cargando.value = true
    try {
        await $fetch('/api/riego/restaurar', {
            method: 'POST',
            body: { id_zona_cultivo: zonaCultivoRestaurar.value },
        })
        zonaCultivoRestaurar.value = undefined
        await refrescarZonas()
        toast.add({
            duration: 2500,
            icon: 'i-lucide-rotate-ccw',
            title: 'Umbral restaurado',
            description: 'Ahora vuelve a usar los valores registrados en la tabla Cultivo.',
        })
    } catch (err) {
        toast.add({
            color: 'error',
            icon: 'i-lucide-alert-circle',
            title: 'No se pudo restaurar',
            description: getApiErrorMessage(err, 'Error al restaurar umbral original.'),
        })
    } finally {
        cargando.value = false
    }
}

const zonaSeleccionadaManual = ref<number | undefined>(undefined)

async function activarRiegoManualZona() {
    if (!zonaSeleccionadaManual.value) {
        toast.add({ color: 'error', icon: 'i-lucide-alert-circle', title: 'Selecciona una zona para activar el riego manual.' })
        return
    }
    cargando.value = true
    try {
        const res = await $fetch<{ ok: boolean; yaActivo?: boolean }>('/api/riego/manual', {
            method: 'POST',
            body: { id_zona: zonaSeleccionadaManual.value, accion: 'iniciar' },
        })

        if (res.yaActivo) {
            toast.add({
                duration: 3000,
                color: 'info',
                icon: 'i-lucide-info',
                title: 'Zona ya activa',
                description: `La Zona #${zonaSeleccionadaManual.value} ya está regando actualmente.`,
            })
            return
        }

        toast.add({
            duration: 3000,
            color: 'success',
            icon: 'i-lucide-sprout',
            title: 'Riego manual iniciado',
            description: `Válvulas activadas en la Zona #${zonaSeleccionadaManual.value}.`,
        })
    } catch (err) {
        toast.add({
            color: 'error',
            icon: 'i-lucide-alert-circle',
            title: 'Error en riego manual',
            description: getApiErrorMessage(err, 'No se pudo iniciar el riego manual.'),
        })
    } finally {
        cargando.value = false
    }
}

async function detenerRiegoManualZona() {
    if (!zonaSeleccionadaManual.value) {
        toast.add({
            duration: 3500,
            color: 'error',
            icon: 'i-lucide-alert-circle',
            title: 'Selecciona una zona para detener el riego.',
        })
        return
    }
    cargando.value = true
    try {
        const res = await $fetch<{ ok: boolean; yaDetenido?: boolean }>('/api/riego/manual', {
            method: 'POST',
            body: { id_zona: zonaSeleccionadaManual.value, accion: 'detener' },
        })

        if (res.yaDetenido) {
            toast.add({
                duration: 3000,
                color: 'info',
                icon: 'i-lucide-info',
                title: 'Zona ya detenida',
                description: `La Zona #${zonaSeleccionadaManual.value} no tiene riegos activos en este momento.`,
            })
            return
        }

        toast.add({
            duration: 3500,
            color: 'warning',
            icon: 'i-lucide-square',
            title: 'Riego de zona detenido',
            description: `Se cerraron las válvulas y se registró el consumo en la Zona #${zonaSeleccionadaManual.value}.`,
        })
    } catch (err) {
        toast.add({
            duration: 4000,
            color: 'error',
            icon: 'i-lucide-alert-circle',
            title: 'Error al detener riego',
            description: getApiErrorMessage(err, 'No se pudo detener el riego de la zona.'),
        })
    } finally {
        cargando.value = false
    }
}


</script>


<template>
    <div class="p-6 overflow-hidden">
        <section class="mb-6">
            <h1 class="text-2xl font-bold text-brand-green">Gestión de Riego</h1>
            <p class="text-sm text-brand-muted">Control operativo de válvulas, sensores y umbrales por zona</p>
        </section>

        <div class="relative flex items-center justify-center min-h-[calc(100vh-14rem)]">
            <UButton
                icon="i-lucide-chevron-left"
                size="xl"
                color="neutral"
                variant="solid"
                aria-label="Anterior"
                class="z-20 rounded-full shadow-md border border-brand-border/60 bg-white text-brand-text hover:bg-brand-surface shrink-0"
                @click="irAnterior"
            />

            <div class="flex items-center justify-center gap-6 w-full max-w-6xl px-4">
                <div
                    v-for="item in tarjetasVisibles"
                    :key="`${item.posicion}-${item.data.id}`"
                    class="rounded-2xl border bg-white transition-all duration-300 flex flex-col justify-between p-8"
                    :class="[
                        item.posicion === 'centro'
                            ? 'w-full max-w-xl min-h-[430px] border-brand-green/60 shadow-lg scale-100 opacity-100 z-10'
                            : 'hidden md:flex w-72 min-h-[300px] border-brand-border/50 shadow-sm scale-90 opacity-50 hover:opacity-80 cursor-pointer select-none'
                    ]"
                    @click="item.posicion === 'izquierda' ? irAnterior() : item.posicion === 'derecha' ? irSiguiente() : null"
                >
                    <div>
                        <div class="flex items-center gap-3 mb-2">
                            <div class="p-2.5 rounded-xl bg-brand-green/10 text-brand-green">
                                <UIcon :name="item.data.icono" class="size-6" />
                            </div>
                            <h2 class="text-xl font-bold text-brand-text">{{ item.data.titulo }}</h2>
                        </div>
                        <p class="text-sm text-brand-muted">{{ item.data.subtitulo }}</p>
                    </div>

                    <div v-if="item.posicion === 'centro'" class="my-6 flex-1 flex flex-col justify-center">
                        <!-- 1: Control de Riego Automático -->
                        <div v-if="item.data.id === 'automatico'" class="flex flex-col sm:flex-row gap-4">
                            <UButton
                                size="xl"
                                icon="i-lucide-play"
                                :loading="cargando"
                                :ui="formBtnCTOUi"
                                class="flex-1 py-5 justify-center font-semibold"
                                @click="iniciarRiegoAutomatico"
                            >
                                Iniciar Riego Automático
                            </UButton>
                            <UButton
                                size="xl"
                                icon="i-lucide-square"
                                :disabled="cargando"
                                :ui="formBtnError"
                                class="flex-1 py-5 justify-center font-semibold"
                                @click="modalDetenerAbierto = true"
                            >
                                Detener Riego Automático
                            </UButton>
                        </div>
                        <!-- 2: Igualar Umbrales de Zona + Restaurar individual -->
                        <div v-else-if="item.data.id === 'umbrales'" class="space-y-5">
                            <div class="space-y-3">
                                <UFormField label="Zona de Invernadero a igualar" name="zonaUmbral">
                                    <USelect
                                        v-model="zonaSeleccionadaUmbral"
                                        :items="opcionesZonas"
                                        placeholder="Selecciona un invernadero..."
                                        class="w-full"
                                    />
                                </UFormField>

                                <div class="grid grid-cols-2 gap-3">
                                    <UFormField label="Humedad minima (%)" name="humMin">
                                        <UInput v-model.number="humMinIgualada" type="number" min="0" max="100" class="w-full" />
                                    </UFormField>
                                    <UFormField label="Humedad maxima (%)" name="humMax">
                                        <UInput v-model.number="humMaxIgualada" type="number" min="0" max="100" class="w-full" />
                                    </UFormField>
                                </div>

                                <UButton
                                    size="md"
                                    icon="i-lucide-check-check"
                                    :loading="cargando"
                                    :ui="formBtnCTOUi"
                                    class="w-full justify-center font-semibold"
                                    @click="igualarUmbralesZona"
                                >
                                    Igualar Umbrales en esta Zona
                                </UButton>
                            </div>

                            <div class="border-t border-brand-border/60 pt-4 space-y-3">
                                <UFormField label="Restaurar cultivo individual a valores base" name="restaurarZc">
                                    <USelect
                                        v-model="zonaCultivoRestaurar"
                                        :items="opcionesZonaCultivo"
                                        placeholder="Selecciona zona y cultivo..."
                                        class="w-full"
                                    />
                                </UFormField>

                                <UButton
                                    size="md"
                                    icon="i-lucide-rotate-ccw"
                                    variant="outline"
                                    :loading="cargando"
                                    :ui="formBtnOutlineCTOUi"
                                    class="w-full justify-center font-semibold"
                                    @click="restaurarUmbralOriginal"
                                >
                                    Volver a Umbrales de Tabla Cultivo
                                </UButton>
                            </div>
                        </div>

                        <!-- 3: Riego Manual Puntual -->
<div v-else class="space-y-4">
    <UFormField label="Seleccionar Zona a Regar" name="zonaManual">
        <USelect
            v-model="zonaSeleccionadaManual"
            :items="opcionesZonas"
            placeholder="Selecciona una zona..."
            class="w-full"
        />
    </UFormField>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <UButton
            size="lg"
            icon="i-lucide-sprout"
            :loading="cargando"
            :ui="formBtnCTOUi"
            class="w-full justify-center font-semibold"
            @click="activarRiegoManualZona"
        >
            Activar Riego
        </UButton>

        <UButton
            size="lg"
            icon="i-lucide-square"
            color="error"
            variant="soft"
            :loading="cargando"
            :ui="formBtnError"
            class="w-full justify-center font-semibold"
            @click="detenerRiegoManualZona"
        >
            Detener Riego
        </UButton>
    </div>
</div>
                    </div>

                    <div v-else class="my-auto text-center">
                        <span class="text-xs font-medium text-brand-green">Clic o flecha para abrir</span>
                    </div>

                    <div v-if="item.posicion === 'centro'" class="flex justify-center gap-2 pt-2">
                        <span
                            v-for="(sec, idx) in secciones"
                            :key="sec.id"
                            class="h-2 rounded-full transition-all"
                            :class="idx === indiceActivo ? 'w-6 bg-brand-green' : 'w-2 bg-brand-border'"
                        />
                    </div>
                </div>
            </div>

            <UButton
                icon="i-lucide-chevron-right"
                size="xl"
                color="neutral"
                variant="solid"
                aria-label="Siguiente"
                class="z-20 rounded-full shadow-md border border-brand-border/60 bg-white text-brand-text hover:bg-brand-surface shrink-0"
                @click="irSiguiente"
            />
        </div>

        <UModal v-model:open="modalDetenerAbierto" title="Detener Riego Automático">
            <template #body>
                <p class="text-sm text-brand-text mb-4">
                    Se cerrarán todas las válvulas activas de inmediato. ¿Deseas apagar también los sensores de humedad de suelo?
                </p>
                <div class="flex flex-col sm:flex-row justify-end gap-3">
                    <UButton variant="outline" color="neutral" @click="confirmarDetencion(false)">
                        No, dejar sensores activos
                    </UButton>
                    <UButton :ui="formBtnError" @click="confirmarDetencion(true)">
                        Sí, apagar válvulas y sensores
                    </UButton>
                </div>
            </template>
        </UModal>
    </div>
</template>
