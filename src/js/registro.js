import footerHtml from '../partials/footer.html?raw';
import { api } from './api.js';
import { guardarSesion, obtenerUsuario } from './sesion.js';
import { inicioPorRol } from './permisos.js';

document.querySelector('#footer-container').innerHTML = footerHtml;

// Si ya hay sesión, se va directo a SU inicio
const usuarioActual = obtenerUsuario();
if (usuarioActual && inicioPorRol[usuarioActual.role]) {
  location.replace(inicioPorRol[usuarioActual.role]);
}

const formulario = document.querySelector('#form-registro');
const selectRol = document.querySelector('#rol');
const perfiles = document.querySelectorAll('[data-perfil]');
const error = document.querySelector('#error-registro');
const aviso = document.querySelector('#aviso-registro');
const boton = formulario.querySelector('button[type="submit"]');

// Solo se muestra el perfil del rol elegido. Un fieldset deshabilitado
// no se valida ni se envía, así que los campos de los otros roles no estorban.
function mostrarPerfil() {
  perfiles.forEach((perfil) => {
    const esElegido = perfil.dataset.perfil === selectRol.value;
    perfil.hidden = !esElegido;
    perfil.disabled = !esElegido;
  });
}

selectRol.addEventListener('change', mostrarPerfil);
mostrarPerfil();

// Los campos llenos del perfil, con el name igual al de la API; los números van como número
function datosDelPerfil(perfil) {
  const datos = {};
  perfil.querySelectorAll('input').forEach((campo) => {
    const valor = campo.value.trim();
    if (valor !== '') {
      datos[campo.name] = campo.type === 'number' ? Number(valor) : valor;
    }
  });
  return datos;
}

function mostrarError(texto) {
  error.textContent = texto;
  error.hidden = false;
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  error.hidden = true;

  // El navegador revisa required, minlength y el formato del correo
  if (!formulario.checkValidity()) {
    formulario.reportValidity();
    return;
  }

  const password = document.querySelector('#pass').value;
  if (password !== document.querySelector('#confirmar').value) {
    mostrarError('Las contraseñas no coinciden.');
    return;
  }

  // La cuenta y su perfil van juntos: la API los guarda en una sola transacción
  const rol = selectRol.value;
  const cuenta = {
    name: document.querySelector('#nombre').value.trim(),
    email: document.querySelector('#correo').value.trim(),
    password,
    role: rol,
    [rol]: datosDelPerfil(document.querySelector(`[data-perfil="${rol}"]`)),
  };

  boton.disabled = true;
  boton.textContent = 'Creando cuenta...';

  try {
    await api.post('/api/auth/registro', cuenta);
  } catch (e) {
    mostrarError(e.message); // por ejemplo: "Ya existe una cuenta con ese email"
    boton.disabled = false;
    boton.textContent = 'Crear cuenta';
    return;
  }

  // Con la cuenta creada se inicia sesión de una vez
  try {
    const respuesta = await api.post('/api/auth/login', { email: cuenta.email, password });
    guardarSesion(respuesta.token, respuesta.user);
    const inicio = inicioPorRol[respuesta.user.role];

    if (rol === 'organizacion') {
      aviso.hidden = false; // queda pendiente hasta que el admin la valide
      setTimeout(() => {
        location.href = inicio;
      }, 3000);
      return;
    }
    location.href = inicio;
  } catch {
    // La cuenta sí se creó; solo falló el inicio de sesión automático
    location.href = 'login.html';
  }
});