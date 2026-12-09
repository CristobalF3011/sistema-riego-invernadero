<script setup lang="ts">
import type { Cultivo } from '~/types/Cultivo';

const props = defineProps<{
    cultivo : Cultivo
}>()

const { user } = useUserSession()

</script>

<template>
  <div class="bg-surface/20 border border-border/40 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between h-full">
    
    <!-- Encabezado de la Tarjeta (Nombre e Icono) -->
    <header class="flex justify-between items-start mb-3">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-border/70">Cultivo</span>
        <h3 class="text-xl font-bold text-border mt-0.5">{{ cultivo.nombre_cultivo }}</h3>
      </div>
    </header>

      <!-- Rango de Humedad -->
    <div class="bg-white/60 rounded-lg p-3 border border-border/20">
    <p class="text-xs text-gray-600 font-medium mb-1">Humedades min/max</p>
    <div class="flex justify-between items-center text-sm font-semibold text-gray-800">
        <span>Min: <strong class="text-border">{{ cultivo.humedad_min_req }}%</strong></span>
        <span class="text-gray-400">|</span>
        <span>Max: <strong class="text-border">{{ cultivo.humedad_max_req }}%</strong></span>
    </div>
    </div>

      <!-- Info -->
      <div v-if="cultivo.info_cultivo" class="text-xs text-gray-600 italic px-1">
        {{ cultivo.info_cultivo }}
      </div>

      <!-- 2. Agregamos el v-if a los botones para validar que el rol sea 1 (Administrador) -->
      <button v-if="user?.rol === 1" type="button" @click="$emit('borrar-cultivo',cultivo)" class="w-full bg-red-600/20 border-red-500/30 text-red-400 font-semibold py-2.5 rounded-xl hover:bg-red-600/40 transition-colors mt-2">
        Borrar Cultivo
      </button>

      <button v-if="user?.rol === 1" type="button" @click="$emit('editar-cultivo', cultivo)" class="w-full bg-blue-600/20 border-blue-500/30 text-blue-400 font-semibold py-2.5 rounded-xl hover:bg-blue-600/40 transition-colors mt-2">
        Editar Cultivo
      </button>

  </div>
</template>
