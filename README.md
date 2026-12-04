# NutriComunidad

Plataforma web que conecta comercios, organizaciones sociales y familias para aprovechar los alimentos que aún pueden consumirse y promover una alimentación saludable.

## Descripción

En muchas comunidades hay familias con dificultades para acceder a alimentos saludables, mientras que mercados, tiendas y restaurantes desechan cada día productos que todavía son aptos para el consumo. Además, algunas personas no saben si su alimentación cubre sus necesidades ni qué pueden comer de acuerdo con su presupuesto.

NutriComunidad busca:
- Reducir el desperdicio de alimentos en comercios y mercados.
- Facilitar que los alimentos lleguen a las familias que los necesitan, a través de organizaciones sociales.
- Sugerir recetas y menús económicos con los alimentos disponibles.

Esta versión se conecta a una API: el inicio de sesión es real, cada página obtiene sus datos con peticiones a la API y el sistema muestra u oculta opciones según el rol del usuario.

**Sitio publicado:** https://proyecto-nutri-cominidad.vercel.app

**API:** https://fakeapi-l9ei.onrender.com (API temporal proporcionada en clase)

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
| `VITE_API_URL` | Dirección base de la API a la que se conecta el sistema | `https://fakeapi-l9ei.onrender.com` |

- **En local:** se define en `.env.local`. Este archivo no se sube al repositorio, porque el `.gitignore` ignora `*.local`. Como guía se incluye `.env.example`:

  ```
  VITE_API_URL=http://localhost:8080
  ```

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
| **Beneficiario** | `home.html` | Consultar recetas económicas y su detalle; ver recomendaciones de menús ordenadas por costo; registrar y editar sus preferencias alimentarias; registrar, editar y eliminar sus alergias; crear solicitudes de apoyo alimentario y consultar su estado |
| **Comercio** | `home-comercio.html` | Registrar y editar los productos de su inventario; registrar lotes de alimentos por caducar; crear donaciones a partir de sus lotes y consultarlas |
| **Organización** | `home-organizacion.html` | Consultar las donaciones recibidas y confirmar su recepción; registrar y consultar entregas; registrar y editar a las familias beneficiarias; crear y consultar sus solicitudes |
| **Administrador** | `home-admin.html` | Consultar y validar (aprobar o rechazar) organizaciones; administrar el catálogo de alimentos y sus categorías; crear y editar recetas con sus ingredientes |

Todos los roles pueden consultar y editar su perfil (`perfil.html`, `perfil-form.html`) y cerrar sesión desde el header.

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

### Todos los roles

| Pantalla | Archivo |
|---|---|
| Mi perfil | `perfil.html` |
| Editar mis datos | `perfil-form.html` |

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
| Donaciones recibidas | `donaciones-org.html` |
| Detalle de donación recibida | `donacion-detalle-org.html` |
| Entregas | `entregas-org.html` |
| Detalle de entrega | `entrega-detalle-org.html` |
| Formulario de entrega | `entrega-form-org.html` |
| Beneficiarios | `beneficiarios-org.html` |
| Detalle de beneficiario | `beneficiario-detalle-org.html` |
| Formulario de familia | `beneficiario-form-org.html` |
| Mis solicitudes | `solicitudes-org.html` |
| Detalle de solicitud | `solicitud-detalle-org.html` |
| Formulario de solicitud | `solicitud-form-org.html` |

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

- Inicio de sesión real con la API y cuatro tipos de acceso: beneficiario, comercio, organización y administrador.
- Módulos del usuario: recetas, recomendaciones, solicitudes de apoyo y preferencias alimentarias.
- Recetas económicas con sus ingredientes.
- Recomendaciones de menús ordenadas de la más económica a la más cara.
- Solicitudes de apoyo alimentario con su estado y prioridad.
- Preferencias y alergias declaradas de forma voluntaria.
- Mensajes cuando una lista no tiene registros o cuando un detalle no existe.
- Formularios con validación de campos.
- Diseño responsive para computadora y celular.
- Páginas protegidas por sesión y por rol, y cierre de sesión automático si el token vence.
- Mensajes con el error que regresa la API cuando algo falla.

## Autores

Carolina Reyes Pitones
GitHub: linn-reyes
Email: reypit16@gmail.com

Ximena Morales Piñeirua
GitHub: ximenamoralespineirua-max
Email: ximenamoralespineirua@gmail.com