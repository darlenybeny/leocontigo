# Pruebas y evidencias del panel del estudiante

**Proyecto:** LeoContigo  
**Fecha:** 4 de diciembre de 2026  
**Rama:** `feature/panel-estudiante`

## 1. Objetivo

Verificar el funcionamiento del módulo del estudiante, desde el acceso a las lecturas hasta la evaluación de los desafíos, el almacenamiento de resultados y la visualización del progreso lector.

## 2. Funcionalidades implementadas

- Panel privado con saludo personalizado.
- Consulta de lecturas publicadas desde Supabase.
- Consulta de preguntas de comprensión lectora.
- Separación de la demostración pública y la evaluación privada.
- Evaluación de respuestas mediante una RPC en PostgreSQL.
- Almacenamiento de intentos individuales.
- Presentación de puntajes, porcentajes y estrellas.
- Cálculo del progreso utilizando el mejor intento de cada lectura.
- Manejo de estados de carga y errores.
- Integración de Lumi como mascota oficial del panel.

## 3. Pruebas automatizadas

Se ejecutaron las pruebas unitarias mediante Vitest.

| Archivo de pruebas | Pruebas | Resultado |
|---|---:|---|
| identificadorEstudiante.test.ts | 10 | Aprobadas |
| servicioAutenticacion.test.ts | 21 | Aprobadas |
| servicioDocente.test.ts | 17 | Aprobadas |
| servicioRegistroEstudiante.test.ts | 8 | Aprobadas |
| adaptarLecturaEstudiante.test.ts | 6 | Aprobadas |
| servicioEstudiante.test.ts | 39 | Aprobadas |
| progresoEstudiante.test.ts | 8 | Aprobadas |
| calcularPuntaje.test.ts | 5 | Aprobadas |
| esRespuestaCorrecta.test.ts | 2 | Aprobadas |
| obtenerResultado.test.ts | 8 | Aprobadas |
| **Total** | **124** | **Aprobadas** |

### Comandos utilizados

- `npm test`
- `npm run build`

### Resultado final

- Archivos de pruebas: 10 de 10 aprobados.
- Pruebas unitarias: 124 de 124 aprobadas.
- Tiempo de ejecución: 599 ms.
- Compilación de producción: exitosa.
- Tiempo de compilación de Vite: 327 ms.

Las pruebas del servicio utilizan mocks de Supabase para verificar su comportamiento sin modificar la base de datos real.

## 4. Pruebas de seguridad de la evaluación

Se realizaron verificaciones directamente en PostgreSQL utilizando identidades de prueba y transacciones con rollback.

| Escenario | Resultado observado | Estado |
|---|---|---|
| Todas las respuestas correctas | 100% y 3 estrellas | Aprobado |
| Dos respuestas correctas de tres | 67% y 2 estrellas | Aprobado |
| Respuestas incompletas | Solicitud rechazada | Aprobado |
| Opción de respuesta inválida | Solicitud rechazada | Aprobado |
| Lectura de otro grado | Acceso denegado | Aprobado |
| Docente intentando evaluar un desafío | Acceso denegado | Aprobado |
| Usuario anónimo ejecutando la RPC | Permiso denegado | Aprobado |
| Estudiante intentando insertar directamente una calificación | Permiso denegado | Aprobado |

La función `evaluar_desafio` obtiene la identidad del estudiante mediante su sesión autenticada. El cliente no proporciona el puntaje, porcentaje ni estrellas.

Las respuestas correctas permanecen protegidas mediante permisos de columnas en PostgreSQL.

Estas verificaciones comprueban los escenarios descritos, pero no constituyen una auditoría completa de seguridad.

## 5. Pruebas de integración

Se utilizó la cuenta ficticia del estudiante Luis Turcios y la lectura de prueba «El pequeño colibrí».

### Resultados almacenados

| Intento | Respuestas correctas | Porcentaje | Estrellas |
|---|---:|---:|---:|
| Primero | 3/3 | 100% | 3 |
| Segundo | 1/3 | 33% | 1 |

Se comprobó mediante una consulta SQL que ambos intentos quedaron registrados en la tabla `intentos` de Supabase.

Cada intento posee un identificador independiente, una fecha de finalización y una asociación con el estudiante y la lectura correspondiente.

### Verificación del progreso

| Indicador | Resultado esperado | Resultado observado |
|---|---:|---:|
| Estrellas acumuladas | 3 | 3 |
| Lecturas completadas | 1 | 1 |
| Comprensión lectora | 100% | 100% |

El sistema conserva el mejor resultado de cada lectura para calcular el progreso, evitando que la repetición de una aventura incremente artificialmente la cantidad de estrellas.

### Verificaciones manuales adicionales

- Persistencia del progreso después de recargar la página.
- Conservación del mejor resultado después de repetir una lectura.
- Visualización del progreso inicial de un estudiante sin intentos.
- Funcionamiento independiente de la demostración pública.

Las verificaciones anteriores fueron reportadas como satisfactorias durante las pruebas manuales.

## 6. Incidencias detectadas y corregidas

### El progreso permanecía en estado de carga

**Síntoma:** los indicadores mostraban guiones y el mensaje «Cargando tu progreso lector...» indefinidamente.

**Causa:** la función `cargarProgreso()` no se ejecutaba al inicializar el panel del estudiante.

**Solución:** se incorporó la llamada a `cargarProgreso()` durante la inicialización del panel y se corrigió el evento del botón de reintentar.

**Resultado:** los indicadores comenzaron a mostrar correctamente los datos almacenados en Supabase.

**Aprendizaje:** las pruebas unitarias no garantizan por sí solas el funcionamiento de la integración entre la lógica y la interfaz.

### Inconsistencia de la identidad visual

**Síntoma:** el panel del estudiante utilizaba una mascota SVG provisional diferente de Lumi.

**Solución:** se reutilizó la imagen original `mascota-saludo.png`, ajustando su tamaño, animación y estilos responsivos.

**Resultado:** se unificó la identidad visual del panel sin modificar la lógica de negocio.

## 7. Principios de Ingeniería de Software aplicados

| Principio | Aplicación |
|---|---|
| SRP | Separación de la evaluación, consulta de datos, cálculo del progreso y presentación. |
| DRY | Reutilización de las pantallas de lectura, desafío y resultados. |
| KISS | Implementación sencilla sin dependencias innecesarias. |
| YAGNI | Se posponen funcionalidades que no son indispensables para el MVP. |
| Separation of Concerns | Separación de la lógica de negocio, infraestructura y presentación. |
| Single Source of Truth | PostgreSQL es la fuente oficial de las calificaciones. |
| Least Privilege | Acceso restringido a datos mediante permisos y políticas RLS. |
| Defensive Programming | Validación de respuestas del servidor y manejo de errores. |
| Testability | Funciones independientes que pueden probarse mediante pruebas unitarias. |
| Graceful Degradation | Un fallo en la consulta del progreso no impide necesariamente consultar las aventuras. |

## 8. Evidencias visuales

Las capturas obtenidas durante el desarrollo muestran:

- Evaluación con tres estrellas y 100%.
- Evaluación con una estrella y 33%.
- Indicadores reales del progreso del estudiante.
- Diseño final del panel utilizando la mascota original Lumi.

## 9. Limitaciones y mejoras futuras

- Implementar idempotencia para prevenir intentos duplicados ante fallos de comunicación.
- Incorporar paginación o agregación en el backend para grandes cantidades de intentos.
- Agregar pruebas automatizadas de la interfaz y del flujo completo.
- Definir reglas de desbloqueo de niveles.
- Ampliar las verificaciones de seguridad.
- Completar la verificación visual en dispositivos móviles.

Estas mejoras se mantienen pendientes para evitar ampliar innecesariamente el alcance del MVP.

## 10. Declaración del uso de inteligencia artificial

Durante el desarrollo utilicé ChatGPT como herramienta de apoyo para comprender conceptos, diseñar soluciones, revisar código, preparar pruebas unitarias, identificar errores y documentar las funcionalidades.

Los cambios fueron incorporados y verificados en el entorno de desarrollo mediante pruebas automatizadas, consultas SQL, pruebas manuales y compilaciones.

La inteligencia artificial fue utilizada como apoyo al aprendizaje y al desarrollo, manteniendo la responsabilidad humana sobre las decisiones técnicas y la validación de los resultados.

## 11. Conclusión

El módulo del estudiante permite completar el ciclo principal de aprendizaje de LeoContigo: acceder a una lectura, responder preguntas, recibir una evaluación, almacenar los resultados y consultar el progreso acumulado.

Las verificaciones realizadas respaldan el funcionamiento de las funcionalidades implementadas dentro del alcance actual del MVP.