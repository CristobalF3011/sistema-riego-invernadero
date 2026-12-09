<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Usuario } from '~/types/usuario'
import { ROLES, ROL_ADMIN, ROL_EMPLEADO, buscarOpcion } from '#shared/utils/catalogos'
import { formBtnCTOUi, formBtnError } from '~/utils/formStyle'

// Solo los administradores pueden entrar a esta página
definePageMeta({ middleware: 'admin' })

const { user } = useUserSession()
const toast = useToast()

const { data: usuarios, error, refresh, pending } = await useFetch<Usuario[]>('/api/usuarios')

/* ---------------- buscador y filtros ---------------- */

const textoBuscador = ref('')
const filtroEstado = ref<'todos' | 'activos' | 'inactivos'>('todos')

const opcionesFiltroEstado = [
    { label: 'Todos', value: 'todos' },
    { label: 'Activos', value: 'activos' },
    { label: 'Inactivos', value: 'inactivos' },
]

const usuariosFiltrados = computed(() => {
    const termino = textoBuscador.value.trim().toLowerCase()
    return (usuarios.value || []).filter((u) => {
        const coincideTexto = !termino
            || u.nombre_completo.toLowerCase().includes(termino)
            || u.correo.toLowerCase().includes(termino)
        const coincideEstado = filtroEstado.value === 'todos'
            || (filtroEstado.value === 'activos' && u.activo)
            || (filtroEstado.value === 'inactivos' && !u.activo)
        return coincideTexto && coincideEstado
    })
})

const totalActivos = computed(() => (usuarios.value || []).filter(u => u.activo).length)
const totalAdmins = computed(() => (usuarios.value || []).filter(u => u.activo && u.rol === ROL_ADMIN).length)

/* ---------------- tabla ---------------- */

const columnas: TableColumn<Usuario>[] = [
    { accessorKey: 'nombre_completo', header: 'Nombre' },
    { accessorKey: 'correo', header: 'Correo' },
    { accessorKey: 'telefono', header: 'Teléfono' },
    { accessorKey: 'rol', header: 'Rol' },
    { accessorKey: 'activo', header: 'Estado' },
    { id: 'acciones', header: '' },
]

const esUsuarioConectado = (u: Usuario) => u.id_usuario === user.value?.id_usuario

/* ---------------- crear / editar ---------------- */

const mostrarForm = ref(false)
const guardando = ref(false)
const errorForm = ref('')
const idUsuarioEditar = ref<number | null>(null)
const editando = computed(() => idUsuarioEditar.value !== null)

const form = reactive({
    nombre: '',
    correo: '',
    telefono: '',
    rol: ROL_EMPLEADO as number,
    contrasena: '',
    confirmarContrasena: '',
})

const opcionesRol = ROLES.map(r => ({ label: r.label, value: r.value }))

function resetForm() {
    form.nombre = ''
    form.correo = ''
    form.telefono = ''
    form.rol = ROL_EMPLEADO
    form.contrasena = ''
    form.confirmarContrasena = ''
    errorForm.value = ''
    idUsuarioEditar.value = null
}

function abrirFormNuevo() {
    resetForm()
    mostrarForm.value = true
}

function abrirFormEditar(u: Usuario) {
    resetForm()
    idUsuarioEditar.value = u.id_usuario
    form.nombre = u.nombre_completo
    form.correo = u.correo
    form.telefono = u.telefono || ''
    form.rol = u.rol
    mostrarForm.value = true
}

function cerrarForm() {
    mostrarForm.value = false
    resetForm()
}

async function guardarUsuario() {
    errorForm.value = ''

    // validaciones rápidas en el navegador (el servidor vuelve a validar todo)
    if (!editando.value && !form.contrasena) {
        errorForm.value = 'La contraseña es obligatoria para un usuario nuevo.'
        return
    }
    if (form.contrasena !== form.confirmarContrasena) {
        errorForm.value = 'Las contraseñas no coinciden.'
        return
    }

    guardando.value = true
    const body = {
        nombre: form.nombre,
        correo: form.correo,
        telefono: form.telefono,
        rol: form.rol,
        contrasena: form.contrasena,
    }

    try {
        if (editando.value) {
            await $fetch(`/api/usuarios/${idUsuarioEditar.value}`, { method: 'PUT', body })
        } else {
            await $fetch('/api/usuarios', { method: 'POST', body })
        }

        toast.add({
            duration: 2500,
            icon: 'i-lucide-check-circle',
            title: editando.value ? 'Usuario actualizado' : 'Usuario creado',
            description: form.nombre,
        })

        // si me edité a mí mismo, recargo la sesión para ver el nombre nuevo en el menú
        if (editando.value && idUsuarioEditar.value === user.value?.id_usuario) {
            await useUserSession().fetch()
        }

        cerrarForm()
        await refresh()
    } catch (err) {
        errorForm.value = getApiErrorMessage(err, 'Ocurrió un error al guardar el usuario.')
    } finally {
        guardando.value = false
    }
}

/* ---------------- activar / desactivar ---------------- */

const mostrarConfirmEstado = ref(false)
const usuarioCambiarEstado = ref<Usuario | null>(null)
const cambiandoEstado = ref(false)

function confirmarCambioEstado(u: Usuario) {
    usuarioCambiarEstado.value = u
    mostrarConfirmEstado.value = true
}

function cerrarConfirmEstado() {
    mostrarConfirmEstado.value = false
    usuarioCambiarEstado.value = null
}

async function cambiarEstado() {
    const u = usuarioCambiarEstado.value
    if (!u) return

    cambiandoEstado.value = true
    try {
        await $fetch(`/api/usuarios/${u.id_usuario}/estado`, {
            method: 'PATCH',
            body: { activo: !u.activo },
        })
        toast.add({
            duration: 2500,
            icon: u.activo ? 'i-lucide-user-x' : 'i-lucide-user-check',
            title: u.activo ? 'Usuario desactivado' : 'Usuario activado',
            description: u.nombre_completo,
        })
        cerrarConfirmEstado()
        await refresh()
    } catch (err) {
        toast.add({
            color: 'error',
            icon: 'i-lucide-alert-circle',
            title: 'No se pudo cambiar el estado',
            description: getApiErrorMessage(err, 'Error desconocido'),
        })
    } finally {
        cambiandoEstado.value = false
    }
}
</script>

<template>
    <div class="p-6">
        <!-- Encabezado -->
        <section class="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
                <h1 class="text-2xl font-bold text-brand-green">Gestión de Usuarios</h1>
                <p class="text-sm text-brand-muted">
                    {{ totalActivos }} usuarios activos · {{ totalAdmins }} administradores
                </p>
            </div>

            <UButton icon="i-lucide-user-plus" variant="outline" color="neutral" @click="abrirFormNuevo">
                Agregar Usuario
            </UButton>
        </section>

        <!-- Buscador y filtro -->
        <div class="mb-6 flex flex-col sm:flex-row gap-3">
            <UInput v-model="textoBuscador" icon="i-lucide-search" placeholder="Buscar por nombre o correo"
                class="w-full max-w-xl" />
            <USelect v-model="filtroEstado" :items="opcionesFiltroEstado" class="w-full sm:w-44" />
        </div>

        <div v-if="error" class="bg-brand-red/10 border border-brand-red text-brand-red p-4 rounded-lg mb-6 text-sm">
            Error al cargar los usuarios: {{ error.statusMessage || error.message }}
        </div>

        <!-- Tabla -->
        <div class="rounded-xl border border-brand-border bg-white overflow-hidden">
            <UTable :data="usuariosFiltrados" :columns="columnas" :loading="pending"
                empty="No se encontraron usuarios.">

                <template #nombre_completo-cell="{ row }">
                    <div class="flex items-center gap-3">
                        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            :class="row.original.activo ? 'bg-brand-green' : 'bg-gray-300'">
                            {{ row.original.nombre_completo.charAt(0).toUpperCase() }}
                        </div>
                        <div>
                            <p class="font-semibold text-brand-text">{{ row.original.nombre_completo }}</p>
                            <p v-if="esUsuarioConectado(row.original)" class="text-xs text-brand-muted">(tú)</p>
                        </div>
                    </div>
                </template>

                <template #telefono-cell="{ row }">
                    <span :class="row.original.telefono ? '' : 'text-brand-muted italic'">
                        {{ row.original.telefono || 'Sin teléfono' }}
                    </span>
                </template>

                <template #rol-cell="{ row }">
                    <UBadge :color="buscarOpcion(ROLES, row.original.rol).color" variant="subtle">
                        {{ buscarOpcion(ROLES, row.original.rol).label }}
                    </UBadge>
                </template>

                <template #activo-cell="{ row }">
                    <UBadge :color="row.original.activo ? 'success' : 'neutral'" variant="soft">
                        {{ row.original.activo ? 'Activo' : 'Inactivo' }}
                    </UBadge>
                </template>

                <template #acciones-cell="{ row }">
                    <div class="flex justify-end gap-2">
                        <UButton size="sm" variant="ghost" color="neutral" icon="i-lucide-pencil"
                            @click="abrirFormEditar(row.original)">
                            Editar
                        </UButton>
                        <UButton v-if="!esUsuarioConectado(row.original)" size="sm" variant="ghost"
                            :color="row.original.activo ? 'error' : 'success'"
                            :icon="row.original.activo ? 'i-lucide-user-x' : 'i-lucide-user-check'"
                            @click="confirmarCambioEstado(row.original)">
                            {{ row.original.activo ? 'Desactivar' : 'Activar' }}
                        </UButton>
                    </div>
                </template>
            </UTable>
        </div>
    </div>

    <!-- Modal crear / editar -->
    <BaseFormModal v-model:open="mostrarForm" :title="editando ? 'Editar Usuario' : 'Agregar Usuario'"
        :description="editando ? 'Modifica los datos del usuario. Deja la contraseña en blanco para mantener la actual.' : 'Completa los datos para registrar un nuevo usuario.'">
        <form class="space-y-4" @submit.prevent="guardarUsuario">
            <UFormField label="Nombre completo" name="nombre" required>
                <UInput v-model="form.nombre" placeholder="Ej: María González" class="w-full" />
            </UFormField>

            <UFormField label="Correo electrónico" name="correo" required>
                <UInput v-model="form.correo" type="email" placeholder="correo@agrolimari.cl" class="w-full" />
            </UFormField>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <UFormField label="Teléfono" name="telefono" help="Para recibir alertas">
                    <UInput v-model="form.telefono" placeholder="+56912345678" class="w-full" />
                </UFormField>

                <UFormField label="Rol" name="rol" required>
                    <USelect v-model="form.rol" :items="opcionesRol" class="w-full"
                        :disabled="editando && idUsuarioEditar === user?.id_usuario" />
                </UFormField>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <UFormField :label="editando ? 'Nueva contraseña' : 'Contraseña'" name="contrasena"
                    :required="!editando" help="Mín. 8 caracteres, letras y números">
                    <UInput v-model="form.contrasena" type="password" autocomplete="new-password" class="w-full" />
                </UFormField>

                <UFormField label="Confirmar contraseña" name="confirmarContrasena" :required="!editando">
                    <UInput v-model="form.confirmarContrasena" type="password" autocomplete="new-password"
                        class="w-full" />
                </UFormField>
            </div>

            <UAlert v-if="errorForm" color="error" variant="soft" icon="i-lucide-alert-circle" :title="errorForm" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" variant="ghost" color="neutral" @click="cerrarForm">
                    Cancelar
                </UButton>
                <UButton type="submit" icon="i-lucide-check-circle" :loading="guardando" :ui="formBtnCTOUi">
                    {{ editando ? 'Guardar Cambios' : 'Agregar Usuario' }}
                </UButton>
            </div>
        </form>
    </BaseFormModal>

    <!-- Modal confirmar activar/desactivar -->
    <BaseFormModal v-model:open="mostrarConfirmEstado"
        :title="usuarioCambiarEstado?.activo ? 'Desactivar Usuario' : 'Activar Usuario'"
        :description="usuarioCambiarEstado?.activo
            ? `¿Deseas desactivar a ${usuarioCambiarEstado?.nombre_completo}? No podrá iniciar sesión, pero su historial se mantiene.`
            : `¿Deseas volver a activar a ${usuarioCambiarEstado?.nombre_completo}? Podrá iniciar sesión nuevamente.`">
        <div class="flex justify-end gap-3 pt-2">
            <UButton type="button" variant="ghost" color="neutral" @click="cerrarConfirmEstado">
                Cancelar
            </UButton>
            <UButton type="button" :loading="cambiandoEstado" :ui="usuarioCambiarEstado?.activo ? formBtnError : formBtnCTOUi"
                @click="cambiarEstado">
                {{ usuarioCambiarEstado?.activo ? 'Desactivar' : 'Activar' }}
            </UButton>
        </div>
    </BaseFormModal>
</template>
