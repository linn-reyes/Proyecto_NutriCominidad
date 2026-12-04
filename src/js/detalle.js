import './proteccion.js';
import './main.js';

import {
  obtenerReceta,
  obtenerSolicitud,
  obtenerPreferencia,
  obtenerIngredientes,
  obtenerMisAlergias,
  completarEntrega,
  obtenerSolicitudOrganizacion,
  obtenerEntrega,
  obtenerInventario,
  obtenerDonacion,
  obtenerDonacionRecibida,
  obtenerDetallesDonacion,
  confirmarRecepcion,
  obtenerReclamosDonacion,
  aceptarSiguienteReclamo,
  eliminarDonacion,
  reclamarDonacion,
  obtenerBeneficiario,
  obtenerLote,
  obtenerOrganizacionAdmin,
  cambiarEstatusOrganizacion,
  obtenerAlimento,
  obtenerPerfil, 
  ESTADOS_ORGANIZACION,
  ROLES_TEXTO,
  ESTADOS_DONACION,
  ESTADOS_RECLAMO,
  ESTADOS_INVENTARIO,
  ESTADOS_SOLICITUD,
  ESTADOS_ENTREGA,
  ESTADOS_CATALOGO,
} from "./datos.js";


const modulo = document.body.dataset.modulo;

// El id viene de la URL: solo se acepta un número entero positivo (evita peticiones falsificadas)
function leerId() {
  const valor = Number.parseInt(new URLSearchParams(window.location.search).get("id") ?? "", 10);
  return Number.isInteger(valor) && valor > 0 ? valor : null;
}

const id = leerId();

// Solicitudes: "Frijol negro 2 kg, Arroz 1 kg"
function textoAlimentos(alimentos) {
  if (!alimentos || alimentos.length === 0) {
    return "Sin alimentos";
  }
  return alimentos.map((a) => `${a.nombreAlimento} ${a.cantidad} ${a.unidad}`).join(", ");
}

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
    titulo: (receta) => receta.nombreReceta,
    campos: (receta) => [
      ["Descripción", receta.descripcion || "Sin descripción"],
      ["Tiempo de preparación", `${receta.tiempoPreparacion ?? "-"} minutos`],
      ["Porciones", receta.porciones ?? "-"],
      ["Costo estimado", `$${receta.costoEstimado ?? 0}`],
      ["Costo por porción", `$${receta.costoPorPorcion ?? 0}`],
      ["Cómo servirla", receta.propuesta || "Sin propuesta"],
    ],
  },
  solicitudes: {
    obtener: obtenerSolicitud,
    titulo: (s) => `Solicitud del ${s.fechaSolicitud}`,
    campos: (s) => [
      ["Estado", ESTADOS_SOLICITUD[s.estado] ?? s.estado],
      ["Motivo", s.motivo],
      ["Alimentos", textoAlimentos(s.alimentos)],
      ["Integrantes", s.numeroIntegrantes ?? "-"],
      ["Prioridad", s.prioridad ?? "-"],
    ],
  },
  preferencias: {
    obtener: obtenerPreferencia,
    titulo: (p) => `Preferencia: ${p.tipoPreferencia}`,
    campos: (p) => [
      ["Tipo", p.tipoPreferencia],
      ["Descripción", p.descripcion || "Sin descripción"],
      ["Observaciones", p.observaciones || "Sin observaciones"],
    ],
  },
  "solicitudes-org": {
    obtener: obtenerSolicitudOrganizacion,
    titulo: (s) => `Solicitud de ${s.nombreBeneficiario}`,
    campos: (s) => [
      ["Fecha", s.fechaSolicitud],
      ["Estado", ESTADOS_SOLICITUD[s.estado] ?? s.estado],
      ["Motivo", s.motivo],
      ["Alimentos", textoAlimentos(s.alimentos)],
      ["Integrantes", s.numeroIntegrantes ?? "-"],
      ["Prioridad", s.prioridad ?? "-"],
    ],
  },
  entregas: {
    obtener: obtenerEntrega,
    titulo: (e) => `Entrega para ${e.nombreBeneficiario}`,
    campos: (e) => [
      ["Solicitud", `#${e.idSolicitud}`],
      ["Fecha de entrega", e.fechaEntrega ?? "Sin fecha"],
      ["Responsable", e.responsable || "Sin asignar"],
      ["Estado", ESTADOS_ENTREGA[e.estado] ?? e.estado],
      ["Observaciones", e.observaciones || "Sin observaciones"],
    ],
  },
  inventarios: {
    obtener: obtenerInventario,
    titulo: (i) => i.nombreAlimento,
    campos: (i) => [
      ["Cantidad disponible", `${i.cantidadDisponible} ${i.abreviatura} (suma de sus lotes)`],
      ["Lotes", i.totalLotes],
      ["Próxima caducidad", i.proximaCaducidad ?? "Sin lotes con fecha"],
      ["Estado", ESTADOS_INVENTARIO[i.estado]],
      ["Última actualización", i.fechaActualizacion.replace("T", " ").slice(0, 16)],
    ],
  },
  donaciones: {
    obtener: obtenerDonacion,
    titulo: (d) => `Donación del ${d.fechaDonacion}`,
    campos: (d) => [
      ["Estado", ESTADOS_DONACION[d.estado]],
      ["Asignada a", d.nombreOrganizacion ?? "Todavía sin asignar"],
      ["Cantidad total", d.cantidadTotal],
      ["Observaciones", d.observaciones || "Sin observaciones"],
    ],
  },
  beneficiarios: {
    obtener: obtenerBeneficiario,
    titulo: (b) => [b.nombre, b.apellido, b.apellidoMaterno].filter(Boolean).join(" "),
    campos: (b) => [
      ["Teléfono", b.telefono || "Sin teléfono"],
      ["Correo", b.correo || "Sin correo"],
      ["Integrantes de la familia", b.numeroIntegrantes],
      ["Dirección", [b.calle, b.numero].filter(Boolean).join(" ") || "Sin dirección"],
      ["Colonia", b.colonia || "Sin colonia"],
    ],
  },
  lotes: {
    obtener: obtenerLote,
    titulo: (l) => `Lote ${l.numeroLote} de ${l.nombreAlimento}`,
    campos: (l) => [
      ["Aviso", l.aviso],
      ["Tiempo", l.diasTexto],
      ["Cantidad", `Quedan ${l.cantidadActual} de ${l.cantidadInicial} ${l.abreviatura}`],
      ["Fecha de recepción", l.fechaRecepcion ?? "Sin registrar"],
      ["Consumo preferente", l.fechaConsumoPref ?? "Sin registrar"],
      ["Caducidad", l.fechaCaducidad ?? "Sin registrar"],
    ],
  },
  "donaciones-org": {
    obtener: obtenerDonacionRecibida,
    titulo: (d) => `Donación de ${d.nombreComercial}`,
    campos: (d) => [
      ["Fecha", d.fechaDonacion],
      ["Estado", ESTADOS_DONACION[d.estado]],
      ["Mi reclamo", d.miReclamo ? ESTADOS_RECLAMO[d.miReclamo] : "Sin reclamar"],
      ["Cantidad total", d.cantidadTotal],
      ["Observaciones", d.observaciones || "Sin observaciones"],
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
      ["Calorías por porción", `${a.caloriasPorcion ?? 0} kcal`],
      ["Proteínas", `${a.proteinas ?? 0} g`],
      ["Carbohidratos", `${a.carbohidratos ?? 0} g`],
      ["Grasas", `${a.grasas ?? 0} g`],
      ["Estado", ESTADOS_CATALOGO[a.estado]],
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
      crearCelda(ingrediente.nombreAlimento),
      // Lleva una cantidad con unidad, o un texto como "al gusto"
      crearCelda(ingrediente.cantidad ?? ingrediente.cantidadTexto),
      crearCelda(ingrediente.cantidad === null ? "" : ingrediente.unidad),
    );
    cuerpo.appendChild(fila);
  });
}

async function mostrarAlergias() {
  const alergias = await obtenerMisAlergias();

  if (alergias.length === 0) {
    document.querySelector("#mensaje-sin-alergias").hidden = false;
    return;
  }

  const lista = document.querySelector("#alergias");
  alergias.forEach((alergia) => {
    const item = document.createElement("li");
    item.textContent = alergia.nombreAlergia;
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
      crearCelda(alimento.nombreAlimento),
      crearCelda(alimento.cantidad),
      crearCelda(alimento.fechaCaducidad ?? "Sin fecha"),
    );
    cuerpo.appendChild(fila);
  });
}

// Un botón que llama a la API. Si sale bien, se vuelven a pedir los datos
// para que la página muestre el estado nuevo; si falla, se muestra el mensaje de la API
function activarAccion(config, selector, accion, textoExito, despues) {
  const boton = document.querySelector(selector);
  const mensaje = document.querySelector("#mensaje-accion");
  boton.hidden = false;

  boton.addEventListener("click", async () => {
    boton.disabled = true; // mientras la API responde, no se puede volver a picar
    try {
      await accion(id);
      pintarDatos(config, await config.obtener(id));
      await despues?.();
      boton.hidden = true;
      mensaje.textContent = textoExito;
    } catch (error) {
      mensaje.textContent = error.message;
      boton.disabled = false;
    }
    mensaje.hidden = false;
  });
}

// ---- Comercio: quién reclamó la donación, en orden de llegada ----
async function mostrarReclamos() {
  const reclamos = await obtenerReclamosDonacion(id);
  const cuerpo = document.querySelector("#reclamos");
  cuerpo.replaceChildren();

  const hayReclamos = reclamos.length > 0;
  document.querySelector("#seccion-reclamos .tabla").hidden = !hayReclamos;
  document.querySelector("#mensaje-sin-reclamos").hidden = hayReclamos;

  reclamos.forEach((reclamo, posicion) => {
    const fila = document.createElement("tr");
    fila.append(
      crearCelda(posicion + 1),
      crearCelda(reclamo.nombreOrganizacion),
      crearCelda(reclamo.fechaReclamo.replace("T", " ").slice(0, 16)),
      crearCelda(ESTADOS_RECLAMO[reclamo.estado]),
    );
    cuerpo.appendChild(fila);
  });
  return reclamos;
}

async function prepararDonacionComercio(config, registro) {
  await mostrarAlimentosDonados();
  const reclamos = await mostrarReclamos();

  // Solo una donación disponible se edita, se elimina o se asigna
  if (registro.estado !== "disponible") {
    return;
  }

  document.querySelector("#boton-editar").hidden = false;

  const botonEliminar = document.querySelector("#boton-eliminar");
  botonEliminar.hidden = false;
  botonEliminar.addEventListener("click", async () => {
    botonEliminar.disabled = true;
    try {
      await eliminarDonacion(id);
      window.location.href = "donaciones-com.html";
    } catch (error) {
      const mensaje = document.querySelector("#mensaje-accion");
      mensaje.textContent = error.message;
      mensaje.hidden = false;
      botonEliminar.disabled = false;
    }
  });

  if (reclamos.some((reclamo) => reclamo.estado === "solicitado")) {
    activarAccion(
      config,
      "#boton-aceptar",
      aceptarSiguienteReclamo,
      "Donación asignada a la primera organización que la reclamó.",
      async () => {
        await mostrarReclamos();
        // Ya asignada: no se puede editar ni eliminar
        document.querySelector("#boton-editar").hidden = true;
        botonEliminar.hidden = true;
      },
    );
  }
}

// ---- Organización: reclamar una disponible o confirmar una asignada ----
function prepararDonacionOrganizacion(config, registro) {
  if (registro.estado === "disponible" && !registro.miReclamo) {
    activarAccion(
      config,
      "#boton-reclamar",
      reclamarDonacion,
      "Reclamo enviado. El comercio la asigna en orden de llegada.",
    );
  }
  if (registro.estado === "asignada" && registro.miReclamo === "aceptado") {
    activarAccion(
      config,
      "#boton-confirmar",
      confirmarRecepcion,
      "Recepción confirmada.",
    );
  }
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
    await mostrarAlergias();
  }
  // Solicitud: solo una pendiente se puede editar
  if (modulo === "solicitudes" && registro.estado !== "pendiente") {
    document.querySelector("#boton-editar").hidden = true;
  }
  // Entrega: se marca como entregada; ya entregada no se edita
  if (modulo === "entregas") {
    if (registro.estado === "pendiente") {
      activarAccion(config, "#boton-completar", completarEntrega, "Entrega registrada como entregada.", async () => {
        document.querySelector("#boton-editar").hidden = true;
      });
    } else {
      document.querySelector("#boton-editar").hidden = true;
    }
  }
  if (modulo === "donaciones") {
    await prepararDonacionComercio(config, registro);
  }
  if (modulo === "donaciones-org") {
    await mostrarAlimentosDonados();
    prepararDonacionOrganizacion(config, registro);
  }

  // "Donar este lote" lleva el lote al formulario de donación
  const botonDonar = document.querySelector("#boton-donar");
  if (botonDonar) {
    if (registro.aviso === "Caducado" || Number(registro.cantidadActual) === 0) {
    botonDonar.hidden = true; // un lote caducado o vacío no se dona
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
