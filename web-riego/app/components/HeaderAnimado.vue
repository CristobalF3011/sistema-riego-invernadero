<template>
    <!-- Capa de ola continua en tonos verde oliva y crema -->
    <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden ola-verde-header">
        <div class="absolute inset-0 ola-brillo-verde" />
    </div>
</template>

<style scoped>
.ola-verde-header {
    background: linear-gradient(
        110deg,
        #F6F5EE 0%,
        #C7DCBA 28%,
        #DCE9D3 55%,
        #B5CFA3 80%,
        #F6F5EE 100%
    );
    background-size: 300% 100%;
    animation: mareaVerde 11s ease-in-out infinite;
}

.ola-brillo-verde {
    background: radial-gradient(
        ellipse 50% 140% at 50% 50%,
        rgba(255, 255, 255, 0.4) 0%,
        transparent 70%
    );
    animation: reflejoVerde 8s ease-in-out infinite alternate;
}

@keyframes mareaVerde {
    0% {
        background-position: 100% 50%;
    }
    50% {
        background-position: 0% 50%;
    }
    100% {
        background-position: 100% 50%;
    }
}

@keyframes reflejoVerde {
    0% {
        transform: translateX(35%);
    }
    100% {
        transform: translateX(-35%);
    }
}
</style>
