
# Pruebas del panel docente — LeoContigo

## 1. Objetivo

Verificar el funcionamiento, la seguridad, la presentación y el manejo de errores del panel docente de LeoContigo.

El panel permite que cada docente autenticado consulte sus secciones y estudiantes asignados, respetando las políticas de seguridad implementadas en Supabase mediante Row Level Security (RLS).

## 2. Entorno de pruebas

- Frontend: TypeScript, HTML y CSS.
- Herramienta de desarrollo: Vite.
- Backend: Supabase.
- Base de datos: PostgreSQL.
- Pruebas automatizadas: Vitest.
- Control de versiones: Git y GitHub.
- Rama: `feature/panel-docente`.
- Pruebas manuales: Chrome DevTools y Supabase SQL Editor.

Se utilizaron cuentas y estudiantes de prueba.

## 3. Pruebas funcionales

| ID | Caso de prueba | Resultado obtenido | Estado |
|---|---|---|---|
| PF-01 | Acceder como Docente A | Se muestra el panel docente personalizado | Aprobado |
| PF-02 | Consultar secciones del Docente A | Se muestra únicamente la sección A | Aprobado |
| PF-03 | Consultar estudiantes del Docente A | Se muestran los tres estudiantes asignados | Aprobado |
| PF-04 | Acceder como Docente B | Se muestra el panel docente personalizado | Aprobado |
| PF-05 | Consultar secciones del Docente B | Se muestra únicamente la sección B | Aprobado |
| PF-06 | Consultar estudiantes del Docente B | Se muestra únicamente el estudiante asignado | Aprobado |
| PF-07 | Verificar los contadores de secciones | Coinciden con las secciones asignadas | Aprobado |
| PF-08 | Verificar los contadores de estudiantes | Coinciden con los estudiantes asignados | Aprobado |
| PF-09 | Visualizar estudiantes agrupados por sección | Se presentan correctamente los grupos | Aprobado |

## 4. Pruebas de seguridad

Se verificaron las políticas RLS de la tabla `perfiles` mediante Supabase SQL Editor y pruebas funcionales con diferentes cuentas docentes.

| ID | Caso de prueba | Resultado | Estado |
|---|---|---|---|
| PS-01 | Consultar estudiantes como Docente A | Solo obtiene estudiantes de la sección A | Aprobado |
| PS-02 | Consultar estudiantes como Docente B | Solo obtiene estudiantes de la sección B | Aprobado |
| PS-03 | Verificar aislamiento entre docentes | No se observaron estudiantes de secciones ajenas en los casos probados | Aprobado |

La autorización se aplica en la base de datos mediante RLS y no depende exclusivamente de los filtros de la interfaz.

Estas verificaciones comprueban los escenarios evaluados, pero no constituyen una auditoría completa de seguridad.

## 5. Pruebas de manejo de errores

Se utilizó la herramienta de bloqueo de solicitudes de Chrome DevTools para simular fallos de comunicación con Supabase sin modificar el código del backend.

### PE-01. Fallo durante la verificación de sesión

**Procedimiento:**

1. Bloquear las solicitudes necesarias para consultar el perfil.
2. Recargar la aplicación.
3. Verificar el mensaje presentado.
4. Deshabilitar el bloqueo.
5. Presionar el botón Reintentar.

**Resultado obtenido:**

La aplicación informó que no pudo verificar la sesión y permitió recuperar el acceso al restablecer la comunicación.

**Estado:** Aprobado.

### PE-02. Fallo en la consulta de secciones

**Procedimiento:**

1. Bloquear las solicitudes correspondientes a la consulta de secciones.
2. Provocar nuevamente la carga del panel.
3. Verificar los mensajes de error.
4. Deshabilitar el bloqueo.
5. Presionar el botón Reintentar.

**Resultado obtenido:**

La aplicación mostró un mensaje de error y permitió recuperar las secciones y los estudiantes después de restablecer la comunicación.

**Estado:** Aprobado después de la corrección.

### PE-03. Fallo en la consulta de estudiantes

**Procedimiento:**

1. Bloquear selectivamente la solicitud de estudiantes.
2. Verificar que las secciones permanezcan disponibles.
3. Comprobar el mensaje de error del listado de estudiantes.
4. Deshabilitar el bloqueo.
5. Presionar el botón Reintentar.

**Resultado obtenido:**

Las secciones permanecieron visibles. El listado de estudiantes presentó un mensaje de error y permitió recuperar los datos sin necesidad de recargar toda la aplicación.

**Estado:** Aprobado.

## 6. Defectos identificados y corregidos

### DEF-01. Estado de carga indefinido

**Problema:**

Cuando fallaba la consulta de secciones, el apartado de estudiantes permanecía mostrando el mensaje "Cargando tus estudiantes...".

**Causa:**

La consulta de estudiantes dependía de la disponibilidad de las secciones y no se actualizaba correctamente su estado cuando fallaba dicha dependencia.

**Solución:**

Se implementó un mensaje específico para informar que los estudiantes no podían cargarse debido al fallo de las secciones.

También se conservó la posibilidad de reintentar la operación.

**Commit:**

`17bd78e fix(docentes): corregir estados de carga ante fallos de secciones`

**Estado:** Corregido y verificado manualmente.

### DEF-02. Separación visual del botón Reintentar

**Problema:**

El botón Reintentar del listado de estudiantes aparecía demasiado cerca del mensaje de error.

**Solución:**

Se ajustaron los estilos CSS para mejorar la separación visual y mantener una presentación consistente.

**Commit:**

`0ca9b3c fix(docentes): mejorar separacion visual del boton reintentar`

**Estado:** Corregido y verificado en ambos apartados.

## 7. Pruebas automatizadas

Comando utilizado:

```bash
npm test
```

| Archivo de pruebas | Pruebas aprobadas |
|---|---:|
| esRespuestaCorrecta.test.ts | 2 |
| calcularPuntaje.test.ts | 5 |
| obtenerResultado.test.ts | 8 |
| identificadorEstudiante.test.ts | 10 |
| servicioAutenticacion.test.ts | 21 |
| servicioDocente.test.ts | 17 |
| **Total** | **63** |

Resultados:

- Archivos aprobados: 6 de 6.
- Pruebas aprobadas: 63 de 63.
- Pruebas fallidas: 0.
- Porcentaje de éxito de la suite: 100 %.

Las pruebas del servicio docente utilizan mocks para simular las respuestas de Supabase y verificar el comportamiento de las consultas.

Las pruebas automatizadas del servicio se complementaron con pruebas manuales de integración, autorización e interfaz.

## 8. Compilación de producción

Comando utilizado:

```bash
npm run build
```

Resultados de la última compilación verificada:

- Compilación de TypeScript exitosa.
- Generación de archivos de producción exitosa.
- Módulos transformados: 69.
- Tiempo de compilación observado: 542 ms.
- Errores de compilación: 0.

El tiempo registrado corresponde al entorno local de desarrollo y no representa una medición del rendimiento en producción.

## 9. Principios de Ingeniería de Software aplicados

### Separación de responsabilidades

Se separó la consulta de datos, la definición de tipos y la presentación de la interfaz en archivos independientes.

- `servicioDocente.ts`: consultas a Supabase.
- `seccionDocente.ts`: definición del modelo de sección.
- `estudianteDocente.ts`: definición del modelo de estudiante.
- `pantallaDocente.ts`: presentación y coordinación del panel.
- `listaEstudiantesDocente.ts`: presentación del listado de estudiantes.
- `pantallaDocente.css`: estilos visuales.

### Responsabilidad única (SRP)

Se extrajo la presentación del listado de estudiantes a un módulo independiente para reducir las responsabilidades de la pantalla docente.

### KISS (Keep It Simple, Stupid)

Se utilizaron funciones específicas y una estructura modular sin introducir patrones o dependencias innecesarias.

### DRY (Don't Repeat Yourself)

Se reutilizaron estilos y funciones para mantener la consistencia visual y reducir duplicaciones innecesarias.

### Principio de mínimo privilegio

Se consultaron únicamente los campos necesarios y se utilizaron las políticas RLS para restringir el acceso a los datos autorizados.

### Manejo controlado de errores

Se implementaron mensajes comprensibles y mecanismos de reintento para evitar que los fallos de comunicación dejaran la interfaz en estados indefinidos.

### Prevención de regresiones

Se ejecutaron las pruebas automatizadas y la compilación después de implementar las funcionalidades y las correcciones.

## 10. Historial de implementación

| Commit | Descripción |
|---|---|
| `5167c9e` | Implementar consulta de secciones asignadas |
| `3e23e2b` | Integrar panel docente con secciones asignadas |
| `8bd2e07` | Implementar consulta de estudiantes asignados |
| `3609610` | Integrar listado de estudiantes en panel docente |
| `17bd78e` | Corregir estados de carga ante fallos de secciones |
| `0ca9b3c` | Mejorar separación visual del botón Reintentar |

## 11. Verificaciones pendientes

- Pruebas de estrés y concurrencia.
- Verificación específica de los contadores durante fallos de comunicación.
- Ampliación de pruebas automatizadas de la interfaz.
- Evaluación del rendimiento en producción.
- Verificación de integración continua de esta rama.

## 12. Funcionalidades pendientes

- Registro de estudiantes desde el panel docente.
- Consulta del progreso lector.
- Estadísticas de rendimiento académico.

Estas funcionalidades permanecen pendientes de implementación y no forman parte del alcance funcional de esta entrega.

## 13. Declaración de uso de inteligencia artificial

Se utilizó ChatGPT como herramienta de apoyo para comprender conceptos de Ingeniería de Software, diseñar la interfaz, revisar código, proponer pruebas, identificar defectos y preparar documentación.

La implementación, ejecución de comandos, configuración de Supabase, pruebas manuales y verificación de los resultados fueron realizadas por la desarrolladora.

Las propuestas generadas con inteligencia artificial fueron revisadas y verificadas durante el proceso de desarrollo.

## 14. Conclusión

El panel docente permite consultar las secciones y estudiantes asignados a cada docente utilizando datos reales del backend.

Durante el desarrollo se verificó el aislamiento de datos entre las cuentas docentes de prueba, se identificaron y corrigieron defectos de interfaz y se comprobó la recuperación ante fallos de comunicación.

Las 63 pruebas automatizadas finalizaron exitosamente y la compilación de producción se completó sin errores.

Los resultados obtenidos permiten continuar con las siguientes funcionalidades del panel docente, manteniendo un proceso incremental de desarrollo, pruebas y control de versiones.
