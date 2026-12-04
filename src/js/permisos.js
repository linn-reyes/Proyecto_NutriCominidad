// Páginas que cualquiera puede ver sin iniciar sesión
const PUBLICAS = ['index', 'login', 'registro'];

// Qué rol puede entrar a cada página privada
export const permisos = {
  // Usuario
  home: ['beneficiario'],
  'recetas-cliente': ['beneficiario'],
  'receta-detalle-cli': ['beneficiario'],
  'recomendaciones-clientes': ['beneficiario'],
  'preferencias-clientes': ['beneficiario'],
  'preferencia-detalle-cli': ['beneficiario'],
  'preferencia-form-cli': ['beneficiario'],
  'solicitudes-clientes': ['beneficiario'],
  'solicitud-detalle-cli': ['beneficiario'],
  'solicitud-form-cli': ['beneficiario'],
  'alergias-cli': ['beneficiario'],
  'alergia-form-cli': ['beneficiario'],
  // Comercio
  'home-comercio': ['comercio'],
  'inventarios-com': ['comercio'],
  'inventario-detalle-com': ['comercio'],
  'inventario-form-com': ['comercio'],
  'donaciones-com': ['comercio'],
  'donacion-detalle-com': ['comercio'],
  'donacion-form-com': ['comercio'],
  'lotes-com': ['comercio'],
  'lote-detalle-com': ['comercio'],
  'lote-form-com': ['comercio'],
  // Organización
  'home-organizacion': ['organizacion'],
  'solicitudes-org': ['organizacion'],
  'solicitud-detalle-org': ['organizacion'],
  'solicitud-form-org': ['organizacion'],
  'entregas-org': ['organizacion'],
  'entrega-detalle-org': ['organizacion'],
  'entrega-form-org': ['organizacion'],
  'donaciones-org': ['organizacion'],
  'donacion-detalle-org': ['organizacion'],
  'donaciones-disponibles-org': ['organizacion'],
  'beneficiarios-org': ['organizacion'],
  'beneficiario-detalle-org': ['organizacion'],
  'beneficiario-form-org': ['organizacion'],
  'donaciones-disponibles-org': ['organizacion'],
  // Administrador
  'home-admin': ['admin'],
  'organizaciones-admin': ['admin'],
  'organizacion-detalle-admin': ['admin'],
  'alimentos-admin': ['admin'],
  'alimento-detalle-admin': ['admin'],
  'alimento-form-admin': ['admin'],
  'categorias-admin': ['admin'],
  'categoria-form-admin': ['admin'],
  'recetas-admin': ['admin'],
  'receta-detalle-admin': ['admin'],
  'receta-form-admin': ['admin'],

  // Todas las cuentas
  perfil: ['beneficiario', 'comercio', 'organizacion', 'admin'],
  'perfil-form': ['beneficiario', 'comercio', 'organizacion', 'admin'],
};

// A dónde va cada rol al iniciar sesión
export const inicioPorRol = {
  beneficiario: '/home.html',
  comercio: '/home-comercio.html',
  organizacion: '/home-organizacion.html',
  admin: '/home-admin.html'
};

// "/inventarios-com.html" → "inventarios-com"
export function paginaActual() {
  const archivo = location.pathname.split('/').pop() || 'index.html';
  return archivo.replace('.html', '');
}

export function puedeEntrar(pagina, rol) {
  if (PUBLICAS.includes(pagina)) {
    return true;
  }
  return permisos[pagina]?.includes(rol) ?? false;
}