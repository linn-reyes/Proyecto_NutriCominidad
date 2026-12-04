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
  obtenerCategoriasConConteo,
  obtenerMisAlergias,
  ESTADOS_ORGANIZACION,
  ESTADOS_DONACION,
  ESTADOS_RECLAMO,
  ESTADOS_INVENTARIO,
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
    id: "ID_Receta",
    detalle: "receta-detalle-cli.html",
    columnas: (receta) => [
      receta.Nombre_Receta,
      `${receta.Tiempo_Preparacion} min`,
      receta.Porciones,
      `$${receta.Costo}`,
    ],
  },
  solicitudes: {
    obtener: obtenerSolicitudes,
    id: "ID_Solicitud",
    detalle: "solicitud-detalle-cli.html",
    columnas: (solicitud) => [
      solicitud.Fecha_Solicitud,
      solicitud.Motivo,
      solicitud.Integrantes,
      solicitud.Prioridad,
      solicitud.Estado,
    ],
  },
  preferencias: {
    obtener: obtenerPreferencias,
    id: "ID_Preferencia",
    detalle: "preferencia-detalle-cli.html",
    columnas: (preferencia) => [
      preferencia.Tipo,
      preferencia.Descripcion,
      preferencia.Observaciones || "-",
    ],
  },
  "solicitudes-org": {
    obtener: obtenerSolicitudesOrganizacion,
    id: "ID_Solicitud",
    detalle: "solicitud-detalle-org.html",
    columnas: (s) => [
      s.Fecha_Solicitud,
      s.Familia,
      s.Integrantes,
      s.Prioridad,
      s.Estado,
    ],
  },
  entregas: {
    obtener: obtenerEntregas,
    id: "ID_Entrega",
    detalle: "entrega-detalle-org.html",
    columnas: (e) => [e.Fecha_Entrega, e.Responsable, e.Estado],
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
    id: "ID_Beneficiario",
    detalle: "beneficiario-detalle-org.html",
    columnas: (b) => [
      `${b.Nombre_Beneficiario} ${b.Apaterno} ${b.Amaterno}`,
      b.Integrantes,
      b.Telefono_Beneficiario,
      b.Nombre_Colonia,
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
    id: "ID_Alimento",
    detalle: "alimento-detalle-admin.html",
    columnas: (a) => [
      a.Nombre_Alimento,
      a.Nombre_Categoria,
      a.Unidad_Medida,
      `${a.Calorias} kcal`,
      a.Estado,
    ],
  },
  "categorias-admin": {
    obtener: obtenerCategoriasConConteo,
    id: "ID_Categoria",
    detalle: "categoria-form-admin.html",
    textoEnlace: "Editar",
    columnas: (c) => [
      c.Nombre_Categoria,
      c.Descripcion,
      c.Total_Alimentos,
      c.Estado,
    ],
  },
  "recetas-admin": {
    obtener: obtenerRecetas,
    id: "ID_Receta",
    detalle: "receta-detalle-admin.html",
    columnas: (r) => [
      r.Nombre_Receta,
      `${r.Tiempo_Preparacion} min`,
      r.Porciones,
      `$${r.Costo}`,
    ],
  },
  alergias: {
    obtener: obtenerMisAlergias,
    id: "ID_Alergia",
    detalle: "alergia-form-cli.html",
    textoEnlace: "Editar",
    columnas: (a) => [a.Nombre_Alergia],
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

// Si la API falla, se muestra su mensaje en lugar de la tabla
try {
  await mostrarLista();
} catch (error) {
  tabla.hidden = true;
  mensajeVacio.textContent = error.message;
  mensajeVacio.hidden = false;
}
