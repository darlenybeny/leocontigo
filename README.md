# LeoContigo 📚

**Pequeños lectores, grandes aventuras.**

Plataforma web educativa para fortalecer la comprensión lectora de estudiantes de tercer grado mediante historias interactivas, desafíos educativos y seguimiento del aprendizaje.

## 🌐 Plataforma en producción

LeoContigo se encuentra desplegado en Vercel y cuenta con una base de datos real en Supabase.

| Recurso | Enlace |
|---|---|
| Plataforma principal | https://leocontigo.vercel.app/ |
| Acceso docente | https://leocontigo.vercel.app/login |
| Acceso estudiante | https://leocontigo.vercel.app/login?rol=estudiante |
| Portal administrativo protegido | https://leocontigo.vercel.app/admin |
| Lectura de demostración | https://leocontigo.vercel.app/demo |
| API Healthcheck | https://leocontigo.vercel.app/api/health |
| Verificación de autoría | https://leocontigo.vercel.app/verificacion.txt |

## Cliente real

Centro de Educación Básica Nueva Honduras, ubicado en el barrio Palermo de Puerto Cortés, Honduras.

Representante institucional: Josselin Pineda, directora del centro educativo.

Población objetivo: estudiantes de tercer grado, secciones A y B.

## Problema

LeoContigo busca reforzar las habilidades de comprensión lectora mediante una herramienta digital complementaria que permita a los estudiantes practicar tanto en la escuela como desde sus hogares, facilitando a los docentes el seguimiento de su aprendizaje.

## Objetivo

Proporcionar una plataforma educativa que permita realizar actividades de lectura, evaluar la comprensión y facilitar el seguimiento del progreso académico mediante una experiencia interactiva, accesible y amigable.

## Funcionalidades implementadas

### Portal del estudiante

- Autenticación mediante cuentas individuales.
- Biblioteca de lecturas educativas.
- Desafíos de comprensión lectora.
- Evaluación de respuestas desde el backend.
- Sistema de estrellas y puntuaciones.
- Registro persistente del progreso académico.

### Portal docente

- Autenticación de docentes.
- Consulta de secciones asignadas.
- Registro de estudiantes.
- Seguimiento individual del aprendizaje.
- Indicadores de participación y comprensión lectora.

### Portal administrativo

- Panel general de indicadores.
- Gestión de docentes.
- Gestión de secciones.
- Asignación de docentes a secciones.
- Creación y edición de lecturas y preguntas.
- Publicación y retiro de contenido educativo.

### Funcionalidades públicas

- Página de bienvenida.
- Lectura interactiva de demostración.
- Accesos diferenciados por tipo de usuario.
- Página 404 personalizada.
- Instalación como aplicación web progresiva.

## Tecnologías utilizadas

| Tecnología | Propósito |
|---|---|
| HTML5 | Estructura de la interfaz |
| CSS3 | Diseño visual y responsive |
| TypeScript | Lógica de la aplicación |
| Vite | Desarrollo y compilación |
| Supabase Auth | Autenticación |
| PostgreSQL | Persistencia de datos |
| Supabase Edge Functions | Operaciones protegidas del backend |
| Vitest | Pruebas automatizadas del frontend |
| Deno | Ejecución y pruebas de Edge Functions |
| Git y GitHub | Control de versiones |
| GitHub Actions | Integración continua |
| Vercel | Despliegue en producción |

## Arquitectura

LeoContigo utiliza una arquitectura cliente-servidor con un frontend modular y servicios backend proporcionados por Supabase.

Se aplican principios de separación de responsabilidades, código limpio, SOLID y control de acceso basado en roles.

La arquitectura busca mantener un equilibrio entre seguridad, mantenibilidad, simplicidad y rendimiento, evitando incorporar complejidad innecesaria para el alcance actual del proyecto.

Documentación:

- [Arquitectura y diagramas C4](docs/arquitectura.md)
- [ADR-001: Persistencia de datos](docs/adr/ADR-001-persistencia.md)
- [ADR-002: Seguridad](docs/adr/ADR-002-seguridad.md)

## Instalación y ejecución local

### Requisitos

- Node.js 24 LTS.
- npm.
- Git.
- Deno, para ejecutar las pruebas del backend.

### Clonar el repositorio

```bash
git clone https://github.com/darlenybeny/leocontigo.git
cd leocontigo
npm ci
```

### Configurar variables de entorno

Crear un archivo `.env.local` utilizando `.env.example` como referencia.

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Completar las variables con la URL y la clave pública del proyecto Supabase correspondiente.

No deben incorporarse claves administrativas ni secretos del backend al frontend o al repositorio.

### Iniciar el entorno de desarrollo

```bash
npm run dev
```

### Compilar para producción

```bash
npm run build
```

### Visualizar la compilación localmente

```bash
npm run preview
```

## Pruebas automatizadas

El proyecto cuenta con pruebas automatizadas para validar la lógica de negocio, autenticación, navegación, servicios, evaluación de desafíos y operaciones del backend.

Resultados registrados al 6 de diciembre de 2026:

| Suite | Pruebas aprobadas |
|---|---:|
| Frontend con Vitest | 330 |
| Backend: registro de estudiantes | 32 |
| Backend: registro de docentes | 45 |
| **Total** | **407** |

Ejecutar las pruebas del frontend:

```bash
npm test
```

Ejecutar las pruebas del backend:

```bash
npm run test:backend
```

## Integración continua y despliegue

GitHub Actions ejecuta las pruebas automatizadas y la compilación del proyecto como parte del flujo de integración continua.

El desarrollo utiliza ramas independientes, Conventional Commits y Pull Requests antes de integrar cambios en la rama principal.

Vercel permite desplegar la aplicación desde el repositorio de GitHub y mantener disponible la versión de producción mediante HTTPS.

## Seguridad

- Autenticación mediante Supabase Auth.
- Control de acceso basado en roles.
- Políticas Row Level Security (RLS).
- Protección de rutas privadas.
- Validación de operaciones sensibles en el backend.
- Evaluación de respuestas desde la base de datos.
- Variables de entorno excluidas del control de versiones cuando contienen configuración local o secretos.
- Cabeceras HTTP de seguridad.
- Comunicación mediante HTTPS.

## Aplicación web progresiva (PWA)

LeoContigo puede instalarse como una aplicación independiente desde navegadores compatibles.

Incluye:

- Web App Manifest.
- Iconos de instalación.
- Service Worker.
- Pantalla personalizada sin conexión.
- Recuperación de la navegación al restablecer internet.

Por seguridad y consistencia de los datos, las evaluaciones académicas requieren conexión a internet. El Service Worker no almacena información académica privada ni respuestas de la API.

## Validaciones en producción

- Dominio público HTTPS.
- Respuesta HTTP 200.
- Tiempo de respuesta HTTP registrado: 0.224 segundos.
- API Healthcheck con respuesta JSON.
- Página personalizada con estado HTTP 404.
- Cabeceras de seguridad verificadas.
- Autenticación de los tres roles.
- Recuperación de datos persistentes desde Supabase.
- Instalación de la PWA.
- Funcionamiento de la pantalla offline y recuperación de la conexión.

## Estado del proyecto

Versión funcional desplegada en producción, con autenticación real, persistencia de datos, tres portales diferenciados, pruebas automatizadas e integración continua.

Actualmente se realizan las validaciones finales y la preparación de las evidencias académicas.

## Verificación de propiedad

Código de verificación del Capstone:

**LEARN-CAP-01FB0891**

El código también se encuentra publicado en los metadatos del sitio y en:

https://leocontigo.vercel.app/verificacion.txt

## Uso de inteligencia artificial

Se utiliza inteligencia artificial como herramienta de apoyo para la planificación, aprendizaje de conceptos, revisión de código, implementación, depuración y documentación.

Las decisiones técnicas, los cambios realizados y las comprobaciones funcionales son revisados por la desarrolladora. El proceso de desarrollo queda registrado mediante commits, pruebas y Pull Requests.

## Proyecto académico

Ingeniería de Software II — Proyecto final.

CEUTEC / UNITEC.

Desarrolladora: Darleny Abigail Gómez Bulnes.

**LeoContigo — Juntos formamos grandes lectores.** 💜