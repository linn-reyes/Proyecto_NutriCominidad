# NutriComunidad

Plataforma web que conecta comercios, organizaciones sociales y familias para aprovechar los alimentos que aún pueden consumirse y promover una alimentación saludable.

## Descripción

En muchas comunidades hay familias con dificultades para acceder a alimentos saludables, mientras que mercados, tiendas y restaurantes desechan cada día productos que todavía son aptos para el consumo. Además, algunas personas no saben si su alimentación cubre sus necesidades ni qué pueden comer de acuerdo con su presupuesto.

NutriComunidad busca:
- Reducir el desperdicio de alimentos en comercios y mercados.
- Facilitar que los alimentos lleguen a las familias que los necesitan, a través de organizaciones sociales.
- Sugerir recetas y menús económicos con los alimentos disponibles.

Esta versión está conectada por completo a la API del proyecto: el registro y el inicio de sesión son reales, todas las pantallas obtienen y guardan sus datos con peticiones a la API (ya no hay datos falsos en el frontend) y el sistema muestra u oculta opciones según el rol del usuario.

**Sitio publicado:** https://proyecto-nutri-cominidad.vercel.app

**API:** https://nutricom-backend.onrender.com/

**Repositorio del backend:** https://github.com/JSMki/nutricom-backend

## Integrantes

- Carolina Reyes Pitones
- Ximena Morales Piñeirua

## Tecnologías Utilizadas

- HTML
- CSS (metodología BEM, variables CSS y diseño responsive)
- JavaScript (módulos)
- Vite
- Git y GitHub
- Vercel (despliegue)
- SonarQube Cloud (análisis de calidad del código)

## Requisitos Previos

- Node.js (versión LTS)
- Git
- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Editor de código (recomendamos VS Code)

## Instalación

1. Clona este repositorio.

2. Navega a la carpeta del proyecto:
   - cd [carpeta del proyecto]

3. Instala las dependencias:
   - npm install

4. Crea el archivo `.env.local` en la raíz del proyecto (ver [Variables de entorno](#variables-de-entorno)).

5. Inicia el servidor de desarrollo:
   - npm run dev

6. Abre en el navegador la dirección que muestra la terminal (por defecto http://localhost:5173).

## Variables de entorno

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | Dirección base de la API a la que se conecta el sistema | `https://nutricom-backend.onrender.com` |

- **En local:** se define en `.env.local`. Este archivo no se sube al repositorio, porque el `.gitignore` ignora `*.local`. Como guía se incluye `.env.example`:

  ```
  VITE_API_URL=http://localhost:8080
  ```

  Usa `http://localhost:8080` si corres el backend en tu computadora, o `https://nutricom-backend.onrender.com` para usar la API publicada.

- **En Vercel:** se define en *Settings → Environment Variables*. Después de cambiarla, hay que hacer *Redeploy* para que tome el nuevo valor.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Muestra localmente la versión de producción |

## Roles y permisos

Cada usuario tiene un rol que se obtiene de la API al iniciar sesión. El rol define a qué inicio llega, qué opciones ve en el menú y a qué páginas puede entrar. Si intenta abrir una página de otro rol escribiendo la dirección, el sistema lo regresa a su inicio. Si no hay sesión, lo manda a `login.html`.

| Rol | Inicio | Qué puede hacer |
|---|---|---|
| **Beneficiario** | `home.html` | Consultar recetas y su detalle; ver recomendaciones calculadas para el número de integrantes de su familia, de la más económica a la más cara; registrar, editar y quitar sus preferencias alimentarias y sus alergias; crear solicitudes de apoyo con varios alimentos, y editarlas o eliminarlas mientras siguen pendientes |
| **Comercio** | `home-comercio.html` | Registrar productos en su inventario (la cantidad es la suma de sus lotes); registrar lotes con fechas y ver avisos de caducidad; crear donaciones con varios alimentos (o directo desde un lote), ver qué organizaciones la reclamaron y asignarla a la primera que llegó |
| **Organización** | `home-organizacion.html` | Ver las donaciones disponibles y reclamarlas; confirmar la recepción de las donaciones que le asignan; atender las solicitudes de las familias en orden de llegada; programar entregas y marcarlas como entregadas; registrar y editar familias sin cuenta |
| **Administrador** | `home-admin.html` | Aprobar o rechazar organizaciones; administrar el catálogo de alimentos y sus categorías; crear, editar y eliminar recetas con sus ingredientes |

Todos los roles pueden consultar y editar el perfil de su rol (comercio, organización o familia) en `perfil.html` y `perfil-form.html`, y cerrar sesión desde el header. Cualquier persona puede crear una cuenta en `registro.html`; las organizaciones nuevas quedan pendientes hasta que el administrador las aprueba.

### Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@a` | `123456` |
| Beneficiario | `beneficiario@a` | `123456` |
| Comercio | `comercio@a` | `123456` |
| Organización | `organizacion@a` | `123456` |

### Archivos de autenticación

| Archivo | Responsabilidad |
|---|---|
| `src/js/sesion.js` | Guarda, lee y borra la sesión (token y usuario) en `localStorage` |
| `src/js/api.js` | Todas las peticiones pasan por aquí: agrega `Authorization: Bearer <token>` y, si la API responde 401, cierra la sesión y regresa al login |
| `src/js/permisos.js` | Define qué rol puede entrar a cada página y el inicio de cada rol |
| `src/js/proteccion.js` | Inserta el header y el footer, y bloquea la página si no hay sesión o el rol no tiene permiso |
| `src/js/main.js` | Muestra el nombre y las iniciales del usuario, conecta el botón de cerrar sesión, deja en el menú solo las opciones del rol y marca la sección activa |

## Pantallas

### Públicas

| Pantalla | Archivo |
|---|---|
| Página de inicio | `index.html` |
| Inicio de sesión | `login.html` |
| Crear cuenta | `registro.html` |

### Todos los roles

| Pantalla | Archivo |
|---|---|
| Mi perfil | `perfil.html` |
| Editar mi perfil | `perfil-form.html` |

### Beneficiario

| Pantalla | Archivo |
|---|---|
| Inicio | `home.html` |
| Recetas | `recetas-cliente.html` |
| Detalle de receta | `receta-detalle-cli.html` |
| Recomendaciones | `recomendaciones-clientes.html` |
| Preferencias alimentarias | `preferencias-clientes.html` |
| Detalle de preferencia | `preferencia-detalle-cli.html` |
| Formulario de preferencia | `preferencia-form-cli.html` |
| Mis alergias | `alergias-cli.html` |
| Formulario de alergia | `alergia-form-cli.html` |
| Mis solicitudes | `solicitudes-clientes.html` |
| Detalle de solicitud | `solicitud-detalle-cli.html` |
| Formulario de solicitud | `solicitud-form-cli.html` |

### Comercio

| Pantalla | Archivo |
|---|---|
| Inicio | `home-comercio.html` |
| Inventario | `inventarios-com.html` |
| Detalle de producto | `inventario-detalle-com.html` |
| Formulario de producto | `inventario-form-com.html` |
| Alimentos por caducar (lotes) | `lotes-com.html` |
| Detalle de lote | `lote-detalle-com.html` |
| Formulario de lote | `lote-form-com.html` |
| Donaciones | `donaciones-com.html` |
| Detalle de donación | `donacion-detalle-com.html` |
| Formulario de donación | `donacion-form-com.html` |

### Organización

| Pantalla | Archivo |
|---|---|
| Inicio | `home-organizacion.html` |
| Donaciones asignadas | `donaciones-org.html` |
| Donaciones disponibles para reclamar | `donaciones-disponibles-org.html` |
| Detalle de donación (reclamar o confirmar recepción) | `donacion-detalle-org.html` |
| Entregas | `entregas-org.html` |
| Detalle de entrega (marcar como entregada) | `entrega-detalle-org.html` |
| Formulario de entrega | `entrega-form-org.html` |
| Familias | `beneficiarios-org.html` |
| Detalle de familia | `beneficiario-detalle-org.html` |
| Formulario de familia | `beneficiario-form-org.html` |
| Solicitudes (cola en orden de llegada) | `solicitudes-org.html` |
| Detalle de solicitud | `solicitud-detalle-org.html` |

### Administrador

| Pantalla | Archivo |
|---|---|
| Inicio | `home-admin.html` |
| Organizaciones | `organizaciones-admin.html` |
| Validar organización | `organizacion-detalle-admin.html` |
| Catálogo de alimentos | `alimentos-admin.html` |
| Detalle de alimento | `alimento-detalle-admin.html` |
| Formulario de alimento | `alimento-form-admin.html` |
| Categorías | `categorias-admin.html` |
| Formulario de categoría | `categoria-form-admin.html` |
| Recetas | `recetas-admin.html` |
| Detalle de receta | `receta-detalle-admin.html` |
| Formulario de receta | `receta-form-admin.html` |

## Estructura del proyecto

```
├── *.html              Páginas del sistema (en la raíz)
├── public/             Archivos estáticos (logo)
├── src/
│   ├── css/            Estilos globales y de cada pantalla
│   ├── js/             Lógica de cada pantalla, sesión, permisos y conexión a la API
│   ├── img/            Imágenes
│   └── partials/       Header y footer compartidos
├── .env.example        Ejemplo de variables de entorno
└── vite.config.js      Configuración de Vite
```

## Flujo de trabajo en Git

- `main`: versión publicada. Vercel despliega esta rama.
- `develop`: rama donde se integra el trabajo.
- Ramas de trabajo (`feature/…`, `fix/…`, `docs/…`) que salen de `develop` y regresan a `develop` por pull request, con aprobación de otro integrante.
- Commits con la convención `tipo: descripción`, por ejemplo `feat: conecta recetas a la API`.

## Características

- Registro de cuentas e inicio de sesión real con la API, con cuatro roles: beneficiario, comercio, organización y administrador.
- Todas las pantallas usan la API: listas, detalles, altas, ediciones y eliminaciones. Los nombres de los campos son los mismos que regresa la API.
- Donaciones con el flujo completo: el comercio dona, las organizaciones reclaman, el comercio asigna a la primera que llegó (cola FIFO) y la organización confirma la recepción.
- Solicitudes de apoyo atendidas en orden de llegada: al atender una, se crea su entrega.
- Inventario cuya cantidad se calcula con los lotes, y avisos de caducidad con colores (caducado, caduca pronto, pasó consumo preferente).
- Recetas con ingredientes por cantidad o en texto ("al gusto") y recomendaciones calculadas para el tamaño de cada familia.
- Mensajes cuando una lista no tiene registros, cuando un detalle no existe o cuando la API regresa un error.
- Formularios con validación antes de enviar (campos obligatorios, fechas y cantidades).
- Diseño responsive: en celular una columna y en laptop los formularios aprovechan el ancho.
- Páginas protegidas por sesión y por rol, cierre de sesión automático si el token vence, y validación de los parámetros de la URL antes de llamar a la API.

## Autores

Carolina Reyes Pitones
GitHub: linn-reyes
Email: reypit16@gmail.com

Ximena Morales Piñeirua
GitHub: ximenamoralespineirua-max
Email: ximenamoralespineirua@gmail.com