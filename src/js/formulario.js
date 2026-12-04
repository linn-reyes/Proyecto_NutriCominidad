import './proteccion.js';
import './main.js';

import {
  obtenerSolicitud,
  obtenerPreferencia,
  obtenerOrganizaciones,
  obtenerSolicitudOrganizacion,
  obtenerEntrega,
  obtenerSolicitudesOrganizacion,
  obtenerInventario,
  obtenerDonacion,
  obtenerDetallesDonacion,
  guardarDonacion,
  obtenerAlimentosActivos,
  obtenerAlimentos,
  obtenerBeneficiario,
  obtenerColonias,
  obtenerLote,
  obtenerInventarios,
  obtenerAlimento,
  obtenerCategoria,
  obtenerCategorias,
  obtenerReceta,
  obtenerIngredientes,
  obtenerAlergia,
  eliminarAlergia,
  obtenerMiPerfilDeRol,
  guardarMiPerfil,
} from "./datos.js";
import { obtenerUsuario } from "./sesion.js";


const modulo = document.body.dataset.modulo;
const id = new URLSearchParams(window.location.search).get("id");
const formulario = document.querySelector("#formulario");
const mensaje = document.querySelector("#mensaje-formulario");
const titulo = document.querySelector("#titulo");

const modulos = {
  solicitudes: {
    obtener: obtenerSolicitud,
    tituloEditar: "Editar solicitud",
    lista: "solicitudes-clientes.html",
  },
  preferencias: {
    obtener: obtenerPreferencia,
    tituloEditar: "Editar preferencia",
    lista: "preferencias-clientes.html",
  },
  "solicitudes-org": {
    obtener: obtenerSolicitudOrganizacion,
    tituloEditar: "Actualizar solicitud",
    lista: "solicitudes-org.html",
  },
  entregas: {
    obtener: obtenerEntrega,
    tituloEditar: "Editar entrega",
    lista: "entregas-org.html",
  },
  inventarios: {
    obtener: obtenerInventario,
    tituloEditar: "Editar producto",
    lista: "inventarios-com.html",
  },
  beneficiarios: {
    obtener: obtenerBeneficiario,
    tituloEditar: "Editar familia",
    lista: "beneficiarios-org.html",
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
  },
  "alimentos-admin": {
    obtener: obtenerAlimento,
    tituloEditar: "Editar alimento",
    lista: "alimentos-admin.html",
  },
  "categorias-admin": {
    obtener: obtenerCategoria,
    tituloEditar: "Editar categoría",
    lista: "categorias-admin.html",
  },
  "recetas-admin": {
    obtener: obtenerReceta,
    tituloEditar: "Editar receta",
    lista: "recetas-admin.html",
    validar: validarReceta,
  },
  alergias: {
    obtener: obtenerAlergia,
    tituloEditar: "Editar alergia",
    lista: "alergias-cli.html",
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

async function cargarOrganizaciones() {
  const select = document.querySelector("#ID_Organizacion");
  if (!select) {
    return;
  }

  const organizaciones = await obtenerOrganizaciones();
  organizaciones.forEach((organizacion) => {
    const opcion = document.createElement("option");
    opcion.value = organizacion.ID_Organizacion;
    opcion.textContent = organizacion.Nombre_Org;
    select.appendChild(opcion);
  });
}

async function cargarSolicitudesOrganizacion() {
  const select = document.querySelector("#ID_Solicitud");
  if (!select) {
    return;
  }

  const solicitudesOrg = await obtenerSolicitudesOrganizacion();
  solicitudesOrg.forEach((s) => {
    const opcion = document.createElement("option");
    opcion.value = s.ID_Solicitud;
    opcion.textContent = `#${s.ID_Solicitud} · ${s.Familia}`;
    select.appendChild(opcion);
  });
}

async function cargarAlimentos() {
  const select = document.querySelector("#ID_Alimento");
  if (!select) {
    return;
  }

  const alimentos = await obtenerAlimentos();
  alimentos.forEach((alimento) => {
    const opcion = document.createElement("option");
    opcion.value = alimento.ID_Alimento;
    opcion.textContent = `${alimento.Nombre_Alimento} (${alimento.Unidad_Medida})`;
    select.appendChild(opcion);
  });
}

async function cargarColonias() {
  const select = document.querySelector("#ID_Colonia");
  if (!select) {
    return;
  }

  const colonias = await obtenerColonias();
  colonias.forEach((colonia) => {
    const opcion = document.createElement("option");
    opcion.value = colonia.ID_Colonia;
    opcion.textContent = `${colonia.Nombre_Colonia}, ${colonia.Nombre_Municipio} (CP ${colonia.CP})`;
    select.appendChild(opcion);
  });
}

// Reglas del lote (las mismas que están en el diccionario de datos)
function validarLote() {
  const {
    Fecha_Recepcion,
    Fecha_Preferente,
    Fecha_Caducidad,
    Cantidad_Inicial,
    Stock,
  } = formulario.elements;

  if (Fecha_Caducidad.value <= Fecha_Recepcion.value) {
    return "La fecha de caducidad debe ser posterior a la de recepción.";
  }
  if (Fecha_Preferente.value > Fecha_Caducidad.value) {
    return "La fecha de consumo preferente no puede ser posterior a la de caducidad.";
  }
  if (Number(Stock.value) > Number(Cantidad_Inicial.value)) {
    return "El stock no puede ser mayor que la cantidad recibida.";
  }
  return null;
}

async function cargarInventarios() {
  const select = document.querySelector("#ID_Inventario");
  if (!select) {
    return;
  }

  const inventarios = await obtenerInventarios();
  inventarios.forEach((inventario) => {
    const opcion = document.createElement("option");
    opcion.value = inventario.ID_Inventario;
    opcion.textContent = `${inventario.Nombre_Alimento} (${inventario.Unidad_Medida})`;
    select.appendChild(opcion);
  });
}

// ---- Donación: elegir de qué lotes se dona ----

async function cargarCategorias() {
  const select = document.querySelector("#ID_Categoria");
  if (!select) {
    return;
  }

  const categorias = await obtenerCategorias();
  categorias.forEach((categoria) => {
    const opcion = document.createElement("option");
    opcion.value = categoria.ID_Categoria;
    opcion.textContent = categoria.Nombre_Categoria;
    select.appendChild(opcion);
  });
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
  select.required = true;
  select.add(new Option("Selecciona un alimento", ""));
  alimentosActivos.forEach((alimento) => {
    select.add(
      new Option(
        `${alimento.Nombre_Alimento} (${alimento.Unidad_Medida})`,
        alimento.ID_Alimento,
      ),
    );
  });
  select.value = ingrediente.ID_Alimento ?? "";

  const cantidad = document.createElement("input");
  cantidad.className = "formulario__input";
  cantidad.type = "number";
  cantidad.id = `cantidad-${numero}`;
  cantidad.min = "0.01";
  cantidad.step = "0.01";
  cantidad.required = true;
  cantidad.value = ingrediente.Cantidad ?? "";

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

  alimentosActivos = await obtenerAlimentos();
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

function validarReceta() {
  const filas = [...document.querySelectorAll("[data-ingrediente]")];
  if (filas.length === 0) {
    return "Agrega al menos un ingrediente.";
  }

  const elegidos = filas.map((fila) => fila.querySelector("select").value);
  if (new Set(elegidos).size !== elegidos.length) {
    return "Hay un ingrediente repetido. Junta las cantidades en una sola fila.";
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

  // Al editar se cargan los alimentos guardados; al crear, una fila vacía
  const guardados = id ? await obtenerDetallesDonacion(id) : [];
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
  await cargarOrganizaciones();
  await cargarSolicitudesOrganizacion();
  await cargarAlimentos();
  await cargarColonias();
  await cargarInventarios();
  await cargarCategorias();
  await prepararIngredientes();
  await prepararFilasDonacion();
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