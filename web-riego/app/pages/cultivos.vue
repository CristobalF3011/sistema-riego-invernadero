<script setup lang="ts">

import CultivoCard from '~/components/CultivoCard.vue';

import {ref, computed} from 'vue';

import type { Cultivo } from '~/types/Cultivo';

const {data:cultivos,pending,error, refresh} = await useFetch<Cultivo[]>('/api/cultivos')

/* agregar cultivo */

const mostrarFormAgregar = ref(false)
const errorFormAgregar = ref('')
const guardandoNuevoCultivo = ref(false)

const formNuevoCultivo = reactive({
    id: '',
    nombre: '',
    humedadMin: '',
    humedadMax: '',
    info: ''
})

const { user } = useUserSession()

function resetFormAgregar() {
    formNuevoCultivo.id = ''
    formNuevoCultivo.nombre = ''
    formNuevoCultivo.humedadMin = ''
    formNuevoCultivo.humedadMax = ''
    formNuevoCultivo.info = ''
    errorFormAgregar.value = ''
}

function cerrarFormAgregar() {
    mostrarFormAgregar.value = false
    /** */
    editandoCultivo.value = false
    idCultivoEditar.value = null

    resetFormAgregar()
}

async function guardarCultivo() {
    guardandoNuevoCultivo.value = true
    errorFormAgregar.value = ''

    try {
        if(editandoCultivo.value && idCultivoEditar.value){

            await $fetch(`/api/cultivos/${idCultivoEditar.value}`, {
            method: 'PUT',
            body: {
                nombre: formNuevoCultivo.nombre,
                humedadMin: formNuevoCultivo.humedadMin,
                humedadMax: formNuevoCultivo.humedadMax,
                info: formNuevoCultivo.info,
            }
        })

        }else{

            await $fetch('/api/cultivos', {
            method: 'POST',
            body: {
                nombre: formNuevoCultivo.nombre,
                humedadMin: formNuevoCultivo.humedadMin,
                humedadMax: formNuevoCultivo.humedadMax,
                info: formNuevoCultivo.info,
            }
        })

        }

        cerrarFormAgregar()
        await refresh()

    } catch (err: any) {
        errorFormAgregar.value = err.data?.statusMessage || 'Ocurrio un error al intentar guardar el cultivo.'
    } finally {
        guardandoNuevoCultivo.value = false
    }
}


/* borrar cultivo */


const mostrarConfirmBorrar = ref(false)
const borrandoCultivo = ref(false)
const cultivoBorrar = ref<Cultivo | null>(null)

function confirmarBorrarCultivo(cultivo: Cultivo) {
    cultivoBorrar.value = cultivo
    mostrarConfirmBorrar.value = true
}

function cerrarConfirmBorrar() {
    cultivoBorrar.value = null
    mostrarConfirmBorrar.value = false
}

async function borrarCultivo() {
    borrandoCultivo.value = true
    try {
        await $fetch(`/api/cultivos/${cultivoBorrar.value?.id_cultivo}`, { method: 'DELETE' })
        const nombre = cultivoBorrar.value?.nombre_cultivo
        cerrarConfirmBorrar()
        await refresh()
        useToast().add({
            duration: 2000,
            icon: 'i-lucide-trash-2',
            title: 'Borrado de Cultivo',
            description: `Se borro el cultivo ${nombre}`
        })
    }
    catch (err: any) { }
    finally {
        borrandoCultivo.value = false
    }
}

/*editar/actualizar cultivo */

const editandoCultivo = ref(false)
const idCultivoEditar = ref<number | null>(null)

function prepararEditarCCultivo(cultivo:Cultivo){
    editandoCultivo.value = true
    idCultivoEditar.value = cultivo.id_cultivo

    formNuevoCultivo.nombre = cultivo.nombre_cultivo
    formNuevoCultivo.humedadMin = cultivo.humedad_min_req.toString()
    formNuevoCultivo.humedadMax = cultivo.humedad_max_req.toString()
    formNuevoCultivo.info = cultivo.info_cultivo || ''

    mostrarFormAgregar.value = true
}

/*seguir aqui */

/* para filtrar un cultivo */
const textoBuscador = ref('')

const cultivosFiltrados = computed(() => {
  
  if (!textoBuscador.value.trim()) {
    return cultivos.value || []
  }
  
  /*convertir en minuscula */
  const termino = textoBuscador.value.toLowerCase()
  
  return (cultivos.value || []).filter(cultivo => {
    return cultivo.nombre_cultivo.toLowerCase().includes(termino)
  })
})


</script>



<template>
  <div class="p-6">
    <!-- Encabezado -->
    <section class="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      
      <!-- Div 1: Título y Descripción Breve -->
      <div>
        <h1 class="text-2xl font-bold text-brand-green">Gestión de Cultivos</h1>
        <p class="text-sm text-brand-muted">Listado de cultivos registrados</p>
      </div>

      <!-- Div 2: Botón de Acción Principal -->
      <div>
        <UButton v-if="user?.rol === 1" @click="mostrarFormAgregar = true" variant="outline" color="neutral">
            Agregar Nuevo Cultivo
        </UButton>
      </div>


    </section>

     <!-- Buscador de Cultivos -->
    <div class="mb-6 w-full max-w-xl ">
      <UInput 
        v-model="textoBuscador" 
        icon="i-lucide-search"
        variant="outline" 
        highlight 
        :ui="{
          base: 'bg-white text-slate-900 border-brand-border placeholder:text-clip w-full min-w-[300px]',
          ring: 'focus-within:ring-2 focus-within:ring-brand-purple focus-within:border-brand-purple'
        }" 
        placeholder="Buscar cultivo por nombre" 
      />
    </div>

    <!-- Estado de Carga / Error por si falla la BD de XAMPP -->
    <div v-if="error" class="bg-brand-red/10 border border-brand-red text-brand-red p-4 rounded-lg mb-6 text-sm">
       Error al conectar con la base de datos: {{ error.message}}
    </div>

    <!-- 2. GRILLA DE TARJETAS (Muestra los cultivos reales de la BD) -->
    <div v-if="cultivosFiltrados && cultivosFiltrados.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      
      <!-- Iteramos la lista usando la clave primaria 'id_cultivo' -->
      <CultivoCard v-for="cultivo in cultivosFiltrados" :key="cultivo.id_cultivo" :cultivo="cultivo" @borrar-cultivo="confirmarBorrarCultivo" @editar-cultivo="prepararEditarCCultivo"  />

    </div>

     

    <!-- Si la tabla en phpMyAdmin no tiene registros -->
    <div v-else-if="!error" class="text-center py-12 border-2 border-dashed border-brand-border rounded-xl bg-brand-surface">
      <span class="text-4xl">?</span>
      <h3 class="mt-4 text-sm font-semibold text-brand-text">No hay cultivos registrados</h3>
      <p class="mt-1 text-xs text-brand-muted">La tabla de la base de datos se encuentra vacia.</p>
    </div>

    <!-- Si el filtro no encuentra ninguna coincidencia -->
    <div v-else class="text-center py-12 border-2 border-dashed border-brand-border rounded-xl bg-brand-surface">
      <p class="text-sm text-brand-muted">No se encontraron cultivos que coincidan con la búsqueda.</p>
    </div>

  </div>

  <BaseFormModal v-model:open="mostrarFormAgregar" :title="editandoCultivo ? 'Editar Cultivo' : 'Agregar Cultivo'"
    :description="editandoCultivo ? 'Modifica los parámetros del cultivo seleccionado.' : 'Completa los datos para registrar un nuevo cultivo.'"
        class="bg-brand-surface border border-brand-border rounded-2xl" :ui="{
            content: 'bg-brand-surface border border-brand-border text-brand-text',
            header: 'text-brand-text border-b border-brand-border',
            title: 'text-brand-text font-bold text-xl',
            description: 'text-brand-muted text-sm'
        }">
        <form class="space-y-4" @submit.prevent="guardarCultivo">

            <UFormField label="Nombre" name="nombre" :ui="{ label: 'text-brand-text font-semibold' }">
                <UInput v-model="formNuevoCultivo.nombre" variant="outline" highlight :ui="{
                    base: 'bg-slate-900 text-white border-brand-border',
                    ring: 'focus-within:ring-2 focus-within:ring-brand-purple focus-within:border-brand-purple'
                }" placeholder="..." />
            </UFormField>

            <UFormField label="Humedad Minima para su riego" name="humedadMin" :ui="{ label: 'text-brand-text font-semibold' }">
                <UInput v-model="formNuevoCultivo.humedadMin" type="number" variant="outline" highlight :ui="{
                    base: 'bg-slate-900 text-white border-brand-border',
                    ring: 'focus-within:ring-2 focus-within:ring-brand-purple focus-within:border-brand-purple'
                }" placeholder="0.0" />
            </UFormField>

            <UFormField label="Humedad Maxima para su riego" name="humedadMax" :ui="{ label: 'text-brand-text font-semibold' }">
                <UInput v-model="formNuevoCultivo.humedadMax" type="number" variant="outline" highlight :ui="{
                    base: 'bg-slate-900 text-white border-brand-border',
                    ring: 'focus-within:ring-2 focus-within:ring-brand-purple focus-within:border-brand-purple'
                }" placeholder="99.999999" />
            </UFormField>

            <UFormField label="Informacion adicional del cultivo" name="info" :ui="{ label: 'text-brand-text font-semibold' }">
                <UInput v-model="formNuevoCultivo.info" variant="outline" highlight :ui="{
                    base: 'bg-slate-900 text-white border-brand-border',
                    ring: 'focus-within:ring-2 focus-within:ring-brand-purple focus-within:border-brand-purple'
                }" placeholder="..." />
            </UFormField>

            <UAlert v-if="errorFormAgregar" color="error" variant="soft" icon="alert-circle"
                :title="errorFormAgregar" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" variant="ghost" class="text-brand-muted hover:text-brand-text hover:bg-white/5"
                    @click="cerrarFormAgregar">
                    Cancelar
                </UButton>

                <UButton type="submit" icon="check-circle" :loading="guardandoNuevoCultivo"
                    class="bg-brand-purple text-brand-text font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-purple/80 transition-colors">
                    {{ editandoCultivo ? 'Guardar Cambios' : 'Agregar Cultivo' }}
                </UButton>


            </div>
        </form>
    </BaseFormModal>



    <BaseFormModal v-if="mostrarConfirmBorrar" v-model:open="mostrarConfirmBorrar" title="Borrar Cultivo" :description="cultivoBorrar
        ? `¿Estás seguro que deseas borrar el cultivo ${cultivoBorrar.nombre_cultivo}? Esta acción no se puede deshacer.`
        : ''" class="bg-brand-surface border border-brand-border rounded-2xl" :ui="{
            content: 'bg-brand-surface border border-brand-border text-brand-text',
            header: 'text-brand-text border-b border-brand-border',
            title: 'text-brand-text font-bold text-xl',
            description: 'text-brand-text/80 text-sm'
        }">
        <div class="space-y-4 pt-2">

            <div class="flex justify-end gap-3 pt-4 border-t border-brand-border/30">

                <UButton type="button" variant="ghost" class="text-brand-muted hover:text-brand-text hover:bg-white/5"
                    @click="cerrarConfirmBorrar">
                    Cancelar
                </UButton>

                <UButton type="button" icon="i-lucide-trash-2" :loading="borrandoCultivo" @click="borrarCultivo"
                    class="bg-red-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-red-700 transition-colors">
                    Borrar Cultivo
                </UButton>
            </div>
        </div>
    </BaseFormModal>
</template>