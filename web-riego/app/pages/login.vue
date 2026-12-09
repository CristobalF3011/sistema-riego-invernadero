<script setup lang="ts">


definePageMeta({
    layout: 'auth' // Corregido a singular
})
const iniciandoSesion = ref(false)
const errorForm = ref('')
const formLogin = reactive({
    correo: '',
    contrasena: ''
})

const { fetch: fetchSession } = useUserSession()

async function login() {
    iniciandoSesion.value = true
    errorForm.value = ''

    try {
        // Ajustado a la ruta de la carpeta usuario
        await $fetch('/api/auth/login', {
            method: 'POST',
            body: {
                correo: formLogin.correo,
                contrasena: formLogin.contrasena
            }
        })
        await fetchSession()
        await navigateTo('/')
    }
    catch (err: any) {
        errorForm.value = getApiErrorMessage(err, 'No se pudo iniciar sesión')
    }
    finally {
        iniciandoSesion.value = false
    }
}
</script>

<template>
    <div class="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <UCard class="w-full max-w-md border border-brand-border bg-white/95 shadow-xl shadow-brand-blue/5">
            <template #header>
                <div class="space-y-3 text-center">
                    <p class="text-sm font-semibold uppercase tracking-[0.24em] text-brand-green">
                        Agrolimari
                    </p>
                    <p class="text-2xl font-bold text-brand-blue">
                        Iniciar sesión
                    </p>
                    <p class="text-sm text-brand-muted">
                        Indique sus credenciales para ingresar al sistema de riego.
                    </p>
                </div>
            </template>

            <div>
                <form class="space-y-5" @submit.prevent="login">
                    <UFormField label="Correo electrónico" name="email">
                        <UInput v-model="formLogin.correo" placeholder="correo@agrolimari.cl" size="xl" class="w-full" />
                    </UFormField>

                    <UFormField label="Contraseña" name="password">
                        <UInput v-model="formLogin.contrasena" placeholder="Ingresa tu contraseña" type="password" size="xl" class="w-full" />
                    </UFormField>

                    <!-- Alerta de error activada -->
                    <UAlert v-if="errorForm" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                        :title="errorForm" />

                    <UButton type="submit" :loading="iniciandoSesion" block size="xl" class="bg-brand-blue text-white hover:bg-brand-blue/90">
                        Ingresar al Sistema
                    </UButton>
                </form>
            </div>
        </UCard>
    </div>
</template>