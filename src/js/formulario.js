import './proteccion.js';
import './main.js';

import {
  obtenerSolicitud,
  guardarSolicitud,
  eliminarSolicitud,
  obtenerPreferencia,
  guardarPreferencia,
  eliminarPreferencia,
  obtenerEntrega,
  guardarEntrega,
  obtenerInventario,
  guardarInventario,
  eliminarInventario,
  obtenerDonacion,
  obtenerDetallesDonacion,
  guardarDonacion,
  obtenerAlimentosActivos,
  obtenerBeneficiario,
  guardarBeneficiario,
  obtenerLote,
  guardarLote,
  eliminarLote,
  obtenerInventarios,
  obtenerAlimento,
  guardarAlimento,
  eliminarAlimento,
  obtenerUnidades,
  obtenerCategoria,
  guardarCategoria,
  eliminarCategoria,
  obtenerCategorias,
  obtenerCatalogosBeneficiario,
  obtenerReceta,
  obtenerIngredientes,
  guardarReceta,
  eliminarReceta,
  obtenerAlergia,
  guardarAlergia,
  eliminarAlergia,
  obtenerMiPerfilDeRol,
  guardarMiPerfil,
  vaciosANull,
} from "./datos.js";
import { obtenerUsuario } from "./sesion.js";


const modulo = document.body.dataset.modulo;


// Lo que viene de la URL solo se acepta si es un número entero positivo (evita peticiones falsificadas)
function leerNumeroDeLaUrl(nombre) {
  const valor = Number.parseInt(new URLSearchParams(window.location.search).get(nombre) ?? "", 10);
  return Number.isInteger(valor) && valor > 0 ? valor : null;
}

const id = leerNumeroDeLaUrl("id");

const formulario = document.querySelector("#formulario");
const mensaje = document.querySelector("#mensaje-formulario");
const titulo = document.querySelector("#titulo");

const modulos = {
  solicitudes: {
    obtener: obtenerSolicitud,
    tituloEditar: "Editar solicitud",
    lista: "solicitudes-clientes.html",
    validar: validarSolicitud,
    guardar: (datos, id) =>
      guardarSolicitud({ ...vaciosANull(datos), alimentos: leerFilasSolicitud() }, id),
    eliminar: eliminarSolicitud,
  },
  preferencias: {
    obtener: obtenerPreferencia,
    tituloEditar: "Editar preferencia",
    lista: "preferencias-clientes.html",
    guardar: guardarPreferencia,
    eliminar: eliminarPreferencia,
  },
  entregas: {
    obtener: obtenerEntrega,
    tituloEditar: "Editar entrega",
    lista: "entregas-org.html",
    guardar: guardarEntrega,
  },
  inventarios: {
    obtener: obtenerInventario,
    tituloEditar: "Editar producto",
    lista: "inventarios-com.html",
    guardar: guardarInventario,
    eliminar: eliminarInventario,
  },
  beneficiarios: {
    obtener: obtenerBeneficiario,
    tituloEditar: "Editar familia",
    lista: "beneficiarios-org.html",
    guardar: guardarBeneficiario,
  },
  donaciones: {
    obtener: obtenerDonacion,
    tituloEditar: "Editar donación",
    lista: "donaciones-com.html",
    validar: validarDonacion,
    guardar: (datos, id) =>
      guardarDonacion(
        { observaciones: datos.observaciones || null, detalles: leerFilasDonacion() },
        id,
      ),
  },
  lotes: {
    obtener: obtenerLote,
    tituloEditar: "Editar lote",
    lista: "lotes-com.html",
    validar: validarLote,
    guardar: guardarLote,
    eliminar: eliminarLote,
  },
  "alimentos-admin": {
    obtener: obtenerAlimento,
    tituloEditar: "Editar alimento",
    lista: "alimentos-admin.html",
    guardar: guardarAlimento,
    eliminar: eliminarAlimento,
  },
  "categorias-admin": {
    obtener: obtenerCategoria,
    tituloEditar: "Editar categoría",
    lista: "categorias-admin.html",
    guardar: guardarCategoria,
    eliminar: eliminarCategoria,
  },
  "recetas-admin": {
    obtener: obtenerReceta,
    tituloEditar: "Editar receta",
    lista: "recetas-admin.html",
    validar: validarReceta,
    guardar: (datos, id) => guardarReceta({ ...vaciosANull(datos), ingredientes: leerFilasReceta() }, id),
    eliminar: eliminarReceta,
  },
  alergias: {
    obtener: obtenerAlergia,
    tituloEditar: "Cambiar alergia",
    lista: "alergias-cli.html",
    guardar: guardarAlergia,
    eliminar: eliminarAlergia,
  },
  perfil: {
    obtener: obtenerMiPerfilDeRol,
    guardar: guardarMiPerfil,
    tituloEditar: "Editar mi perfil",
    lista: "perfil.html",
    siempreEditar: true,
  },
};

function mostrarMensaje(texto, esError) {
  mensaje.textContent = texto;
  mensaje.hidden = false;
  mensaje.classList.toggle("formulario__mensaje--error", esError);
  mensaje.classList.toggle("formulario__mensaje--exito", !esError);
}

// Inventario: los alimentos activos del catálogo (API)
async function cargarAlimentos() {
  const select = document.querySelector("#idAlimento");
  if (!select) {
    return;
  }

  const alimentos = await obtenerAlimentosActivos();
  alimentos.forEach((alimento) => {
    select.add(new Option(`${alimento.nombreAlimento} (${alimento.abreviatura})`, alimento.idAlimento));
  });
}

// Reglas del lote (las mismas que revisa la API)
function validarLote() {
  const { fechaRecepcion, fechaConsumoPref, fechaCaducidad, cantidadInicial, cantidadActual } =
    formulario.elements;

  if (fechaCaducidad.value && fechaCaducidad.value < fechaRecepcion.value) {
    return "La fecha de caducidad no puede ser antes de la de recepción.";
  }
  if (fechaConsumoPref.value && fechaCaducidad.value && fechaConsumoPref.value > fechaCaducidad.value) {
    return "La fecha de consumo preferente no puede ser después de la de caducidad.";
  }
  if (cantidadActual.value && Number(cantidadActual.value) > Number(cantidadInicial.value)) {
    return "Lo que queda no puede ser más que lo que se recibió.";
  }
  return null;
}

// Lote: los productos del inventario del comercio (API)
async function cargarInventarios() {
  const select = document.querySelector("#idInventario");
  if (!select) {
    return;
  }

  const inventarios = await obtenerInventarios();
  inventarios.forEach((inventario) => {
    select.add(new Option(`${inventario.nombreAlimento} (${inventario.abreviatura})`, inventario.idInventario));
  });
}

// ---- Donación: elegir de qué lotes se dona ----

// Llena un select con lo que regresa la API: valor = campo id, texto = cómo se ve
async function llenarSelect(selector, obtener, campoId, texto) {
  const select = document.querySelector(selector);
  if (!select) {
    return;
  }
  const registros = await obtener();
  registros.forEach((registro) => select.add(new Option(texto(registro), registro[campoId])));
}

// Catálogos de los formularios de alimento, preferencia y alergia
async function cargarCatalogos() {
  await llenarSelect("#idCategoria", obtenerCategorias, "idCategoria", (c) => c.nombreCategoria);
  await llenarSelect("#idUnidad", obtenerUnidades, "idUnidad", (u) => `${u.nombreUnidad} (${u.abreviatura})`);
  await llenarSelect(
    "#idTipoPreferencia",
    async () => (await obtenerCatalogosBeneficiario()).tiposPreferencia,
    "idTipoPreferencia",
    (t) => t.nombreTipo,
  );
  await llenarSelect(
    "#idAlergia",
    async () => (await obtenerCatalogosBeneficiario()).alergias,
    "idAlergia",
    (a) => a.nombreAlergia,
  );
}

// ---- Solicitud: filas de alimento y cantidad ----
let alimentosSolicitud = [];
let siguienteFilaSolicitud = 1;

function crearFilaSolicitud(item = {}) {
  const numero = siguienteFilaSolicitud++;

  const alimento = crearControl("select", numero, "idAlimento");
  alimento.required = true;
  alimento.add(new Option("Selecciona un alimento", ""));
  alimentosSolicitud.forEach((a) => {
    alimento.add(new Option(`${a.nombreAlimento} (${a.abreviatura})`, a.idAlimento));
  });
  alimento.value = item.idAlimento ?? "";

  const cantidad = crearControl("input", numero, "cantidad");
  cantidad.type = "number";
  cantidad.min = "0.01";
  cantidad.step = "0.01";
  cantidad.required = true;
  cantidad.value = item.cantidad ?? "";

  const quitar = document.createElement("button");
  quitar.className = "formulario__secundario";
  quitar.type = "button";
  quitar.textContent = "Quitar";
  quitar.setAttribute("aria-label", `Quitar alimento ${numero}`);

  const fila = document.createElement("div");
  fila.className = "formulario__ingrediente";
  fila.dataset.alimento = "";
  fila.append(crearCampo("Alimento", alimento), crearCampo("Cantidad", cantidad), quitar);

  quitar.addEventListener("click", () => fila.remove());
  document.querySelector("#lista-alimentos").appendChild(fila);
}

async function prepararFilasSolicitud() {
  if (!document.querySelector("#lista-alimentos")) {
    return;
  }
  alimentosSolicitud = await obtenerAlimentosActivos();
  document
    .querySelector("#agregar-alimento")
    .addEventListener("click", () => crearFilaSolicitud());

  // Al editar se cargan los alimentos guardados; al crear, una fila vacía
  const guardados = id ? (await obtenerSolicitud(id)).alimentos : [];
  if (guardados.length > 0) {
    guardados.forEach((item) => crearFilaSolicitud(item));
  } else {
    crearFilaSolicitud();
  }
}

function leerFilasSolicitud() {
  return [...document.querySelectorAll("[data-alimento]")].map((fila) => ({
    idAlimento: Number(fila.querySelector('[data-campo="idAlimento"]').value),
    cantidad: Number(fila.querySelector('[data-campo="cantidad"]').value),
  }));
}

function validarSolicitud() {
  const alimentos = leerFilasSolicitud();
  if (alimentos.length === 0) {
    return "Agrega al menos un alimento.";
  }
  const elegidos = alimentos.map((a) => a.idAlimento);
  if (new Set(elegidos).size !== elegidos.length) {
    return "Hay un alimento repetido. Junta las cantidades en una sola fila.";
  }
  return null;
}

// ---- Receta: filas de ingredientes que se agregan y se quitan ----
let alimentosActivos = [];
let siguienteFila = 1;

function crearCampo(textoEtiqueta, control) {
  const campo = document.createElement("div");
  campo.className = "formulario__campo";
  const etiqueta = document.createElement("label");
  etiqueta.className = "formulario__etiqueta";
  etiqueta.htmlFor = control.id;
  etiqueta.textContent = textoEtiqueta;
  campo.append(etiqueta, control);
  return campo;
}

function crearFilaIngrediente(ingrediente = {}) {
  const numero = siguienteFila++;

  const select = document.createElement("select");
  select.className = "formulario__select";
  select.id = `alimento-${numero}`;
  select.dataset.campo = "idAlimento";
  select.required = true;
  select.add(new Option("Selecciona un alimento", ""));
  alimentosActivos.forEach((alimento) => {
    select.add(new Option(`${alimento.nombreAlimento} (${alimento.abreviatura})`, alimento.idAlimento));
  });
  select.value = ingrediente.idAlimento ?? "";

  const cantidad = document.createElement("input");
  cantidad.className = "formulario__input";
  cantidad.type = "number";
  cantidad.id = `cantidad-${numero}`;
  cantidad.dataset.campo = "cantidad";
  cantidad.min = "0.01";
  cantidad.step = "0.01";
  cantidad.value = ingrediente.cantidad ?? "";

  // Para ingredientes como la sal: "al gusto", "una pizca"
  const texto = document.createElement("input");
  texto.className = "formulario__input";
  texto.type = "text";
  texto.id = `texto-${numero}`;
  texto.dataset.campo = "cantidadTexto";
  texto.maxLength = 100;
  texto.placeholder = "Ej. al gusto";
  texto.value = ingrediente.cantidadTexto ?? "";

  const quitar = document.createElement("button");
  quitar.className = "formulario__secundario";
  quitar.type = "button";
  quitar.textContent = "Quitar";
  quitar.setAttribute("aria-label", `Quitar ingrediente ${numero}`);

  const fila = document.createElement("div");
  fila.className = "formulario__ingrediente";
  fila.dataset.ingrediente = "";
  fila.append(
    crearCampo("Alimento", select),
    crearCampo("Cantidad", cantidad),
    crearCampo("O en texto", texto),
    quitar,
  );

  quitar.addEventListener("click", () => fila.remove());
  document.querySelector("#lista-ingredientes").appendChild(fila);
}

async function prepararIngredientes() {
  const contenedor = document.querySelector("#lista-ingredientes");
  if (!contenedor) {
    return;
  }

  alimentosActivos = await obtenerAlimentosActivos();
  document
    .querySelector("#agregar-ingrediente")
    .addEventListener("click", () => crearFilaIngrediente());

  // Al editar se cargan los ingredientes guardados; al crear, una fila vacía
  const guardados = id ? await obtenerIngredientes(id) : [];
  if (guardados.length > 0) {
    guardados.forEach((ingrediente) => crearFilaIngrediente(ingrediente));
  } else {
    crearFilaIngrediente();
  }
}

// Cada fila se vuelve un ingrediente con los nombres que espera la API
function leerFilasReceta() {
  return [...document.querySelectorAll("[data-ingrediente]")].map((fila) => {
    const valor = (campo) => fila.querySelector(`[data-campo="${campo}"]`).value.trim();
    return {
      idAlimento: Number(valor("idAlimento")),
      cantidad: valor("cantidad") ? Number(valor("cantidad")) : null,
      cantidadTexto: valor("cantidadTexto") || null,
    };
  });
}

function validarReceta() {
  const ingredientes = leerFilasReceta();
  if (ingredientes.length === 0) {
    return "Agrega al menos un ingrediente.";
  }

  const elegidos = ingredientes.map((ingrediente) => ingrediente.idAlimento);
  if (new Set(elegidos).size !== elegidos.length) {
    return "Hay un ingrediente repetido. Junta las cantidades en una sola fila.";
  }

  if (ingredientes.some((i) => i.cantidad === null && i.cantidadTexto === null)) {
    return "Cada ingrediente necesita una cantidad o un texto como «al gusto».";
  }
  return null;
}

// ---- Donación: filas de alimento, cantidad y fechas ----
let alimentosDonacion = [];
let siguienteFilaDonacion = 1;

function crearControl(tipo, numero, nombre) {
  const control = document.createElement(tipo);
  control.className = tipo === "select" ? "formulario__select" : "formulario__input";
  control.id = `${nombre}-${numero}`;
  control.dataset.campo = nombre; // así se lee al guardar
  return control;
}

function crearFilaDonacion(detalle = {}) {
  const numero = siguienteFilaDonacion++;

  const alimento = crearControl("select", numero, "idAlimento");
  alimento.required = true;
  alimento.add(new Option("Selecciona un alimento", ""));
  alimentosDonacion.forEach((a) => {
    alimento.add(new Option(`${a.nombreAlimento} (${a.abreviatura})`, a.idAlimento));
  });
  alimento.value = detalle.idAlimento ?? "";

  const cantidad = crearControl("input", numero, "cantidad");
  cantidad.type = "number";
  cantidad.min = "0.01";
  cantidad.step = "0.01";
  cantidad.required = true;
  cantidad.value = detalle.cantidad ?? "";

  const caducidad = crearControl("input", numero, "fechaCaducidad");
  caducidad.type = "date";
  caducidad.value = detalle.fechaCaducidad ?? "";

  const preferente = crearControl("input", numero, "fechaConsumoPref");
  preferente.type = "date";
  preferente.value = detalle.fechaConsumoPref ?? "";

  const quitar = document.createElement("button");
  quitar.className = "formulario__secundario";
  quitar.type = "button";
  quitar.textContent = "Quitar";
  quitar.setAttribute("aria-label", `Quitar alimento ${numero}`);

  const fila = document.createElement("div");
  fila.className = "formulario__donacion";
  fila.dataset.detalle = "";
  fila.append(
    crearCampo("Alimento", alimento),
    crearCampo("Cantidad", cantidad),
    crearCampo("Caducidad", caducidad),
    crearCampo("Consumo preferente", preferente),
    quitar,
  );

  quitar.addEventListener("click", () => fila.remove());
  document.querySelector("#lista-donacion").appendChild(fila);
}

async function prepararFilasDonacion() {
  const contenedor = document.querySelector("#lista-donacion");
  if (!contenedor) {
    return;
  }

  alimentosDonacion = await obtenerAlimentosActivos();
  document
    .querySelector("#agregar-alimento")
    .addEventListener("click", () => crearFilaDonacion());

  // Al editar se cargan los alimentos guardados. Si se viene de "Donar este lote",
  // la fila sale llena con lo que queda del lote. Si no, una fila vacía
const idLote = leerNumeroDeLaUrl("lote");
  let guardados = [];
  if (id) {
    guardados = await obtenerDetallesDonacion(id);
  } else if (idLote) {
    const lote = await obtenerLote(idLote);
    guardados = [{ ...lote, cantidad: lote.cantidadActual }];
  }
  if (guardados.length > 0) {
    guardados.forEach((detalle) => crearFilaDonacion(detalle));
  } else {
    crearFilaDonacion();
  }
}

// Cada fila se vuelve un objeto con los nombres que espera la API
function leerFilasDonacion() {
  return [...document.querySelectorAll("[data-detalle]")].map((fila) => {
    const valor = (campo) => fila.querySelector(`[data-campo="${campo}"]`).value;
    return {
      idAlimento: Number(valor("idAlimento")),
      cantidad: Number(valor("cantidad")),
      fechaCaducidad: valor("fechaCaducidad") || null,
      fechaConsumoPref: valor("fechaConsumoPref") || null,
    };
  });
}

function validarDonacion() {
  const detalles = leerFilasDonacion();
  if (detalles.length === 0) {
    return "Agrega al menos un alimento.";
  }

  const elegidos = detalles.map((detalle) => detalle.idAlimento);
  if (new Set(elegidos).size !== elegidos.length) {
    return "Hay un alimento repetido. Junta las cantidades en una sola fila.";
  }

  const fechasMal = detalles.some(
    (d) => d.fechaCaducidad && d.fechaConsumoPref && d.fechaConsumoPref > d.fechaCaducidad,
  );
  if (fechasMal) {
    return "El consumo preferente no puede ser después de la caducidad.";
  }
  return null;
}

// Llena cada campo cuyo name coincide con una columna del registro
function llenarFormulario(registro) {
  for (const campo of formulario.elements) {
    if (campo.name && registro[campo.name] !== undefined) {
      campo.value = registro[campo.name];
    }
  }
}

async function prepararEdicion() {
  const config = modulos[modulo];

  // Sin ?id= se está creando algo nuevo, salvo en páginas que siempre editan (perfil)
  if (!id && !config.siempreEditar) {
    return;
  }
  
  const registro = await config.obtener(id);

  if (!registro) {
    mostrarMensaje("El registro no existe.", true);
    formulario.querySelector('button[type="submit"]').disabled = true;
    return;
  }

  titulo.textContent = config.tituloEditar;
  llenarFormulario(registro);

  // Una solicitud que ya tomó una organización no se puede editar (la API también lo revisa)
  if (modulo === "solicitudes" && registro.estado !== "pendiente") {
    mostrarMensaje("Esta solicitud ya fue asignada y no se puede editar.", true);
    formulario.querySelector('button[type="submit"]').disabled = true;
  }

  // Una donación que ya se asignó no se puede editar (la API también lo revisa)
  if (modulo === "donaciones" && registro.estado !== "disponible") {
    mostrarMensaje("Esta donación ya fue asignada y no se puede editar.", true);
    formulario.querySelector('button[type="submit"]').disabled = true;
  }
}

async function prepararEliminar() {
  const config = modulos[modulo];
  const boton = document.querySelector("#boton-eliminar");
  if (!boton || !id || !config.eliminar) {
    return;
  }

  const registro = await config.obtener(id);
  if (!registro) {
    return; // no se puede eliminar algo que no existe
  }

  boton.hidden = false;
    boton.hidden = false;
  boton.addEventListener("click", async () => {
    boton.disabled = true;
    try {
      await config.eliminar(id);
    } catch (error) {
      mostrarMensaje(error.message, true);
      boton.disabled = false;
      return;
    }
    mostrarMensaje("Eliminado correctamente. Regresando a la lista...", false);
    setTimeout(() => {
      window.location.href = config.lista;
    }, 1200);
  });
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  // El navegador ya revisa required, min y minlength; aquí se revisan los espacios en blanco
  const vacios = [...formulario.elements].filter(
    (campo) => campo.required && campo.value.trim() === "",
  );

  if (vacios.length > 0) {
    mostrarMensaje("Completa todos los campos obligatorios.", true);
    vacios[0].focus();
    return;
  }

  const config = modulos[modulo];

  const errorRegla = config.validar?.();
  if (errorRegla) {
    mostrarMensaje(errorRegla, true);
    return;
  }

  // Cada módulo dice cómo se guarda: guardar(datos, id) con api.post o api.put
  if (!config.guardar) {
    mostrarMensaje("Este formulario todavía no está conectado a la API.", true);
    return;
  }

  // Los valores del formulario, con el name de cada campo como llave
  const datos = Object.fromEntries(new FormData(formulario));
  const botonGuardar = formulario.querySelector('[type="submit"]');
  botonGuardar.disabled = true;

  try {
    await config.guardar(datos, id);
  } catch (error) {
    mostrarMensaje(error.message, true); // el mensaje que regresa la API
    botonGuardar.disabled = false;
    return;
  }

  mostrarMensaje("Guardado correctamente. Regresando a la lista...", false);
  setTimeout(() => {
    window.location.href = config.lista;
  }, 1200);
});

// Mi perfil: solo se deja la sección del rol de la cuenta; las demás se quitan
// para que sus campos obligatorios no estorben ni se envíen
function prepararPerfil() {
  const rol = obtenerUsuario()?.role;
  document.querySelectorAll("[data-perfil]").forEach((seccion) => {
    if (seccion.dataset.perfil !== rol) {
      seccion.remove();
    }
  });

  if (!document.querySelector("[data-perfil]")) {
    mostrarMensaje("Tu cuenta no tiene un perfil que editar.", true);
    formulario.querySelector('button[type="submit"]').disabled = true;
  }
}

async function iniciar() {
  if (modulo === "perfil") {
    prepararPerfil();
  }
  await cargarAlimentos();
  await cargarInventarios();
  await cargarCatalogos();
  await prepararIngredientes();
  await prepararFilasDonacion();
  await prepararFilasSolicitud();
  await prepararEdicion();
  await prepararEliminar();
}

// Si la API falla al cargar (por ejemplo, editar algo que no existe)
try {
  await iniciar();
} catch (error) {
  mostrarMensaje(error.message, true);
  formulario.querySelector('[type="submit"]').disabled = true;
}