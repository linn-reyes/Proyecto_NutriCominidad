import './proteccion.js';
import './main.js';

import {
  obtenerReceta,
  obtenerSolicitud,
  obtenerPreferencia,
  obtenerIngredientes,
  obtenerAlergias,
  obtenerSolicitudOrganizacion,
  obtenerEntrega,
  obtenerInventario,
  obtenerDonacion,
  obtenerDonacionRecibida,
  obtenerDetallesDonacion,
  confirmarRecepcion,
  obtenerBeneficiario,
  obtenerLote,
  obtenerOrganizacionAdmin,
  cambiarEstatusOrganizacion,
  obtenerAlimento,
  ESTADOS_CATALOGO,
  obtenerPerfil, 
  ESTADOS_ORGANIZACION,
  ROLES_TEXTO
} from "./datos.js";


const modulo = document.body.dataset.modulo;
const id = new URLSearchParams(window.location.search).get("id");

// Mi perfil: los datos del perfil de cada rol, con los nombres de la API
function camposDelPerfil({ cuenta, perfil }) {
  if (cuenta.role === "admin") {
    return [];
  }
  if (!perfil) {
    return [["Perfil", "Todavía no registras tu perfil. Usa «Editar mi perfil» para completarlo."]];
  }

  const valor = (dato) => dato || "Sin registrar";

  if (cuenta.role === "comercio") {
    return [
      ["Comercio", perfil.nombreComercial],
      ["Tipo de comercio", valor(perfil.tipoComercio)],
      ["Razón social", valor(perfil.razonSocial)],
      ["Dirección", valor(perfil.direccion)],
      ["Colonia", valor(perfil.colonia)],
    ];
  }
  if (cuenta.role === "organizacion") {
    return [
      ["Organización", perfil.nombreOrganizacion],
      ["Estado", ESTADOS_ORGANIZACION[perfil.estado]],
      ["Tipo de organización", valor(perfil.tipoOrganizacion)],
      ["Responsable", valor(perfil.responsable)],
      ["Dirección", valor(perfil.direccion)],
    ];
  }
  return [
    ["Integrantes de la familia", perfil.numeroIntegrantes],
    ["Colonia", valor(perfil.colonia)],
    ["Calle", valor(perfil.calle)],
    ["Número", valor(perfil.numero)],
  ];
}

// Qué dato se consulta y qué campos se muestran en cada módulo
const modulos = {
  recetas: {
    obtener: obtenerReceta,
    titulo: (receta) => receta.Nombre_Receta,
    campos: (receta) => [
      ["Descripción", receta.Descripcion],
      ["Tiempo de preparación", `${receta.Tiempo_Preparacion} minutos`],
      ["Porciones", receta.Porciones],
      ["Costo estimado", `$${receta.Costo}`],
    ],
  },
  solicitudes: {
    obtener: obtenerSolicitud,
    titulo: (solicitud) => `Solicitud del ${solicitud.Fecha_Solicitud}`,
    campos: (solicitud) => [
      ["Organización", solicitud.Nombre_Org],
      ["Motivo", solicitud.Motivo],
      ["Integrantes", solicitud.Integrantes],
      ["Prioridad", solicitud.Prioridad],
      ["Estado", solicitud.Estado],
    ],
  },
  preferencias: {
    obtener: obtenerPreferencia,
    titulo: (preferencia) => `Preferencia: ${preferencia.Tipo}`,
    campos: (preferencia) => [
      ["Tipo", preferencia.Tipo],
      ["Descripción", preferencia.Descripcion],
      ["Observaciones", preferencia.Observaciones || "Sin observaciones"],
    ],
  },
  "solicitudes-org": {
    obtener: obtenerSolicitudOrganizacion,
    titulo: (s) => `Solicitud de ${s.Familia}`,
    campos: (s) => [
      ["Fecha", s.Fecha_Solicitud],
      ["Motivo", s.Motivo],
      ["Integrantes", s.Integrantes],
      ["Prioridad", s.Prioridad],
      ["Estado", s.Estado],
    ],
  },
  entregas: {
    obtener: obtenerEntrega,
    titulo: (e) => `Entrega del ${e.Fecha_Entrega}`,
    campos: (e) => [
      ["Solicitud", `#${e.ID_Solicitud}`],
      ["Responsable", e.Responsable],
      ["Estado", e.Estado],
      ["Observaciones", e.Observaciones || "Sin observaciones"],
    ],
  },
  inventarios: {
    obtener: obtenerInventario,
    titulo: (i) => i.Nombre_Alimento,
    campos: (i) => [
      ["Cantidad disponible", `${i.Cantidad} ${i.Unidad_Medida}`],
      ["Estado", i.Estado],
      ["Última actualización", i.Fecha_Actualizacion],
    ],
  },
  donaciones: {
    obtener: obtenerDonacion,
    titulo: (d) => `Donación del ${d.Fecha_Donacion}`,
    campos: (d) => [
      ["Organización", d.Nombre_Org],
      ["Cantidad total", d.Cantidad],
      ["Estado", d.Estado],
      ["Observaciones", d.Observaciones || "Sin observaciones"],
    ],
  },
  beneficiarios: {
    obtener: obtenerBeneficiario,
    titulo: (b) => `${b.Nombre_Beneficiario} ${b.Apaterno} ${b.Amaterno}`,
    campos: (b) => [
      ["Teléfono", b.Telefono_Beneficiario],
      ["Correo", b.Correo_Beneficiario || "Sin correo"],
      ["Integrantes de la familia", b.Integrantes],
      ["Dirección", `${b.Calle} ${b.Numero}`],
      ["Colonia", b.Nombre_Colonia],
    ],
  },
  lotes: {
    obtener: obtenerLote,
    titulo: (l) => `Lote de ${l.Nombre_Alimento}`,
    campos: (l) => [
      ["Aviso", l.Aviso],
      ["Tiempo", l.Dias_Texto],
      ["Stock", `${l.Stock} de ${l.Cantidad_Inicial} ${l.Unidad_Medida}`],
      ["Fecha de recepción", l.Fecha_Recepcion],
      ["Consumo preferente", l.Fecha_Preferente],
      ["Caducidad", l.Fecha_Caducidad],
    ],
  },
  "donaciones-org": {
    obtener: obtenerDonacionRecibida,
    titulo: (d) => `Donación de ${d.Nombre_Comercio}`,
    campos: (d) => [
      ["Fecha", d.Fecha_Donacion],
      ["Comercio", d.Nombre_Comercio],
      ["Cantidad total", d.Cantidad],
      ["Estado", d.Estado],
      ["Observaciones", d.Observaciones || "Sin observaciones"],
    ],
  },
  "organizaciones-admin": {
    obtener: obtenerOrganizacionAdmin,
    titulo: (o) => o.nombreOrganizacion,
    campos: (o) => [
      ["Estado", ESTADOS_ORGANIZACION[o.estado]],
      ["Tipo", o.tipoOrganizacion || "Sin tipo"],
      ["Responsable", o.responsable || "Sin responsable"],
      ["Dirección", o.direccion || "Sin dirección"],
      ["Cuenta que la registró", `Usuario #${o.idUsuario}`],
    ],
  },
        "alimentos-admin": {
    obtener: obtenerAlimento,
    titulo: (a) => a.nombreAlimento,
    campos: (a) => [
      ["Categoría", a.nombreCategoria],
      ["Descripción", a.descripcion || "Sin descripción"],
      ["Unidad de medida", `${a.nombreUnidad} (${a.abreviatura})`],
      ["Calorías", `${a.caloriasPorcion ?? 0} kcal`],
      ["Proteínas", `${a.proteinas ?? 0} g`],
      ["Carbohidratos", `${a.carbohidratos ?? 0} g`],
      ["Grasas", `${a.grasas ?? 0} g`],
      ["Estado", ESTADOS_CATALOGO[a.estado] ?? a.estado],
    ],
  },

    perfil: {
    obtener: obtenerPerfil,
    titulo: (p) => p.cuenta.name,
    campos: (p) => [
      ["Tipo de cuenta", ROLES_TEXTO[p.cuenta.role]],
      ["Correo", p.cuenta.email],
      ...camposDelPerfil(p),
    ],
  },
};

function crearCelda(texto) {
  const celda = document.createElement("td");
  celda.textContent = texto;
  return celda;
}

async function mostrarIngredientes() {
  const ingredientes = await obtenerIngredientes(id);

  if (ingredientes.length === 0) {
    document.querySelector("#seccion-ingredientes .tabla").hidden = true;
    document.querySelector("#mensaje-sin-ingredientes").hidden = false;
    return;
  }

  const cuerpo = document.querySelector("#ingredientes");
  ingredientes.forEach((ingrediente) => {
    const fila = document.createElement("tr");
    fila.append(
      crearCelda(ingrediente.Nombre_Alimento),
      crearCelda(ingrediente.Cantidad),
      crearCelda(ingrediente.Unidad_Medida),
    );
    cuerpo.appendChild(fila);
  });
}

async function mostrarAlergias(idUsuario) {
  const alergias = await obtenerAlergias(idUsuario);

  if (alergias.length === 0) {
    document.querySelector("#mensaje-sin-alergias").hidden = false;
    return;
  }

  const lista = document.querySelector("#alergias");
  alergias.forEach((alergia) => {
    const item = document.createElement("li");
    item.textContent = alergia.Nombre_Alergia;
    lista.appendChild(item);
  });
}

function pintarDatos(config, registro) {
  const datos = document.querySelector("#datos");
  datos.replaceChildren();
  config.campos(registro).forEach(([etiqueta, valor]) => {
    const dt = document.createElement("dt");
    dt.textContent = etiqueta;
    const dd = document.createElement("dd");
    dd.textContent = valor;
    datos.append(dt, dd);
  });
}

async function mostrarAlimentosDonados() {
  const alimentos = await obtenerDetallesDonacion(id);

  if (alimentos.length === 0) {
    document.querySelector("#seccion-alimentos .tabla").hidden = true;
    document.querySelector("#mensaje-sin-alimentos").hidden = false;
    return;
  }

  const cuerpo = document.querySelector("#alimentos-donados");
  alimentos.forEach((alimento) => {
    const fila = document.createElement("tr");
    fila.append(
      crearCelda(alimento.Nombre_Alimento),
      crearCelda(alimento.Cantidad),
      crearCelda(alimento.Unidad_Medida),
    );
    cuerpo.appendChild(fila);
  });
}

function prepararConfirmacion(config, registro) {
  if (registro.Estado !== "Pendiente") {
    return; // si ya se entregó, el botón se queda oculto
  }

  const boton = document.querySelector("#boton-confirmar");
  boton.hidden = false;

  boton.addEventListener("click", async () => {
    const actualizada = await confirmarRecepcion(id);
    pintarDatos(config, actualizada);
    boton.hidden = true;
    document.querySelector("#mensaje-confirmado").hidden = false;
  });
}

function prepararValidacion(config, registro) {
  if (registro.estado !== "pendiente") {
    return; // ya se validó: los botones se quedan ocultos
  }

  const botonAprobar = document.querySelector("#boton-aprobar");
  const botonRechazar = document.querySelector("#boton-rechazar");
  const mensaje = document.querySelector("#mensaje-validacion");

  async function validar(estado) {
    // Mientras la API responde, no se puede volver a picar
    botonAprobar.disabled = true;
    botonRechazar.disabled = true;

    try {
      const actualizada = await cambiarEstatusOrganizacion(id, estado);
      pintarDatos(config, actualizada);
      botonAprobar.hidden = true;
      botonRechazar.hidden = true;
      mensaje.textContent =
        estado === "activo"
          ? "Organización aprobada. Ya puede reclamar donaciones."
          : "Organización rechazada.";
    } catch (error) {
      mensaje.textContent = error.message; // el mensaje que regresa la API
      botonAprobar.disabled = false;
      botonRechazar.disabled = false;
    }
    mensaje.hidden = false;
  }

  botonAprobar.hidden = false;
  botonRechazar.hidden = false;
  botonAprobar.addEventListener("click", () => validar("activo"));
  botonRechazar.addEventListener("click", () => validar("rechazado"));
}

async function mostrarDetalle() {
  const config = modulos[modulo];
  const registro = await config.obtener(id);

  if (!registro) {
    document.querySelector("#mensaje-no-existe").hidden = false;
    document.querySelectorAll(".detalle").forEach((seccion) => {
      seccion.hidden = true;
    });
    return;
  }

  document.querySelector("#titulo").textContent = config.titulo(registro);
  pintarDatos(config, registro);

  // El botón Editar lleva el mismo id al formulario
  const botonEditar = document.querySelector("#boton-editar");
  if (botonEditar) {
    botonEditar.href = `${botonEditar.getAttribute("href")}?id=${id}`;
  }

  if (modulo === "recetas") {
    await mostrarIngredientes();
  }
  if (modulo === "preferencias") {
    await mostrarAlergias(registro.ID_Usuario);
  }
  if (modulo === "donaciones-org") {
    await mostrarAlimentosDonados();
    prepararConfirmacion(config, registro);
  }

  // "Donar este lote" lleva el lote al formulario de donación
  const botonDonar = document.querySelector("#boton-donar");
  if (botonDonar) {
    if (registro.Aviso === "Caducado") {
      botonDonar.hidden = true; // un lote caducado no se dona
    } else {
      botonDonar.href = `${botonDonar.getAttribute("href")}?lote=${id}`;
    }
  }

  if (modulo === "organizaciones-admin") {
    prepararValidacion(config, registro);
  }

  // La cuenta de administrador no tiene un perfil de rol que editar
  if (modulo === "perfil" && registro.cuenta.role === "admin") {
    document.querySelector("#boton-editar-perfil")?.remove();
  }
}

// Si la API falla (por ejemplo, 404 "no existe"), se muestra su mensaje
try {
  await mostrarDetalle();
} catch (error) {
  const aviso = document.querySelector("#mensaje-no-existe");
  aviso.textContent = error.message;
  aviso.hidden = false;
  document.querySelectorAll(".detalle").forEach((seccion) => {
    seccion.hidden = true;
  });
}
