// Simulador de sensores de humedad para probar la pantalla de Monitoreo.
// Envía una lectura por sensor cada cierto tiempo al endpoint /api/lecturas.
//
// Uso (con `npm run dev` corriendo en otra terminal):
//   node scripts/simular-sensores.mjs 1 2 3          -> simula los sensores 1, 2 y 3
//
// Variables opcionales:
//   URL_API=http://localhost:3000   INTERVALO_MS=5000   NUXT_DEVICE_API_KEY=...

const URL_API = process.env.URL_API || 'http://localhost:3000'
const INTERVALO_MS = Number(process.env.INTERVALO_MS || 5000)
const CLAVE = process.env.NUXT_DEVICE_API_KEY || ''

const ids = process.argv.slice(2).map(Number).filter(n => Number.isInteger(n) && n > 0)
if (ids.length === 0) {
    console.log('Indica los ID de los sensores a simular. Ej: node scripts/simular-sensores.mjs 1 2 3')
    process.exit(1)
}

// Cada sensor parte con una humedad al azar y "camina" de a poco (el suelo se seca)
const humedades = Object.fromEntries(ids.map(id => [id, 30 + Math.random() * 40]))

async function enviarLectura(id) {
    // el suelo se va secando, y de vez en cuando "llueve/riega" y sube
    let h = humedades[id] - Math.random() * 1.5 + (Math.random() < 0.08 ? 20 : 0)
    h = Math.min(100, Math.max(0, h))
    humedades[id] = h

    try {
        const res = await fetch(`${URL_API}/api/lecturas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(CLAVE ? { 'x-api-key': CLAVE } : {}) },
            body: JSON.stringify({ id_sensor: id, porcentaje_humedad: Number(h.toFixed(2)) }),
        })
        const texto = res.ok ? 'OK' : `Error ${res.status}: ${(await res.json().catch(() => ({}))).statusMessage ?? ''}`
        console.log(`[${new Date().toLocaleTimeString()}] Sensor ${id} -> ${h.toFixed(1)}%  ${texto}`)
    } catch (err) {
        console.log(`[${new Date().toLocaleTimeString()}] Sensor ${id} -> no se pudo conectar (${err.message})`)
    }
}

console.log(`Simulando sensores ${ids.join(', ')} cada ${INTERVALO_MS / 1000}s contra ${URL_API}  (Ctrl+C para detener)`)
const tick = () => Promise.all(ids.map(enviarLectura))
tick()
setInterval(tick, INTERVALO_MS)
