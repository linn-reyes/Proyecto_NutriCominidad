import './proteccion.js';
import './main.js';

import { obtenerRecomendaciones } from './datos.js';

const contenedor = document.querySelector('#lista');
const mensajeVacio = document.querySelector('#mensaje-vacio');

function crearTexto(texto) {
  const parrafo = document.createElement('p');
  parrafo.className = 'tarjeta__texto';
  parrafo.textContent = texto;
  return parrafo;
}

// Una tarjeta por receta, con lo que cuesta para el tamaño de la familia
function crearTarjeta(receta) {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'tarjeta';

  const titulo = document.createElement('h3');
  titulo.className = 'tarjeta__titulo';
  titulo.textContent = receta.nombreReceta;

  const rinde = receta.alcanzaParaMiFamilia
    ? `Rinde ${receta.porciones} porciones: alcanza para tu familia.`
    : `Rinde ${receta.porciones} porciones: para tu familia hay que preparar más.`;

  const enlace = document.createElement('a');
  enlace.className = 'tarjeta__enlace';
  enlace.href = `receta-detalle-cli.html?id=${receta.idReceta}`;
  enlace.textContent = 'Ver receta';

  tarjeta.append(
    titulo,
    crearTexto(`Costo para tu familia: $${receta.costoParaMiFamilia} ($${receta.costoPorPorcion} por porción)`),
    crearTexto(rinde),
    crearTexto(`Ingredientes: ${receta.ingredientes ?? 'Sin ingredientes registrados'}`),
    enlace,
  );
  return tarjeta;
}

async function mostrarRecomendaciones() {
  try {
    const recomendaciones = await obtenerRecomendaciones();
    if (recomendaciones.length === 0) {
      mensajeVacio.hidden = false;
      return;
    }
    recomendaciones.forEach((receta) => contenedor.appendChild(crearTarjeta(receta)));
  } catch (error) {
    // Por ejemplo, si la cuenta todavía no registra a su familia en Mi perfil
    mensajeVacio.textContent = error.message;
    mensajeVacio.hidden = false;
  }
}

await mostrarRecomendaciones();
