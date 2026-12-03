import { cargarPartials } from './partials.js'

// Inserta header y footer, y revisa sesión y rol
const permitido = cargarPartials()

// Sin sesión o sin permiso: se detiene aquí y no corre nada más
if (!permitido) {
    throw new Error('Sin sesión o sin permiso para esta página')
}