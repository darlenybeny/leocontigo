# Arquitectura de software — LeoContigo

## 1. Introducción

LeoContigo es una plataforma educativa orientada al fortalecimiento de la comprensión lectora de estudiantes de educación primaria, desarrollada inicialmente para el Centro de Educación Básica Nueva Honduras, en Puerto Cortés, Honduras.

El alcance inicial está dirigido a estudiantes de tercer grado y contempla tres roles principales: estudiante, docente y administrador.

La arquitectura busca equilibrar la seguridad, mantenibilidad, facilidad de uso, costo operativo y tiempo de desarrollo.

## 2. Estilo arquitectónico

LeoContigo utiliza una arquitectura cliente-servidor con un frontend modular y servicios de backend gestionados mediante Supabase (Backend as a Service).

El frontend se organiza mediante separación de responsabilidades, diferenciando la presentación, los servicios de aplicación, los modelos de datos, la lógica de evaluación y la infraestructura.

No se implementó una arquitectura de microservicios independientes, debido a que la complejidad adicional no se justifica para el alcance actual del MVP.

## 3. Modelo C4 — Nivel 1: Contexto del sistema

El siguiente diagrama representa la interacción entre los usuarios, LeoContigo y su proveedor de servicios de backend.

```mermaid
C4Context
    title Diagrama de contexto de LeoContigo

    Person(visitante, "Visitante", "Conoce la plataforma y accede a la demostración pública.")
    Person(estudiante, "Estudiante", "Realiza lecturas, resuelve desafíos y consulta su progreso.")
    Person(docente, "Docente", "Registra estudiantes y supervisa su rendimiento académico.")
    Person(admin, "Administrador", "Gestiona docentes, secciones, asignaciones y contenido educativo.")

    System(leocontigo, "LeoContigo", "Plataforma web de comprensión lectora.")

    System_Ext(supabase, "Supabase", "Proveedor gestionado de autenticación, persistencia y ejecución de funciones.")

    Rel(visitante, leocontigo, "Explora")
    Rel(estudiante, leocontigo, "Aprende y practica")
    Rel(docente, leocontigo, "Supervisa el aprendizaje")
    Rel(admin, leocontigo, "Administra recursos")
    Rel(leocontigo, supabase, "Autentica usuarios y gestiona datos", "HTTPS")
```

## 4. Modelo C4 — Nivel 2: Contenedores

Este nivel presenta las principales unidades de ejecución y almacenamiento que permiten el funcionamiento de LeoContigo.

```mermaid
C4Container
    title Diagrama de contenedores de LeoContigo

    Person(estudiante, "Estudiante")
    Person(docente, "Docente")
    Person(admin, "Administrador")

    System_Boundary(sistema, "LeoContigo") {
        Container(web, "Aplicación web", "HTML5, CSS3, TypeScript y Vite", "Presenta las interfaces y ejecuta la lógica de interacción.")
    }

    System_Boundary(backend, "Backend gestionado en Supabase") {
        Container(auth, "Supabase Auth", "Servicio de autenticación", "Gestiona identidades, credenciales y sesiones.")
        Container(api, "API de datos", "PostgREST", "Expone operaciones autorizadas sobre la base de datos.")
        Container(funciones, "Edge Functions", "Deno y TypeScript", "Ejecuta el registro seguro de docentes y estudiantes.")
        ContainerDb(db, "Base de datos", "PostgreSQL", "Almacena perfiles, secciones, asignaciones, lecturas, preguntas e intentos. Aplica RLS y funciones RPC.")
    }

    Rel(estudiante, web, "Utiliza", "HTTPS en producción")
    Rel(docente, web, "Utiliza", "HTTPS en producción")
    Rel(admin, web, "Utiliza", "HTTPS en producción")

    Rel(web, auth, "Autenticación y sesiones", "HTTPS")
    Rel(web, api, "Consultas y llamadas RPC", "HTTPS")
    Rel(web, funciones, "Registro autorizado de usuarios", "HTTPS")
    Rel(api, db, "Consulta y ejecuta operaciones autorizadas", "SQL")
    Rel(funciones, auth, "Crea cuentas mediante API administrativa")
    Rel(funciones, api, "Consulta permisos y registra perfiles", "HTTPS")
```

En el modelo C4, un contenedor representa una unidad de ejecución o almacenamiento. No implica necesariamente el uso de Docker.

## 5. Organización interna del frontend

```mermaid
flowchart TD
    A["Presentación: src/interfaz"]
    B["Servicios de aplicación"]
    C["Modelos y lógica de dominio"]
    D["Infraestructura: cliente Supabase"]
    E["Backend gestionado"]

    A --> B
    A --> C
    B --> C
    B --> D
    D --> E
```

### Responsabilidades

| Directorio | Responsabilidad |
| --- | --- |
| src/interfaz | Presentación, formularios, navegación e interacción con los usuarios. |
| src/autenticacion | Inicio de sesión, recuperación de sesiones y gestión de perfiles. |
| src/estudiantes | Consulta de lecturas, desafíos y progreso estudiantil. |
| src/docentes | Registro de estudiantes y seguimiento académico. |
| src/administracion | Gestión administrativa de los recursos educativos. |
| src/evaluacion | Lógica de evaluación y cálculo de resultados. |
| src/lecturas | Modelos y estructuras del contenido educativo. |
| src/infraestructura | Configuración y acceso al cliente Supabase. |
| supabase/functions | Funciones de backend ejecutadas mediante Deno. |
| supabase/migrations | Evolución versionada del modelo de datos y sus políticas de seguridad. |

Esta organización aplica separación de responsabilidades sin introducir capas o abstracciones innecesarias para el alcance del proyecto.

No se afirma que la implementación corresponda estrictamente a Clean Architecture, ya que los servicios de aplicación utilizan directamente el cliente de Supabase.

## 6. Tecnologías utilizadas

| Tecnología | Propósito |
| --- | --- |
| HTML5 | Estructura de las interfaces. |
| CSS3 | Diseño visual y adaptación a diferentes pantallas. |
| TypeScript | Tipado estático y lógica de aplicación. |
| Vite | Entorno de desarrollo y compilación. |
| Supabase | Servicios gestionados de backend. |
| PostgreSQL | Persistencia relacional e integridad de datos. |
| Supabase Auth | Autenticación y gestión de sesiones. |
| Row Level Security | Autorización a nivel de registros. |
| RPC | Ejecución de operaciones sensibles en PostgreSQL. |
| Edge Functions | Registro autorizado de usuarios. |
| Deno | Ejecución y pruebas de las Edge Functions. |
| Vitest | Pruebas automatizadas de la aplicación. |
| Git y GitHub | Control de versiones y colaboración. |
| GitHub Actions | Integración continua. |

## 7. Modelo de persistencia

La base de datos utiliza seis entidades principales:

- perfiles
- secciones
- docentes_secciones
- lecturas
- preguntas
- intentos

```mermaid
erDiagram
    SECCIONES o|--o{ PERFILES : pertenece
    PERFILES ||--o{ DOCENTES_SECCIONES : asignacion
    SECCIONES ||--o{ DOCENTES_SECCIONES : contiene
    LECTURAS ||--o{ PREGUNTAS : contiene
    PERFILES ||--o{ INTENTOS : realiza
    LECTURAS ||--o{ INTENTOS : registra
```

Se utilizan claves primarias, claves foráneas, restricciones de unicidad, restricciones CHECK y políticas de acceso para preservar la integridad de los datos.

Las modificaciones estructurales se mantienen mediante migraciones SQL versionadas en el repositorio.

## 8. Seguridad y control de acceso

La autenticación y la autorización son responsabilidades diferentes.

Supabase Auth permite verificar la identidad del usuario, mientras que las políticas RLS y las funciones del backend determinan las operaciones que puede realizar.

| Rol | Permisos principales |
| --- | --- |
| Visitante | Acceso a la interfaz y demostración pública. |
| Estudiante | Lecturas publicadas de su grado, desafíos y progreso propio. |
| Docente | Registro y seguimiento de estudiantes de sus secciones autorizadas. |
| Administrador | Gestión de docentes, secciones, asignaciones y contenido educativo. |

Las restricciones no dependen únicamente de ocultar botones en la interfaz.

Se aplican controles adicionales:

- Validación de sesiones y perfiles activos.
- Principio de mínimo privilegio.
- Políticas RLS.
- Restricciones de acceso a las respuestas correctas.
- Validación de entradas en frontend y backend.
- Operaciones administrativas mediante RPC.
- Evaluación de desafíos en el servidor.
- Protección de credenciales administrativas.
- Exclusión de archivos de entorno mediante .gitignore.
- Transacciones y bloqueos para proteger la integridad del historial académico.

## 9. Flujo de evaluación de un desafío

```mermaid
sequenceDiagram
    actor E as Estudiante
    participant W as Aplicación web
    participant A as API Supabase
    participant DB as PostgreSQL

    E->>W: Selecciona una lectura
    W->>A: Solicita lectura y preguntas autorizadas
    A->>DB: Consulta aplicando RLS
    DB-->>A: Contenido permitido
    A-->>W: Lectura y opciones
    E->>W: Completa el desafío
    W->>A: RPC evaluar_desafio
    A->>DB: Valida permisos y respuestas
    DB->>DB: Calcula resultado y registra intento
    DB-->>A: Resultado de evaluación
    A-->>W: Puntaje, porcentaje y estrellas
    W-->>E: Presenta los resultados
```

Las respuestas correctas de los desafíos privados no se entregan al estudiante durante la evaluación.

## 10. Atributos de calidad

| Atributo | Estrategia aplicada |
| --- | --- |
| Seguridad | Autorización por roles, RLS y validación de operaciones sensibles. |
| Mantenibilidad | Modularidad, tipado estático y separación de responsabilidades. |
| Testabilidad | Pruebas automatizadas, comprobaciones SQL y pruebas funcionales. |
| Usabilidad | Interfaces diferenciadas según el rol y diseño orientado a niños. |
| Integridad | Restricciones relacionales, transacciones y protección del historial. |
| Portabilidad | Código versionado, dependencias declaradas y migraciones SQL. |
| Rendimiento | Consultas con campos específicos e índices para operaciones relevantes. |

La escalabilidad y el rendimiento bajo cargas elevadas requieren pruebas adicionales para establecer límites medibles.

## 11. Integración continua

GitHub Actions permite verificar automáticamente los cambios del proyecto.

```mermaid
flowchart LR
    A[Push o Pull Request] --> B[Instalar dependencias]
    B --> C[Pruebas Vitest]
    C --> D[Pruebas Deno]
    D --> E[Verificaciones estáticas]
    E --> F[Compilación de producción]
```

Al finalizar la integración del panel administrativo se verificaron localmente:

- 304 pruebas automatizadas de frontend.
- 32 pruebas de backend para registro de estudiantes.
- 45 pruebas de backend para registro de docentes.
- 381 pruebas automatizadas aprobadas en total.
- 70 comprobaciones SQL administrativas aprobadas.
- Compilación de producción exitosa.

El pipeline del Pull Request #14 también fue aprobado.

## 12. Decisiones arquitectónicas

Las principales decisiones se documentan mediante Architecture Decision Records (ADR):

- [ADR-001: Persistencia gestionada](adr/ADR-001-persistencia.md).
- [ADR-002: Seguridad y autorización](adr/ADR-002-seguridad.md).

Estos documentos explican el contexto, la decisión adoptada y sus consecuencias, incluyendo los compromisos arquitectónicos asumidos.

## 13. Limitaciones y evolución futura

La arquitectura actual responde al alcance funcional del MVP.

Se identifican las siguientes oportunidades de evolución:

- Ejecutar pruebas de carga, estrés y concurrencia.
- Medir el rendimiento bajo diferentes cantidades de usuarios.
- Evaluar estrategias de caché y optimización.
- Fortalecer el monitoreo y la observabilidad.
- Incorporar mecanismos adicionales de protección contra abuso.
- Evaluar la portabilidad de los servicios específicos de Supabase.
- Revisar pedagógicamente el contenido educativo antes de su utilización institucional.

No se afirma que el sistema haya sido validado para cargas masivas ni que cuente con una auditoría externa de seguridad.

## 14. Conclusión

La arquitectura de LeoContigo prioriza la simplicidad, seguridad y mantenibilidad, considerando las necesidades reales del centro educativo y los recursos disponibles para el desarrollo.

Las decisiones arquitectónicas permiten ofrecer una plataforma funcional con persistencia real, autorización por roles y seguimiento académico, evitando introducir complejidad que no resulte necesaria para el alcance actual.
