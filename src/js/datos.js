import { obtenerUsuario } from './sesion.js';
import { api } from './api.js';

// ---- Administrador: organizaciones (API) ----

// Cómo se muestra cada estado que regresa la API
export const ESTADOS_ORGANIZACION = {
  pendiente: 'Pendiente',
  activo: 'Activa',
  rechazado: 'Rechazada',
};

// Primero las pendientes, luego las activas y al final las rechazadas
const ORDEN_ESTADO = { pendiente: 0, activo: 1, rechazado: 2 };

export async function obtenerTodasOrganizaciones() {
  const organizaciones = await api.get('/api/organizaciones/todas');
  return organizaciones.sort((a, b) => ORDEN_ESTADO[a.estado] - ORDEN_ESTADO[b.estado]);
}

export async function obtenerOrganizacionAdmin(id) {
  return api.get(`/api/organizaciones/${id}`);
}

// estado: "activo" o "rechazado". La API solo lo permite si está pendiente (si no, 400)
export async function cambiarEstatusOrganizacion(id, estado) {
  return api.put(`/api/organizaciones/${id}/estado`, { estado });
}

// ---- Mi perfil: la cuenta y el perfil de su rol (API) ----
export const ROLES_TEXTO = {
  admin: 'Administrador',
  beneficiario: 'Beneficiario',
  comercio: 'Comercio',
  organizacion: 'Organización',
};

// Dónde vive el perfil de cada rol: "mio" para verlo y editarlo, "crear" si todavía no existe
const RUTAS_PERFIL = {
  comercio: { mio: '/api/commerces/mine', crear: '/api/commerces' },
  organizacion: { mio: '/api/organizaciones/mia', crear: '/api/organizaciones' },
  beneficiario: { mio: '/api/beneficiarios/mia', crear: '/api/beneficiarios' },
};

// Si la cuenta todavía no registra su perfil, la API responde 404: se toma como "no tiene"
async function obtenerSiExiste(ruta) {
  try {
    return await api.get(ruta);
  } catch {
    return null;
  }
}

// Para perfil.html: los datos de la cuenta (/api/auth/yo) y el perfil de su rol
export async function obtenerPerfil() {
  const cuenta = await api.get('/api/auth/yo');
  const rutas = RUTAS_PERFIL[cuenta.role];
  const perfil = rutas ? await obtenerSiExiste(rutas.mio) : null;
  return { cuenta, perfil };
}

// Para perfil-form.html: el perfil del rol con los nombres de la API ({} si todavía no existe)
export async function obtenerMiPerfilDeRol() {
  const rutas = RUTAS_PERFIL[obtenerUsuario()?.role];
  if (!rutas) {
    return {};
  }
  return (await obtenerSiExiste(rutas.mio)) ?? {};
}

// Si ya tiene perfil se edita (PUT); si no, se crea (POST). Los campos vacíos van como null
export async function guardarMiPerfil(datos) {
  const rutas = RUTAS_PERFIL[obtenerUsuario()?.role];
  const limpios = Object.fromEntries(
    Object.entries(datos).map(([campo, valor]) => [campo, valor === '' ? null : valor])
  );
  const actual = await obtenerSiExiste(rutas.mio);
  return actual ? api.put(rutas.mio, limpios) : api.post(rutas.crear, limpios);
}

// ---- Donaciones (API) ----
// Ciclo de una donación: disponible -> asignada -> entregada
export const ESTADOS_DONACION = {
  disponible: 'Disponible',
  asignada: 'Asignada',
  entregada: 'Entregada',
};

export const ESTADOS_RECLAMO = {
  solicitado: 'En espera',
  aceptado: 'Aceptado',
  rechazado: 'No asignado',
  cancelado: 'Cancelado',
};

// Comercio: sus donaciones y lo que se necesita para crearlas y asignarlas
export async function obtenerDonaciones() {
  return api.get('/api/donations/mine');
}

export async function obtenerDonacion(id) {
  return api.get(`/api/donations/${id}`);
}

export async function obtenerDetallesDonacion(id) {
  return api.get(`/api/donations/${id}/details`);
}

export async function obtenerReclamosDonacion(id) {
  return api.get(`/api/donations/${id}/claims`);
}

export async function aceptarSiguienteReclamo(id) {
  return api.post(`/api/donations/${id}/claims/accept-next`);
}

// Sin id se crea (POST); con id se edita (PUT)
export async function guardarDonacion(datos, id) {
  return id ? api.put(`/api/donations/${id}`, datos) : api.post('/api/donations', datos);
}

export async function eliminarDonacion(id) {
  return api.delete(`/api/donations/${id}`);
}

// Alimentos activos del catálogo, para los select de la donación
export async function obtenerAlimentosActivos() {
  return api.get('/api/foods?estado=activo');
}

// Organización: a cada donación se le pega el estado del reclamo propio (o null)
async function conMiReclamo(donaciones) {
  const reclamos = await api.get('/api/donations/claims/mine');
  return donaciones.map((donacion) => ({
    ...donacion,
    miReclamo: reclamos.find((r) => r.idDonacion === donacion.idDonacion)?.estado ?? null,
  }));
}

export async function obtenerDonacionesDisponibles() {
  return conMiReclamo(await api.get('/api/donations?estado=disponible'));
}

export async function obtenerDonacionesRecibidas() {
  return api.get('/api/donations/received');
}

export async function obtenerDonacionRecibida(id) {
  const [donacion] = await conMiReclamo([await api.get(`/api/donations/${id}`)]);
  return donacion;
}

export async function reclamarDonacion(id) {
  return api.post(`/api/donations/${id}/claims`, {});
}

export async function confirmarRecepcion(id) {
  return api.put(`/api/donations/${id}/receive`);
}

// ---- Comercio: inventario y lotes (API) ----
export const ESTADOS_INVENTARIO = {
  disponible: 'Disponible',
  'por agotarse': 'Por agotarse',
  agotado: 'Agotado',
};

// La cantidad de cada producto la calcula la API sumando sus lotes
export async function obtenerInventarios() {
  return api.get('/api/inventories/mine');
}

export async function obtenerInventario(id) {
  return api.get(`/api/inventories/${id}`);
}

export async function guardarInventario(datos, id) {
  return id ? api.put(`/api/inventories/${id}`, datos) : api.post('/api/inventories', datos);
}

export async function eliminarInventario(id) {
  return api.delete(`/api/inventories/${id}`);
}

// "Faltan 5 día(s)" a partir de los días que calcula la API
function textoDias(dias) {
  if (dias === null) {
    return 'Sin fecha de caducidad';
  }
  if (dias < 0) {
    return `Caducó hace ${Math.abs(dias)} día(s)`;
  }
  if (dias === 0) {
    return 'Caduca hoy';
  }
  return `Faltan ${dias} día(s)`;
}

function conTextoDias(lote) {
  return { ...lote, diasTexto: textoDias(lote.diasParaCaducar) };
}

// La API los regresa ordenados del que caduca primero, con su aviso ya calculado
export async function obtenerLotes() {
  return (await api.get('/api/lots/mine')).map(conTextoDias);
}

export async function obtenerLote(id) {
  return conTextoDias(await api.get(`/api/lots/${id}`));
}

// Los campos vacíos (número de lote, fechas) van como null y la API pone sus valores
export async function guardarLote(datos, id) {
  const limpios = Object.fromEntries(
    Object.entries(datos).map(([campo, valor]) => [campo, valor === '' ? null : valor])
  );
  return id ? api.put(`/api/lots/${id}`, limpios) : api.post('/api/lots', limpios);
}

export async function eliminarLote(id) {
  return api.delete(`/api/lots/${id}`);
}

// ---- Recetas y recomendaciones (API) ----
// Cualquier cuenta con sesión puede ver las recetas; solo el admin las crea, edita o elimina
export async function obtenerRecetas() {
  return api.get('/api/recipes');
}

export async function obtenerReceta(id) {
  return api.get(`/api/recipes/${id}`);
}

export async function obtenerIngredientes(id) {
  return api.get(`/api/recipes/${id}/ingredients`);
}

export async function guardarReceta(datos, id) {
  return id ? api.put(`/api/recipes/${id}`, datos) : api.post('/api/recipes', datos);
}

export async function eliminarReceta(id) {
  return api.delete(`/api/recipes/${id}`);
}

// Recetas calculadas para el número de integrantes de la familia del beneficiario
export async function obtenerRecomendaciones() {
  return api.get('/api/recipes/recommended');
}

// ---- Utilidad: los campos vacíos de un formulario van como null ----
export function vaciosANull(datos) {
  return Object.fromEntries(
    Object.entries(datos).map(([campo, valor]) => [campo, valor === '' ? null : valor])
  );
}

// ---- Beneficiario: solicitudes de apoyo (API) ----
export const ESTADOS_SOLICITUD = {
  pendiente: 'Pendiente',
  asignada: 'Asignada',
  atendida: 'Atendida',
};

export async function obtenerSolicitudes() {
  return api.get('/api/requests/mine');
}

export async function obtenerSolicitud(id) {
  return api.get(`/api/requests/${id}`);
}

// Solo una solicitud pendiente se puede editar o eliminar (la API lo revisa)
export async function guardarSolicitud(datos, id) {
  return id ? api.put(`/api/requests/${id}`, datos) : api.post('/api/requests', datos);
}

export async function eliminarSolicitud(id) {
  return api.delete(`/api/requests/${id}`);
}

// ---- Organización: cola de solicitudes y entregas (API) ----
// La cola de pendientes (de la más antigua a la más nueva) y las que ya atendió mi organización
export async function obtenerSolicitudesOrganizacion() {
  const [pendientes, atendidas] = await Promise.all([
    api.get('/api/requests'),
    api.get('/api/requests/served'),
  ]);
  return [...pendientes, ...atendidas];
}

export async function obtenerSolicitudOrganizacion(id) {
  return api.get(`/api/requests/${id}`);
}

// FIFO: la API toma la solicitud pendiente más antigua y le crea su entrega
export async function atenderSiguienteSolicitud() {
  return api.post('/api/requests/serve');
}

export const ESTADOS_ENTREGA = {
  pendiente: 'Pendiente',
  entregada: 'Entregada',
};

export async function obtenerEntregas() {
  return api.get('/api/deliveries/mine');
}

export async function obtenerEntrega(id) {
  return api.get(`/api/deliveries/${id}`);
}

export async function guardarEntrega(datos, id) {
  return api.put(`/api/deliveries/${id}`, vaciosANull(datos));
}

export async function completarEntrega(id) {
  return api.post(`/api/deliveries/${id}/complete`);
}

// ---- Organización: familias que registra (API) ----
export async function obtenerBeneficiarios() {
  return api.get('/api/beneficiarios/registrados');
}

// La API no tiene GET de una sola familia para la organización: se busca en su lista
export async function obtenerBeneficiario(id) {
  const familias = await obtenerBeneficiarios();
  return familias.find((familia) => familia.idBeneficiario === Number(id));
}

export async function guardarBeneficiario(datos, id) {
  const limpios = vaciosANull(datos);
  return id
    ? api.put(`/api/beneficiarios/registrados/${id}`, limpios)
    : api.post('/api/beneficiarios', limpios);
}

// ---- Beneficiario: preferencias y alergias (API) ----
// La API guarda la lista completa de una vez (PUT): para agregar, editar o quitar
// una preferencia se manda la lista entera ya cambiada
export async function obtenerCatalogosBeneficiario() {
  return api.get('/api/beneficiarios/catalogos');
}

export async function obtenerPreferencias() {
  return api.get('/api/beneficiarios/mia/preferencias');
}

export async function obtenerPreferencia(id) {
  const preferencias = await obtenerPreferencias();
  return preferencias.find((p) => p.idPreferencia === Number(id));
}

function paraGuardar(preferencia) {
  return {
    idTipoPreferencia: Number(preferencia.idTipoPreferencia),
    descripcion: preferencia.descripcion || null,
    observaciones: preferencia.observaciones || null,
  };
}

async function reemplazarPreferencias(preferencias) {
  return api.put('/api/beneficiarios/mia/preferencias', { preferencias: preferencias.map(paraGuardar) });
}

export async function guardarPreferencia(datos, id) {
  const actuales = await obtenerPreferencias();
  const lista = id
    ? actuales.map((p) => (p.idPreferencia === Number(id) ? datos : p))
    : [...actuales, datos];
  return reemplazarPreferencias(lista);
}

export async function eliminarPreferencia(id) {
  const actuales = await obtenerPreferencias();
  return reemplazarPreferencias(actuales.filter((p) => p.idPreferencia !== Number(id)));
}

export async function obtenerMisAlergias() {
  return api.get('/api/beneficiarios/mia/alergias');
}

export async function obtenerAlergia(id) {
  const alergias = await obtenerMisAlergias();
  return alergias.find((a) => a.idAlergia === Number(id));
}

async function reemplazarAlergias(ids) {
  return api.put('/api/beneficiarios/mia/alergias', { alergias: ids });
}

export async function guardarAlergia(datos, id) {
  const ids = (await obtenerMisAlergias()).map((a) => a.idAlergia).filter((a) => a !== Number(id));
  return reemplazarAlergias([...new Set([...ids, Number(datos.idAlergia)])]);
}

export async function eliminarAlergia(id) {
  const ids = (await obtenerMisAlergias()).map((a) => a.idAlergia);
  return reemplazarAlergias(ids.filter((a) => a !== Number(id)));
}

// ---- Administrador: catálogo de alimentos y categorías (API) ----
export const ESTADOS_CATALOGO = {
  activo: 'Activo',
  inactivo: 'Inactivo',
};

export async function obtenerCatalogoAlimentos() {
  return api.get('/api/foods');
}

export async function obtenerAlimento(id) {
  return api.get(`/api/foods/${id}`);
}

export async function guardarAlimento(datos, id) {
  const limpios = vaciosANull(datos);
  return id ? api.put(`/api/foods/${id}`, limpios) : api.post('/api/foods', limpios);
}

export async function eliminarAlimento(id) {
  return api.delete(`/api/foods/${id}`);
}

export async function obtenerUnidades() {
  return api.get('/api/units');
}

export async function obtenerCategorias() {
  return api.get('/api/categories');
}

export async function obtenerCategoria(id) {
  return api.get(`/api/categories/${id}`);
}

export async function guardarCategoria(datos, id) {
  const limpios = vaciosANull(datos);
  return id ? api.put(`/api/categories/${id}`, limpios) : api.post('/api/categories', limpios);
}

export async function eliminarCategoria(id) {
  return api.delete(`/api/categories/${id}`);
}
