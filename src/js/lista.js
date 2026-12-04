import "./proteccion.js";
import "./main.js";

import {
  obtenerRecetas,
  obtenerSolicitudes,
  obtenerPreferencias,
  obtenerSolicitudesOrganizacion,
  obtenerEntregas,
  obtenerInventarios,
  obtenerDonaciones,
  obtenerDonacionesRecibidas,
  obtenerDonacionesDisponibles,
  obtenerLotes,
  obtenerBeneficiarios,
  obtenerTodasOrganizaciones,
  obtenerCatalogoAlimentos,
  obtenerCategorias,
  obtenerMisAlergias,
  atenderSiguienteSolicitud,
  ESTADOS_ORGANIZACION,
  ESTADOS_DONACION,
  ESTADOS_RECLAMO,
  ESTADOS_INVENTARIO,
  ESTADOS_SOLICITUD,
  ESTADOS_ENTREGA,
  ESTADOS_CATALOGO,
} from "./datos.js";

const modulo = document.body.dataset.modulo;
const lista = document.querySelector("#lista");
const mensajeVacio = document.querySelector("#mensaje-vacio");
const tabla = document.querySelector(".tabla");

// Clase CSS de la fila según el aviso de caducidad
const clasesAviso = {
  Caducado: "tabla__fila--caducado",
  "Caduca pronto": "tabla__fila--urgente",
  "Pasó consumo preferente": "tabla__fila--preferente",
};

// Qué datos y qué columnas usa cada módulo
const modulos = {
  recetas: {
    obtener: obtenerRecetas,
    id: "idReceta",
    detalle: "receta-detalle-cli.html",
    columnas: (receta) => [
      receta.nombreReceta,
      `${receta.tiempoPreparacion ?? "-"} min`,
      receta.porciones ?? "-",
      `$${receta.costoEstimado ?? 0}`,
    ],
  },
  solicitudes: {
    obtener: obtenerSolicitudes,
    id: "idSolicitud",
    detalle: "solicitud-detalle-cli.html",
    columnas: (s) => [
      s.fechaSolicitud,
      s.motivo,
      s.numeroIntegrantes ?? "-",
      s.prioridad ?? "-",
      ESTADOS_SOLICITUD[s.estado] ?? s.estado,
    ],
  },
  preferencias: {
    obtener: obtenerPreferencias,
    id: "idPreferencia",
    detalle: "preferencia-detalle-cli.html",
    columnas: (p) => [p.tipoPreferencia, p.descripcion || "-", p.observaciones || "-"],
  },
  "solicitudes-org": {
    obtener: obtenerSolicitudesOrganizacion,
    id: "idSolicitud",
    detalle: "solicitud-detalle-org.html",
    columnas: (s) => [
      s.fechaSolicitud,
      s.nombreBeneficiario,
      s.numeroIntegrantes ?? "-",
      s.prioridad ?? "-",
      ESTADOS_SOLICITUD[s.estado] ?? s.estado,
    ],
    clase: (s) => (s.estado === "pendiente" ? "tabla__fila--preferente" : undefined),
  },
  entregas: {
    obtener: obtenerEntregas,
    id: "idEntrega",
    detalle: "entrega-detalle-org.html",
    columnas: (e) => [
      e.fechaEntrega ?? "Sin fecha",
      e.nombreBeneficiario,
      e.responsable || "Sin asignar",
      ESTADOS_ENTREGA[e.estado] ?? e.estado,
    ],
  },
  inventarios: {
    obtener: obtenerInventarios,
    id: "idInventario",
    detalle: "inventario-detalle-com.html",
    columnas: (i) => [
      i.nombreAlimento,
      `${i.cantidadDisponible} ${i.abreviatura}`,
      i.totalLotes,
      i.proximaCaducidad ?? "Sin lotes",
      ESTADOS_INVENTARIO[i.estado],
    ],
  },
  donaciones: {
    obtener: obtenerDonaciones,
    id: "idDonacion",
    detalle: "donacion-detalle-com.html",
    columnas: (d) => [
      d.fechaDonacion,
      d.nombreOrganizacion ?? "Sin asignar",
      d.cantidadTotal,
      ESTADOS_DONACION[d.estado],
    ],
  },
  beneficiarios: {
    obtener: obtenerBeneficiarios,
    id: "idBeneficiario",
    detalle: "beneficiario-detalle-org.html",
    columnas: (b) => [
      [b.nombre, b.apellido, b.apellidoMaterno].filter(Boolean).join(" "),
      b.numeroIntegrantes,
      b.telefono || "-",
      b.colonia || "-",
    ],
  },
  lotes: {
    obtener: obtenerLotes,
    id: "idLote",
    detalle: "lote-detalle-com.html",
    columnas: (l) => [
      l.nombreAlimento,
      `${l.cantidadActual} ${l.abreviatura}`,
      l.fechaCaducidad ?? "Sin fecha",
      l.diasTexto,
      l.aviso,
    ],
    clase: (l) => clasesAviso[l.aviso],
  },
  "donaciones-org": {
    obtener: obtenerDonacionesRecibidas,
    id: "idDonacion",
    detalle: "donacion-detalle-org.html",
    columnas: (d) => [
      d.fechaDonacion,
      d.nombreComercial,
      d.cantidadTotal,
      ESTADOS_DONACION[d.estado],
    ],
  },
  "donaciones-disponibles": {
    obtener: obtenerDonacionesDisponibles,
    id: "idDonacion",
    detalle: "donacion-detalle-org.html",
    columnas: (d) => [
      d.fechaDonacion,
      d.nombreComercial,
      d.cantidadTotal,
      d.miReclamo ? ESTADOS_RECLAMO[d.miReclamo] : "Sin reclamar",
    ],
  },
  "organizaciones-admin": {
    obtener: obtenerTodasOrganizaciones,
    id: "idOrganizacion",
    detalle: "organizacion-detalle-admin.html",
    columnas: (o) => [
      o.nombreOrganizacion,
      o.tipoOrganizacion || "Sin tipo",
      o.responsable || "Sin responsable",
      ESTADOS_ORGANIZACION[o.estado],
    ],
    clase: (o) =>
      o.estado === "pendiente" ? "tabla__fila--preferente" : undefined,
  },
  "alimentos-admin": {
    obtener: obtenerCatalogoAlimentos,
    id: "idAlimento",
    detalle: "alimento-detalle-admin.html",
    columnas: (a) => [
      a.nombreAlimento,
      a.nombreCategoria,
      a.nombreUnidad,
      `${a.caloriasPorcion ?? 0} kcal`,
      ESTADOS_CATALOGO[a.estado],
    ],
  },
  "categorias-admin": {
    obtener: obtenerCategorias,
    id: "idCategoria",
    detalle: "categoria-form-admin.html",
    textoEnlace: "Editar",
    columnas: (c) => [
      c.nombreCategoria,
      c.descripcion || "-",
      c.totalAlimentos,
      ESTADOS_CATALOGO[c.estado],
    ],
  },
  "recetas-admin": {
    obtener: obtenerRecetas,
    id: "idReceta",
    detalle: "receta-detalle-admin.html",
    columnas: (r) => [
      r.nombreReceta,
      `${r.tiempoPreparacion ?? "-"} min`,
      r.porciones ?? "-",
      `$${r.costoEstimado ?? 0}`,
    ],
  },
  alergias: {
    obtener: obtenerMisAlergias,
    id: "idAlergia",
    detalle: "alergia-form-cli.html",
    textoEnlace: "Editar",
    columnas: (a) => [a.nombreAlergia],
  },
};

async function mostrarLista() {
  const config = modulos[modulo];
  const registros = await config.obtener();

  if (registros.length === 0) {
    tabla.hidden = true;
    mensajeVacio.hidden = false;
    return;
  }

  registros.forEach((registro) => {
    const fila = document.createElement("tr");

    const clase = config.clase?.(registro);
    if (clase) {
      fila.classList.add(clase);
    }

    config.columnas(registro).forEach((valor) => {
      const celda = document.createElement("td");
      celda.textContent = valor;
      fila.appendChild(celda);
    });

    const celdaDetalle = document.createElement("td");
    const enlace = document.createElement("a");
    enlace.className = "tabla__enlace";
    enlace.href = `${config.detalle}?id=${registro[config.id]}`;
    enlace.textContent = config.textoEnlace ?? "Ver";
    celdaDetalle.appendChild(enlace);
    fila.appendChild(celdaDetalle);

    lista.appendChild(fila);
  });
}

// Organización: "Atender la siguiente" toma la solicitud pendiente más antigua (FIFO)
function prepararAtenderSiguiente() {
  const boton = document.querySelector("#boton-atender");
  if (!boton) {
    return;
  }
  const mensaje = document.querySelector("#mensaje-accion");
  boton.addEventListener("click", async () => {
    boton.disabled = true;
    try {
      const solicitud = await atenderSiguienteSolicitud();
      window.location.href = `solicitud-detalle-org.html?id=${solicitud.idSolicitud}`;
    } catch (error) {
      mensaje.textContent = error.message;
      mensaje.hidden = false;
      boton.disabled = false;
    }
  });
}

prepararAtenderSiguiente();

// Si la API falla, se muestra su mensaje en lugar de la tabla
try {
  await mostrarLista();
} catch (error) {
  tabla.hidden = true;
  mensajeVacio.textContent = error.message;
  mensajeVacio.hidden = false;
}
