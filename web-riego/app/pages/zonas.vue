<script setup lang="ts">
import type { Zona, ZonaCultivoAsignado } from '~/types/zona'
import type { Cultivo } from '~/types/Cultivo'
import { PRIORIDADES_RIEGO, ROL_ADMIN } from '#shared/utils/catalogos'
import { formBtnCTOUi, formBtnError } from '~/utils/formStyle'

const { user } = useUserSession()
const esAdmin = computed(() => user.value?.rol === ROL_ADMIN)
const toast = useToast()

const { data: zonas, error, refresh } = await useFetch<Zona[]>('/api/zonas')
// Lista de cultivos para poder asignarlos a una zona
const { data: cultivos } = await useFetch<Cultivo[]>('/api/cultivos')

function mostrarError(titulo: string, err: unknown) {
    toast.add({
        color: 'error',
        icon: 'i-lucide-alert-circle',
        title: titulo,
        description: getApiErrorMessage(err, 'Error desconocido'),
    })
}

/* ---------------- buscador / filtro ---------------- */

const textoBuscador = ref('')
const filtroPrioridad = ref<number | 'todas'>('todas')

const opcionesFiltroPrioridad = [
    { label: 'Todas las prioridades', value: 'todas' as const },
    ...PRIORIDADES_RIEGO.map(p => ({ label: `Prioridad ${p.label}`, value: p.value })),
]

const zonasFiltradas = computed(() => {
    const termino = textoBuscador.value.trim().toLowerCase()
    return (zonas.value || []).filter((z) => {
        const coincidePrioridad = filtroPrioridad.value === 'todas' || z.prioridad_riego === filtroPrioridad.value
        const coincideTexto = !termino
            || `zona ${z.id_zona}`.includes(termino)
            || (z.resumen_zona || '').toLowerCase().includes(termino)
            || z.zonas_cultivos.some(zc => zc.cultivo.nombre_cultivo.toLowerCase().includes(termino))
        return coincidePrioridad && coincideTexto
    })
})

/* ---------------- crear / editar zona ---------------- */

const mostrarForm = ref(false)
const guardando = ref(false)
const errorForm = ref('')
const idZonaEditar = ref<number | null>(null)
const editando = computed(() => idZonaEditar.value !== null)

const form = reactive({
    resumen: '',
    prioridad: 2,
})

const opcionesPrioridad = PRIORIDADES_RIEGO.map(p => ({ label: p.label, value: p.value }))

function abrirFormNueva() {
    idZonaEditar.value = null
    form.resumen = ''
    form.prioridad = 2
    errorForm.value = ''
    mostrarForm.value = true
}

function abrirFormEditar(zona: Zona) {
    idZonaEditar.value = zona.id_zona
    form.resumen = zona.resumen_zona || ''
    form.prioridad = zona.prioridad_riego
    errorForm.value = ''
    mostrarForm.value = true
}

function cerrarForm() {
    mostrarForm.value = false
    idZonaEditar.value = null
    errorForm.value = ''
}

async function guardarZona() {
    guardando.value = true
    errorForm.value = ''
    const fueEdicion = editando.value
    try {
        const body = { resumen: form.resumen, prioridad: form.prioridad }
        if (fueEdicion) {
            await $fetch(`/api/zonas/${idZonaEditar.value}`, { method: 'PUT', body })
        } else {
            await $fetch('/api/zonas', { method: 'POST', body })
        }
        cerrarForm()
        await refresh()
        toast.add({
            duration: 2000,
            icon: 'i-lucide-check-circle',
            title: fueEdicion ? 'Zona actualizada' : 'Zona creada',
        })
    } catch (err) {
        errorForm.value = getApiErrorMessage(err, 'Ocurrió un error al guardar la zona.')
    } finally {
        guardando.value = false
    }
}

/* ---------------- borrar zona ---------------- */

const mostrarConfirmBorrar = ref(false)
const zonaBorrar = ref<Zona | null>(null)
const borrando = ref(false)

function confirmarBorrarZona(zona: Zona) {
    zonaBorrar.value = zona
    mostrarConfirmBorrar.value = true
}

async function borrarZona() {
    if (!zonaBorrar.value) return
    borrando.value = true
    const id = zonaBorrar.value.id_zona
    try {
        await $fetch(`/api/zonas/${id}`, { method: 'DELETE' })
        mostrarConfirmBorrar.value = false
        zonaBorrar.value = null
        await refresh()
        toast.add({ duration: 2000, icon: 'i-lucide-trash-2', title: 'Zona borrada', description: `Se borró la Zona ${id}` })
    } catch (err) {
        mostrarError('No se pudo borrar la zona', err)
    } finally {
        borrando.value = false
    }
}

/* ---------------- asignar cultivo a zona ---------------- */

const mostrarFormCultivo = ref(false)
const zonaAsignar = ref<Zona | null>(null)
const idCultivoSeleccionado = ref<number | undefined>(undefined)
const asignando = ref(false)
const errorFormCultivo = ref('')

// Solo se ofrecen los cultivos que la zona aún no tiene
const opcionesCultivo = computed(() => {
    const asignados = new Set(zonaAsignar.value?.zonas_cultivos.map(zc => zc.id_cultivo) || [])
    return (cultivos.value || [])
        .filter(c => !asignados.has(c.id_cultivo))
        .map(c => ({ label: `${c.nombre_cultivo} (${c.humedad_min_req}% - ${c.humedad_max_req}%)`, value: c.id_cultivo }))
})

function abrirFormCultivo(zona: Zona) {
    zonaAsignar.value = zona
    idCultivoSeleccionado.value = undefined
    errorFormCultivo.value = ''
    mostrarFormCultivo.value = true
}

async function asignarCultivo() {
    if (!zonaAsignar.value) return
    if (!idCultivoSeleccionado.value) {
        errorFormCultivo.value = 'Selecciona un cultivo.'
        return
    }
    asignando.value = true
    errorFormCultivo.value = ''
    try {
        await $fetch(`/api/zonas/${zonaAsignar.value.id_zona}/cultivos`, {
            method: 'POST',
            body: { idCultivo: idCultivoSeleccionado.value },
        })
        mostrarFormCultivo.value = false
        await refresh()
        toast.add({ duration: 2000, icon: 'i-lucide-sprout', title: 'Cultivo asignado a la zona' })
    } catch (err) {
        errorFormCultivo.value = getApiErrorMessage(err, 'No se pudo asignar el cultivo.')
    } finally {
        asignando.value = false
    }
}

/* ---------------- quitar cultivo de zona ---------------- */

async function quitarCultivo(zona: Zona, zc: ZonaCultivoAsignado) {
    try {
        await $fetch(`/api/zonas/${zona.id_zona}/cultivos/${zc.id_zona_cultivo}`, { method: 'DELETE' })
        await refresh()
        toast.add({
            duration: 2000,
            icon: 'i-lucide-x-circle',
            title: 'Cultivo quitado',
            description: `${zc.cultivo.nombre_cultivo} ya no está en la Zona ${zona.id_zona}`,
        })
    } catch (err) {
        mostrarError('No se pudo quitar el cultivo', err)
    }
}
</script>

<template>
    <div class="p-6">
        <!-- Encabezado -->
        <section class="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
                <h1 class="text-2xl font-bold text-brand-green">Gestión de Zonas</h1>
                <p class="text-sm text-brand-muted">Invernaderos y los cultivos asignados a cada uno</p>
            </div>

            <UButton v-if="esAdmin" icon="i-lucide-plus" variant="outline" color="neutral" @click="abrirFormNueva">
                Agregar Nueva Zona
            </UButton>
        </section>

        <!-- Buscador y filtro -->
        <div class="mb-6 flex flex-col sm:flex-row gap-3">
            <UInput v-model="textoBuscador" icon="i-lucide-search" placeholder="Buscar por zona, descripción o cultivo"
                class="w-full max-w-xl" />
            <USelect v-model="filtroPrioridad" :items="opcionesFiltroPrioridad" class="w-full sm:w-56" />
        </div>

        <div v-if="error" class="bg-brand-red/10 border border-brand-red text-brand-red p-4 rounded-lg mb-6 text-sm">
            Error al conectar con la base de datos: {{ error.statusMessage || error.message }}
        </div>

        <!-- Grilla de zonas -->
        <div v-if="zonasFiltradas.length" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <ZonaCard v-for="zona in zonasFiltradas" :key="zona.id_zona" :zona="zona"
                @editar-zona="abrirFormEditar" @borrar-zona="confirmarBorrarZona"
                @agregar-cultivo="abrirFormCultivo" @quitar-cultivo="quitarCultivo" />
        </div>

        <div v-else-if="!error && !(zonas || []).length"
            class="text-center py-12 border-2 border-dashed border-brand-border rounded-xl bg-brand-surface">
            <UIcon name="i-lucide-warehouse" class="size-10 text-brand-muted" />
            <h3 class="mt-4 text-sm font-semibold text-brand-text">No hay zonas registradas</h3>
            <p class="mt-1 text-xs text-brand-muted">Agrega la primera zona para empezar a asignar cultivos.</p>
        </div>

        <div v-else-if="!error" class="text-center py-12 border-2 border-dashed border-brand-border rounded-xl bg-brand-surface">
            <p class="text-sm text-brand-muted">No se encontraron zonas que coincidan con la búsqueda.</p>
        </div>
    </div>

    <!-- Modal crear / editar zona -->
    <BaseFormModal v-model:open="mostrarForm" :title="editando ? `Editar Zona ${idZonaEditar}` : 'Agregar Zona'"
        :description="editando ? 'Modifica la información de la zona.' : 'Completa los datos para registrar una nueva zona de invernadero.'">
        <form class="space-y-4" @submit.prevent="guardarZona">
            <UFormField label="Resumen de la zona" name="resumen" required
                :help="`${form.resumen.length}/150 caracteres`">
                <UTextarea v-model="form.resumen" :maxlength="150" :rows="3" class="w-full"
                    placeholder="Ej: Invernadero norte, tomates y lechugas, riego por goteo" />
            </UFormField>

            <UFormField label="Prioridad de riego" name="prioridad" required>
                <USelect v-model="form.prioridad" :items="opcionesPrioridad" class="w-full" />
            </UFormField>

            <UAlert v-if="errorForm" color="error" variant="soft" icon="i-lucide-alert-circle" :title="errorForm" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" variant="ghost" color="neutral" @click="cerrarForm">Cancelar</UButton>
                <UButton type="submit" icon="i-lucide-check-circle" :loading="guardando" :ui="formBtnCTOUi">
                    {{ editando ? 'Guardar Cambios' : 'Agregar Zona' }}
                </UButton>
            </div>
        </form>
    </BaseFormModal>

    <!-- Modal asignar cultivo -->
    <BaseFormModal v-model:open="mostrarFormCultivo" :title="`Asignar cultivo a Zona ${zonaAsignar?.id_zona ?? ''}`"
        description="Selecciona el cultivo que se plantará en esta zona.">
        <form class="space-y-4" @submit.prevent="asignarCultivo">
            <UFormField label="Cultivo" name="cultivo" required>
                <USelect v-model="idCultivoSeleccionado" :items="opcionesCultivo" placeholder="Selecciona un cultivo"
                    class="w-full" />
            </UFormField>
            <p v-if="!opcionesCultivo.length" class="text-xs text-brand-muted">
                No hay más cultivos disponibles. Puedes registrar nuevos en la sección Cultivos.
            </p>

            <UAlert v-if="errorFormCultivo" color="error" variant="soft" icon="i-lucide-alert-circle"
                :title="errorFormCultivo" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" variant="ghost" color="neutral" @click="mostrarFormCultivo = false">Cancelar</UButton>
                <UButton type="submit" icon="i-lucide-sprout" :loading="asignando" :disabled="!opcionesCultivo.length"
                    :ui="formBtnCTOUi">
                    Asignar Cultivo
                </UButton>
            </div>
        </form>
    </BaseFormModal>

    <!-- Modal confirmar borrado -->
    <BaseFormModal v-model:open="mostrarConfirmBorrar" title="Borrar Zona"
        :description="zonaBorrar ? `¿Estás seguro que deseas borrar la Zona ${zonaBorrar.id_zona}? Se quitarán también sus cultivos asignados. Esta acción no se puede deshacer.` : ''">
        <div class="flex justify-end gap-3 pt-2">
            <UButton type="button" variant="ghost" color="neutral" @click="mostrarConfirmBorrar = false">Cancelar</UButton>
            <UButton type="button" icon="i-lucide-trash-2" :loading="borrando" :ui="formBtnError" @click="borrarZona">
                Borrar Zona
            </UButton>
        </div>
    </BaseFormModal>
</template>
