<script setup lang="ts">
interface ZonaCultivoItem {
  id_zona_cultivo: number
  id_zona: number
  zona_invernadero?: {
    id_zona: number
    resumen_zona?: string | null
    prioridad_riego: number
  }
  cultivo: {
    nombre_cultivo: string
  }
}

interface SensorItem {
  id_sensor: number
  id_zona_cultivo: number
  nivel_humedad: number
  estado_sensor: number
  zona_cultivo: ZonaCultivoItem
}

interface ValvulaItem {
  id_valvula: number
  id_zona_cultivo: number
  lpm: number
  estado_valvula: number
  zona_cultivo: ZonaCultivoItem
}

interface SensorDetectado {
  id_sensor: number
  humedad: number
  ultimo_latido: number
}

interface ValvulaDetectada {
  id_valvula: number
  lpm: number
  estado_valvula: number
  ultimo_latido: number
}

const toast = useToast()
const { data, refresh } = await useFetch('/api/dispositivos')

const sensores = computed<SensorItem[]>(() => (data.value?.sensores || []) as SensorItem[])
const valvulas = computed<ValvulaItem[]>(() => (data.value?.valvulas || []) as ValvulaItem[])
const zonasCultivos = computed<ZonaCultivoItem[]>(() => (data.value?.zonasCultivos || []) as ZonaCultivoItem[])
const sensoresDetectados = computed<SensorDetectado[]>(() => (data.value?.sensoresDetectados || []) as SensorDetectado[])
const valvulasDetectadas = computed<ValvulaDetectada[]>(() => (data.value?.valvulasDetectadas || []) as ValvulaDetectada[])

// Modal de vinculación
const tipoModal = ref<'sensor' | 'valvula'>('sensor')
const modalAbierto = ref(false)
const guardando = ref(false)
const errorMsg = ref('')

const form = reactive({
  id_dispositivo: '' as number | '',
  id_zona_cultivo: '' as number | '',
})

function formatearId(id: number) {
  return String(id).padStart(2, '0')
}

function abrirModal(tipo: 'sensor' | 'valvula', idPreseleccionado?: number) {
  tipoModal.value = tipo
  errorMsg.value = ''
  form.id_dispositivo = idPreseleccionado || ''
  form.id_zona_cultivo = zonasCultivos.value.length > 0 ? zonasCultivos.value.id_zona_cultivo : ''
  modalAbierto.value = true
}

function cerrarModal() {
  modalAbierto.value = false
  errorMsg.value = ''
}

async function vincularDispositivo() {
  errorMsg.value = ''

  if (!form.id_dispositivo || !form.id_zona_cultivo) {
    errorMsg.value = `Debes seleccionar un ${tipoModal.value === 'sensor' ? 'sensor' : 'válvula'} y una zona.`
    return
  }

  guardando.value = true
  try {
    const payload =
      tipoModal.value === 'sensor'
        ? {
            tipo: 'sensor',
            id_sensor: Number(form.id_dispositivo),
            id_zona_cultivo: Number(form.id_zona_cultivo),
          }
        : {
            tipo: 'valvula',
            id_valvula: Number(form.id_dispositivo),
            id_zona_cultivo: Number(form.id_zona_cultivo),
          }

    await $fetch('/api/dispositivos', {
      method: 'POST',
      body: payload,
    })
    cerrarModal()
    await refresh()
    toast.add({
      duration: 3000,
      color: 'success',
      icon: 'i-lucide-check-circle',
      title: 'Dispositivo vinculado correctamente',
    })
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Error al vincular el dispositivo.'
  } finally {
    guardando.value = false
  }
}

// Modal de Confirmación (Desvincular o Cambiar Zona-Cultivo)
const modalConfirmacionAbierto = ref(false)
const procesandoAccion = ref(false)
const accionPendiente = ref<{
  accion: 'desvincular' | 'cambiar'
  tipo: 'sensor' | 'valvula'
  id: number
  idZonaCultivoActual?: number
} | null>(null)
const nuevaZonaCultivoId = ref<number | ''>('')

function abrirConfirmacion(
  accion: 'desvincular' | 'cambiar',
  tipo: 'sensor' | 'valvula',
  id: number,
  idZonaCultivoActual?: number
) {
  accionPendiente.value = {
    accion,
    tipo,
    id,
    idZonaCultivoActual,
  }
  nuevaZonaCultivoId.value = idZonaCultivoActual || ''
  modalConfirmacionAbierto.value = true
}

function cerrarConfirmacion() {
  modalConfirmacionAbierto.value = false
  accionPendiente.value = null
}

async function confirmarAccionDispositivo() {
  if (!accionPendiente.value) return

  const { accion, tipo, id, idZonaCultivoActual } = accionPendiente.value
  const etiquetaDispositivo = `${tipo === 'sensor' ? 'Sensor' : 'Válvula'} #${formatearId(id)}`

  if (accion === 'cambiar') {
    if (!nuevaZonaCultivoId.value) {
      toast.add({
        color: 'error',
        icon: 'i-lucide-alert-circle',
        title: 'Debes seleccionar una nueva zona de cultivo.',
      })
      return
    }
    if (Number(nuevaZonaCultivoId.value) === idZonaCultivoActual) {
      toast.add({
        color: 'info',
        icon: 'i-lucide-info',
        title: 'Sin cambios',
        description: 'El dispositivo ya está asignado a esa zona de cultivo.',
      })
      return
    }
  }

  procesandoAccion.value = true
  try {
    if (accion === 'desvincular') {
      await $fetch(`/api/dispositivos/${id}?tipo=${tipo}`, { method: 'DELETE' })
      toast.add({
        duration: 3000,
        color: 'success',
        icon: 'i-lucide-unlink',
        title: 'Dispositivo desvinculado',
        description: `${etiquetaDispositivo} fue eliminado de la tabla.`,
      })
    } else {
      await $fetch(`/api/dispositivos/${id}`, {
        method: 'PUT',
        body: {
          tipo,
          id_zona_cultivo: Number(nuevaZonaCultivoId.value),
        },
      })
      toast.add({
        duration: 3000,
        color: 'success',
        icon: 'i-lucide-arrow-left-right',
        title: 'Zona de cultivo actualizada',
        description: `${etiquetaDispositivo} fue reasignado correctamente.`,
      })
    }

    cerrarConfirmacion()
    await refresh()
  } catch (err: any) {
    toast.add({
      duration: 4000,
      color: 'error',
      icon: 'i-lucide-alert-circle',
      title: 'Error al ejecutar la acción',
      description: err?.data?.statusMessage || 'No se pudo completar la operación.',
    })
  } finally {
    procesandoAccion.value = false
  }
}

// Actualización automática en vivo cada 3 segundos
let intervaloRefresco: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  intervaloRefresco = setInterval(() => {
    refresh()
  }, 3000)
})

onUnmounted(() => {
  if (intervaloRefresco) clearInterval(intervaloRefresco)
})
</script>


<template>
  <div class="p-6 md:p-8 max-w-6xl mx-auto">
    <!-- Encabezado -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Dispositivos IoT</h1>
        <p class="text-sm text-gray-500 mt-1">
          Detección automática de sensores y válvulas en red con monitoreo en tiempo real
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          @click="abrirModal('sensor')"
          class="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2.5 rounded-lg shadow-sm transition cursor-pointer flex items-center gap-2 text-sm"
        >
          <span>+ Vincular Sensor</span>
          <span
            v-if="sensoresDetectados.length > 0"
            class="bg-white text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full"
          >
            {{ sensoresDetectados.length }}
          </span>
        </button>

        <button
          @click="abrirModal('valvula')"
          class="bg-sky-600 hover:bg-sky-700 text-white font-medium px-4 py-2.5 rounded-lg shadow-sm transition cursor-pointer flex items-center gap-2 text-sm"
        >
          <span>+ Vincular Válvula</span>
          <span
            v-if="valvulasDetectadas.length > 0"
            class="bg-white text-sky-700 text-xs font-bold px-2 py-0.5 rounded-full"
          >
            {{ valvulasDetectadas.length }}
          </span>
        </button>
      </div>
    </div>

    <!-- Banner de sensores disponibles detectados -->
    <div
      v-if="sensoresDetectados.length > 0"
      class="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
    >
      <div class="flex items-center gap-3">
        <span class="h-3 w-3 rounded-full bg-emerald-500 animate-ping"></span>
        <div>
          <p class="text-sm font-semibold text-emerald-900">
            {{ sensoresDetectados.length === 1
              ? '1 sensor nuevo detectado en línea'
              : `${sensoresDetectados.length} sensores nuevos detectados en línea` }}
          </p>
          <p class="text-xs text-emerald-700">
            Disponibles:
            <span v-for="(s, idx) in sensoresDetectados" :key="s.id_sensor" class="font-semibold">
              Sensor #{{ formatearId(s.id_sensor) }} ({{ s.humedad.toFixed(1) }}%)<span v-if="idx < sensoresDetectados.length - 1">, </span>
            </span>
          </p>
        </div>
      </div>
    </div>

    <!-- Banner de válvulas disponibles detectadas -->
    <div
      v-if="valvulasDetectadas.length > 0"
      class="mb-6 bg-sky-50 border border-sky-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
    >
      <div class="flex items-center gap-3">
        <span class="h-3 w-3 rounded-full bg-sky-500 animate-ping"></span>
        <div>
          <p class="text-sm font-semibold text-sky-900">
            {{ valvulasDetectadas.length === 1
              ? '1 válvula nueva detectada en línea'
              : `${valvulasDetectadas.length} válvulas nuevas detectadas en línea` }}
          </p>
          <p class="text-xs text-sky-700">
            Disponibles:
            <span v-for="(v, idx) in valvulasDetectadas" :key="v.id_valvula" class="font-semibold">
              Válvula #{{ formatearId(v.id_valvula) }} ({{ v.lpm.toFixed(1) }} LPM)<span v-if="idx < valvulasDetectadas.length - 1">, </span>
            </span>
          </p>
        </div>
      </div>
    </div>

        <!-- SECCIÓN 1: TABLA DE SENSORES -->
    <h2 class="text-lg font-bold text-gray-800 mb-3">Sensores de Humedad</h2>
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
              <th class="py-3.5 px-4">ID Sensor</th>
              <th class="py-3.5 px-4">Zona Asignada</th>
              <th class="py-3.5 px-4">Cultivo</th>
              <th class="py-3.5 px-4">Estado</th>
              <th class="py-3.5 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-sm">
            <tr v-if="sensores.length === 0">
              <td colspan="5" class="py-8 text-center text-gray-400">
                No hay sensores vinculados aún. Enciende <code class="bg-gray-100 px-1.5 py-0.5 rounded text-gray-700">node sensor.mjs</code> para detectarlo.
              </td>
            </tr>

            <tr
              v-for="sensor in sensores"
              :key="sensor.id_sensor"
              class="hover:bg-gray-50/80 transition"
            >
              <td class="py-3.5 px-4 font-bold text-gray-800">
                #{{ formatearId(sensor.id_sensor) }}
              </td>
              <td class="py-3.5 px-4 text-gray-700 font-medium">
                {{ sensor.zona_cultivo?.zona_invernadero ? `Zona #${formatearId(sensor.zona_cultivo.zona_invernadero.id_zona)}` : 'Sin zona' }}
              </td>
              <td class="py-3.5 px-4 text-gray-600">
                {{ sensor.zona_cultivo?.cultivo?.nombre_cultivo || 'Sin cultivo' }}
              </td>
              <td class="py-3.5 px-4">
                <span
                  v-if="sensor.estado_sensor === 1"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800"
                >
                  <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Operativo
                </span>
                <span
                  v-else-if="sensor.estado_sensor === 0"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700"
                >
                  <span class="w-2 h-2 rounded-full bg-gray-400"></span>
                  Apagado
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700"
                >
                  <span class="w-2 h-2 rounded-full bg-red-500"></span>
                  Falla / Sin señal
                </span>
              </td>

              <td class="py-3.5 px-4 text-right">
                <div class="inline-flex items-center gap-2">
                  <button
                    @click="abrirConfirmacion('cambiar', 'sensor', sensor.id_sensor, sensor.id_zona_cultivo)"
                    class="text-sky-600 hover:text-sky-800 font-medium text-xs px-2.5 py-1.5 rounded hover:bg-sky-50 transition cursor-pointer"
                  >
                    Cambiar zona cultivo
                  </button>
                  <button
                    @click="abrirConfirmacion('desvincular', 'sensor', sensor.id_sensor)"
                    class="text-red-600 hover:text-red-800 font-medium text-xs px-2.5 py-1.5 rounded hover:bg-red-50 transition cursor-pointer"
                  >
                    Desvincular
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

       <!-- SECCIÓN 2: TABLA DE VÁLVULAS -->
    <h2 class="text-lg font-bold text-gray-800 mb-3">Válvulas de Riego</h2>
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
              <th class="py-3.5 px-4">ID Válvula</th>
              <th class="py-3.5 px-4">Zona Asignada</th>
              <th class="py-3.5 px-4">Cultivo</th>
              <th class="py-3.5 px-4">Estado</th>
              <th class="py-3.5 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-sm">
            <tr v-if="valvulas.length === 0">
              <td colspan="5" class="py-8 text-center text-gray-400">
                No hay válvulas vinculadas aún. Enciende <code class="bg-gray-100 px-1.5 py-0.5 rounded text-gray-700">node valvula.mjs</code> para detectarla.
              </td>
            </tr>

            <tr
              v-for="valvula in valvulas"
              :key="valvula.id_valvula"
              class="hover:bg-gray-50/80 transition"
            >
              <td class="py-3.5 px-4 font-bold text-gray-800">
                #{{ formatearId(valvula.id_valvula) }}
              </td>
              <td class="py-3.5 px-4 text-gray-700 font-medium">
                {{ valvula.zona_cultivo?.zona_invernadero ? `Zona #${formatearId(valvula.zona_cultivo.zona_invernadero.id_zona)}` : 'Sin zona' }}
              </td>
              <td class="py-3.5 px-4 text-gray-600">
                {{ valvula.zona_cultivo?.cultivo?.nombre_cultivo || 'Sin cultivo' }}
              </td>
              <td class="py-3.5 px-4">
                <span
                  v-if="valvula.estado_valvula === 1"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800"
                >
                  <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Abierta
                </span>
                <span
                  v-else-if="valvula.estado_valvula === 0"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700"
                >
                  <span class="w-2 h-2 rounded-full bg-gray-400"></span>
                  Cerrada
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700"
                >
                  <span class="w-2 h-2 rounded-full bg-red-500"></span>
                  Falla / Sin señal
                </span>
              </td>

              <td class="py-3.5 px-4 text-right">
                <div class="inline-flex items-center gap-2">
                  <button
                    @click="abrirConfirmacion('cambiar', 'valvula', valvula.id_valvula, valvula.id_zona_cultivo)"
                    class="text-sky-600 hover:text-sky-800 font-medium text-xs px-2.5 py-1.5 rounded hover:bg-sky-50 transition cursor-pointer"
                  >
                    Cambiar zona cultivo
                  </button>
                  <button
                    @click="abrirConfirmacion('desvincular', 'valvula', valvula.id_valvula)"
                    class="text-red-600 hover:text-red-800 font-medium text-xs px-2.5 py-1.5 rounded hover:bg-red-50 transition cursor-pointer"
                  >
                    Desvincular
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>


    <!-- Modal de Vinculación -->
    <div
      v-if="modalAbierto"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div class="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-bold text-gray-800">
            {{ tipoModal === 'sensor' ? 'Vincular Sensor Detectado' : 'Vincular Válvula Detectada' }}
          </h2>
          <button
            @click="cerrarModal"
            class="text-gray-400 hover:text-gray-600 text-xl leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>

        <div
          v-if="errorMsg"
          class="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
        >
          {{ errorMsg }}
        </div>

        <form @submit.prevent="vincularDispositivo" class="space-y-4">
          <!-- Selector de Sensor -->
          <div v-if="tipoModal === 'sensor'">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Sensores en Línea Disponibles
            </label>
            <select
              v-model="form.id_dispositivo"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="" disabled>
                {{ sensoresDetectados.length === 0 ? 'Buscando sensores encendidos...' : 'Selecciona un sensor...' }}
              </option>
              <option
                v-for="s in sensoresDetectados"
                :key="s.id_sensor"
                :value="s.id_sensor"
              >
                Sensor #{{ formatearId(s.id_sensor) }} — En línea ({{ s.humedad.toFixed(1) }}% humedad)
              </option>
            </select>
            <p v-if="sensoresDetectados.length === 0" class="text-xs text-amber-600 mt-1.5">
              No se detectan sensores sin vincular. Inicia <code class="bg-amber-50 px-1 rounded">node sensor.mjs</code>.
            </p>
          </div>

          <!-- Selector de Válvula -->
          <div v-else>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Válvulas en Línea Disponibles
            </label>
            <select
              v-model="form.id_dispositivo"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="" disabled>
                {{ valvulasDetectadas.length === 0 ? 'Buscando válvulas encendidas...' : 'Selecciona una válvula...' }}
              </option>
              <option
                v-for="v in valvulasDetectadas"
                :key="v.id_valvula"
                :value="v.id_valvula"
              >
                Válvula #{{ formatearId(v.id_valvula) }} — En línea ({{ v.lpm.toFixed(1) }} LPM)
              </option>
            </select>
            <p v-if="valvulasDetectadas.length === 0" class="text-xs text-amber-600 mt-1.5">
              No se detectan válvulas sin vincular. Inicia <code class="bg-amber-50 px-1 rounded">node valvula.mjs</code>.
            </p>
          </div>

          <!-- Zona y Cultivo -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Zona y Cultivo Asignado
            </label>
            <select
              v-model="form.id_zona_cultivo"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="" disabled>Selecciona una zona...</option>
              <option
                v-for="zc in zonasCultivos"
                :key="zc.id_zona_cultivo"
                :value="zc.id_zona_cultivo"
              >
                Zona #{{ formatearId(zc.zona_invernadero?.id_zona || zc.id_zona) }} — {{ zc.cultivo?.nombre_cultivo }}
            </option>
            </select>
          </div>

          <div class="flex justify-end gap-2 pt-3">
            <button
              type="button"
              @click="cerrarModal"
              class="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="guardando || !form.id_dispositivo"
              class="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg transition cursor-pointer"
            >
              {{ guardando ? 'Vinculando...' : 'Vincular Dispositivo' }}
            </button>
          </div>
        </form>
      </div>
    </div>

        <!-- Modal de Confirmación de Acción (Cambiar Zona Cultivo / Desvincular) -->
    <div
      v-if="modalConfirmacionAbierto"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div class="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
        <div class="flex items-start justify-between gap-3">
          <div class="space-y-1.5">
            <h2 class="text-lg font-bold text-gray-800">
              ¿Está seguro de
              {{
                accionPendiente?.accion === 'desvincular'
                  ? 'desvincular el dispositivo'
                  : 'cambiar la zona cultivo de este dispositivo'
              }}?
            </h2>
            <p class="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
              Antes de tomar esta acción se sugiere crear un reporte del dispositivo asignado a esta zona cultivo.
            </p>
          </div>
          <button
            @click="cerrarConfirmacion"
            class="text-gray-400 hover:text-gray-600 text-xl leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>

        <!-- Selector de nueva Zona-Cultivo solo cuando elige Cambiar zona cultivo -->
        <div v-if="accionPendiente?.accion === 'cambiar'">
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Seleccionar Nueva Zona y Cultivo
          </label>
          <select
            v-model="nuevaZonaCultivoId"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="" disabled>Selecciona una zona de cultivo...</option>
            <option
              v-for="zc in zonasCultivos"
              :key="zc.id_zona_cultivo"
              :value="zc.id_zona_cultivo"
            >
              Zona #{{ formatearId(zc.zona_invernadero?.id_zona || zc.id_zona) }} — {{ zc.cultivo?.nombre_cultivo }}
            </option>
          </select>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            :disabled="procesandoAccion"
            @click="cerrarConfirmacion"
            class="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            :disabled="procesandoAccion"
            @click="confirmarAccionDispositivo"
            :class="
              accionPendiente?.accion === 'desvincular'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-sky-600 hover:bg-sky-700'
            "
            class="px-4 py-2 text-sm font-medium text-white disabled:opacity-50 rounded-lg transition cursor-pointer"
          >
            {{
              procesandoAccion
                ? 'Procesando...'
                : accionPendiente?.accion === 'desvincular'
                  ? 'Sí, desvincular'
                  : 'Sí, cambiar zona cultivo'
            }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>
