import './proteccion.js'
import './main.js'
import { api } from './api.js'

const mensaje = document.querySelector('#mensaje-home')

async function mostrarSaludo() {
    try {
        const yo = await api.get('/api/auth/yo')
        document.querySelector('#saludo-nombre').textContent = yo.name.split(' ')[0]
    } catch (error) {
        mensaje.textContent = error.message
        mensaje.hidden = false
    }
}

await mostrarSaludo()