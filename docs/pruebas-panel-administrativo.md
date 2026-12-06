
# Pruebas del panel administrativo — LeoContigo

## 1. Objetivo

El objetivo de este documento es registrar las pruebas realizadas durante el desarrollo del panel administrativo de LeoContigo, verificando el funcionamiento de sus módulos, la seguridad de las operaciones, la persistencia de los datos y la integración entre los roles de administrador, docente y estudiante.

Las pruebas se realizaron durante el desarrollo de la rama `feature/panel-administrativo`, utilizando el entorno local de desarrollo y la base de datos de Supabase.

## 2. Alcance

El panel administrativo permite gestionar los principales recursos de la plataforma desde una interfaz centralizada.

Los módulos implementados son:

- Resumen administrativo.
- Gestión de secciones.
- Gestión de docentes.
- Asignación de docentes a secciones.
- Gestión de lecturas y desafíos de comprensión lectora.

Cada módulo cuenta con servicios independientes, validaciones y mecanismos de autorización según el rol del usuario.

## 3. Entorno de pruebas

| Componente | Tecnología |
| --- | --- |
| Frontend | TypeScript, HTML5 y CSS3 |
| Herramienta de desarrollo | Vite |
| Base de datos | PostgreSQL |
| Backend | Supabase |
| Autenticación | Supabase Auth |
| Seguridad | Row Level Security (RLS) |
| Operaciones protegidas | Funciones RPC y Edge Functions |
| Pruebas unitarias del frontend | Vitest |
| Pruebas del backend | Deno |
| Control de versiones | Git y GitHub |
| Integración continua | GitHub Actions |

Para las comprobaciones se utilizaron cuentas y registros ficticios, evitando trabajar con información personal de estudiantes reales.

## 4. Resumen administrativo

### Objetivo

Comprobar que los indicadores del panel administrativo representan información real almacenada en la base de datos.

| Prueba | Resultado esperado | Estado |
| --- | --- | --- |
| Consultar docentes activos | Mostrar la cantidad real de docentes activos | Aprobada |
| Consultar estudiantes activos | Mostrar la cantidad real de estudiantes activos | Aprobada |
| Consultar secciones activas | Mostrar la cantidad real de secciones activas | Aprobada |
| Consultar lecturas | Mostrar el total de lecturas almacenadas | Aprobada |
| Consultar publicaciones | Mostrar las lecturas publicadas | Aprobada |
| Actualizar indicadores | Reflejar los cambios realizados desde los módulos administrativos | Aprobada |

Los indicadores se obtienen mediante consultas a Supabase y no mediante valores estáticos definidos en la interfaz.

El servicio del resumen administrativo cuenta con 15 pruebas unitarias aprobadas.

## 5. Gestión de secciones

### Objetivo

Verificar que un administrador pueda crear, modificar y gestionar el estado de las secciones académicas sin comprometer la integridad de los datos.

### Pruebas funcionales

| Prueba | Resultado esperado | Estado |
| --- | --- | --- |
| Crear una sección | Registrar correctamente la sección | Aprobada |
| Crear una sección duplicada | Rechazar el registro duplicado | Aprobada |
| Editar el nombre de una sección | Guardar correctamente el cambio | Aprobada |
| Desactivar y reactivar una sección | Actualizar su estado | Aprobada |
| Recargar la página | Conservar los cambios realizados | Aprobada |

Durante las pruebas se utilizaron secciones ficticias para comprobar las operaciones de creación, modificación y cambio de estado.

### Seguridad

Se verificó que:

- Un administrador activo puede crear y actualizar secciones.
- Los docentes no pueden crear ni modificar secciones.
- Los estudiantes no pueden crear ni modificar secciones.
- La eliminación directa de secciones no está autorizada.

La interfaz permite modificar el nombre de una sección, pero mantiene restringida la edición del grado y del año lectivo.

### Resultados

- Pruebas unitarias: 25 aprobadas.
- Comprobaciones SQL: 8 aprobadas.
- Pruebas funcionales: 5 aprobadas.

## 6. Gestión de docentes

### Objetivo

Comprobar que el administrador pueda registrar docentes, actualizar sus datos y gestionar el estado de sus cuentas de manera segura.

### Pruebas funcionales

| Prueba | Resultado esperado | Estado |
| --- | --- | --- |
| Consultar docentes | Mostrar los docentes registrados | Aprobada |
| Registrar un docente | Crear la cuenta y su perfil | Aprobada |
| Registrar un correo duplicado | Rechazar el registro | Aprobada |
| Editar nombres y apellidos | Guardar los datos actualizados | Aprobada |
| Cancelar un cambio de estado | Conservar el estado original | Aprobada |
| Desactivar un docente | Actualizar el estado de la cuenta | Aprobada |
| Iniciar sesión con un docente inactivo | Impedir el acceso al área privada | Aprobada |
| Reactivar un docente | Restaurar su estado activo | Aprobada |
| Iniciar sesión después de reactivar | Permitir el acceso nuevamente | Aprobada |
| Recargar la página | Conservar los cambios realizados | Aprobada |

### Seguridad del registro

El registro de docentes se realiza mediante la Edge Function `registrar-docente`.

Esta función comprueba:

- La existencia de una sesión válida.
- Que el usuario tenga el rol de administrador.
- Que el administrador se encuentre activo.
- La validez de los nombres y apellidos.
- El formato del correo electrónico.
- Los requisitos de la contraseña.
- La existencia de cuentas duplicadas.

La función también contempla operaciones compensatorias para eliminar una cuenta incompleta cuando falla la creación de su perfil.

Cuando no es posible determinar con certeza si el perfil fue registrado, se evita eliminar automáticamente la cuenta y se registra el incidente.

Las credenciales administrativas utilizadas por la Edge Function no se exponen al frontend.

### Seguridad de las actualizaciones

Se verificó que:

- Un administrador activo puede actualizar los datos de los docentes.
- Un administrador puede desactivar y reactivar docentes.
- Un docente no puede modificar su propio perfil mediante las operaciones administrativas.
- Un docente no puede modificar el perfil de otro docente.
- Un estudiante no puede modificar perfiles docentes.
- Un administrador inactivo no puede realizar estas operaciones.
- Las operaciones administrativas no permiten modificar arbitrariamente los roles.
- La eliminación directa de perfiles no está autorizada.

### Resultados

| Suite | Pruebas aprobadas |
| --- | ---: |
| Servicio administrativo de docentes | 25 |
| Servicio de registro de docentes | 16 |
| Edge Function de registro | 23 |
| Validación de datos del docente | 22 |
| Total de pruebas automatizadas del módulo | 86 |

Adicionalmente, se aprobaron 10 comprobaciones SQL y 10 pruebas funcionales.

## 7. Asignación de docentes a secciones

### Objetivo

Verificar que el administrador pueda asignar docentes a una o varias secciones y retirar dichas asignaciones, manteniendo el acceso académico limitado a las secciones autorizadas.

### Pruebas funcionales

| Prueba | Resultado esperado | Estado |
| --- | --- | --- |
| Consultar docentes disponibles | Mostrar docentes activos | Aprobada |
| Consultar secciones disponibles | Mostrar secciones activas | Aprobada |
| Asignar un docente a una sección | Registrar correctamente la asignación | Aprobada |
| Repetir una asignación existente | Rechazar el duplicado | Aprobada |
| Asignar un docente a varias secciones | Permitir las asignaciones válidas | Aprobada |
| Recargar la página | Conservar las asignaciones | Aprobada |
| Cancelar el retiro de una asignación | Conservar la asignación existente | Aprobada |
| Consultar las secciones desde el rol docente | Mostrar únicamente las secciones asignadas | Aprobada |
| Retirar una asignación | Eliminar el vínculo correspondiente | Aprobada |
| Consultar el panel docente después del retiro | Reflejar las secciones autorizadas restantes | Aprobada |
| Cambiar el estado de un docente | Actualizar las opciones disponibles en el panel administrativo | Aprobada |

### Seguridad

Se comprobó que:

- Solamente un administrador activo puede crear asignaciones.
- No se permiten asignaciones duplicadas.
- No se permite asignar docentes inactivos.
- No se permite asignar secciones inactivas.
- No se permite utilizar un perfil estudiantil como docente.
- Los docentes no pueden crear ni retirar asignaciones.
- Los estudiantes no pueden crear asignaciones.
- Los administradores inactivos no pueden crear asignaciones.

Las restricciones se aplican en la base de datos y no dependen exclusivamente de los controles visuales del frontend.

### Resultados

- Pruebas unitarias: 29 aprobadas.
- Comprobaciones SQL: 10 aprobadas.
- Pruebas funcionales: 11 aprobadas.

## 8. Gestión de lecturas y desafíos

### Objetivo

Verificar que el administrador pueda gestionar el contenido educativo de LeoContigo y que las operaciones respeten las reglas de publicación, autorización e integridad del historial académico.

### Funcionalidades implementadas

- Consulta de la biblioteca educativa.
- Búsqueda de lecturas por título.
- Filtrado por grado académico.
- Filtrado por estado de publicación.
- Creación de lecturas como borradores.
- Creación de preguntas de comprensión lectora.
- Configuración de opciones y respuestas correctas.
- Registro de explicaciones para las respuestas.
- Edición de borradores sin historial académico.
- Publicación de lecturas.
- Retiro de publicaciones.
- Republicación de lecturas.
- Consulta de lecturas con historial académico protegido.

### Pruebas funcionales

Para realizar estas comprobaciones se creó la lectura educativa **La pequeña semilla de Sofía**, dirigida a tercer grado y compuesta por tres preguntas de comprensión lectora.

| Prueba | Resultado esperado | Estado |
| --- | --- | --- |
| Crear una lectura | Guardar la historia y sus preguntas como borrador | Aprobada |
| Utilizar el buscador y los filtros | Mostrar las lecturas correspondientes a los criterios seleccionados | Aprobada |
| Editar un borrador | Guardar correctamente las modificaciones | Aprobada |
| Introducir opciones duplicadas | Rechazar los datos inválidos | Aprobada |
| Publicar una lectura | Cambiar su estado y actualizar los indicadores | Aprobada |
| Consultar el catálogo estudiantil | Mostrar únicamente las lecturas autorizadas | Aprobada |
| Resolver un desafío | Evaluar las respuestas y registrar el resultado | Aprobada |
| Retirar una publicación | Ocultar la lectura sin eliminar el historial académico | Aprobada |
| Editar una lectura con historial | Impedir la modificación del contenido | Aprobada |
| Recargar la página | Conservar los cambios registrados | Aprobada |
| Republicar una lectura | Restaurar su disponibilidad en el catálogo estudiantil | Aprobada |

### Validación de datos

Se verificó el rechazo de los siguientes casos:

- Títulos vacíos o demasiado largos.
- Descripciones vacías.
- Historias sin contenido.
- Grados académicos inválidos.
- Niveles inválidos.
- Lecturas sin preguntas.
- Lecturas con más de veinte preguntas.
- Preguntas sin enunciado.
- Preguntas sin explicación.
- Preguntas con menos de dos opciones.
- Preguntas con más de cuatro opciones.
- Opciones vacías.
- Opciones duplicadas.
- Respuestas correctas que no pertenecen a las opciones disponibles.

Estas validaciones se realizan tanto en el servicio del frontend como en las funciones protegidas de la base de datos.

### Seguridad de las operaciones

Las operaciones administrativas de lecturas se realizan mediante las siguientes funciones RPC:

- `obtener_lectura_administrador`
- `crear_lectura_administrador`
- `editar_lectura_administrador`
- `cambiar_publicacion_lectura`

Estas funciones verifican que el usuario tenga el rol de administrador activo antes de permitir las operaciones correspondientes.

También se comprobó que los docentes y estudiantes no pueden ejecutar las operaciones administrativas ni consultar directamente las respuestas correctas de los desafíos.

### Protección del historial académico

Una lectura publicada no puede editarse directamente.

Cuando una lectura es retirada de publicación, solamente puede modificarse si no tiene intentos académicos registrados.

Si existe al menos un intento, el sistema permite consultar su contenido, pero impide modificar la historia y sus preguntas.

Esta regla evita que los cambios posteriores en el contenido afecten la coherencia de las evaluaciones realizadas anteriormente.

Retirar una publicación tampoco elimina los intentos, las estrellas ni el progreso académico de los estudiantes.

### Resultados

- Pruebas unitarias: 55 aprobadas.
- Comprobaciones SQL: 42 aprobadas.
- Pruebas funcionales: 11 aprobadas.

## 9. Prueba de integración entre los tres roles

### Objetivo

Comprobar el flujo completo de creación, publicación, evaluación y seguimiento académico de una lectura.

### Procedimiento

1. Iniciar sesión como administrador.
2. Crear la lectura La pequeña semilla de Sofía.
3. Agregar tres preguntas de comprensión lectora.
4. Guardar la lectura como borrador.
5. Editar y validar su contenido.
6. Publicar la lectura.
7. Iniciar sesión como estudiante de tercer grado.
8. Verificar que la lectura aparezca en el catálogo.
9. Resolver el desafío, incluyendo intencionalmente una respuesta incorrecta.
10. Consultar el resultado de la evaluación.
11. Verificar el progreso acumulado del estudiante.
12. Iniciar sesión como docente de la sección correspondiente.
13. Consultar el seguimiento académico del estudiante.
14. Iniciar sesión como administrador y retirar la publicación.
15. Comprobar que el contenido no pueda modificarse debido al historial académico.
16. Iniciar sesión como estudiante y verificar que la lectura ya no aparezca en el catálogo.
17. Comprobar que el progreso académico permanezca intacto.
18. Republicar la lectura y verificar nuevamente su disponibilidad.

### Resultado de la evaluación

| Indicador | Resultado |
| --- | ---: |
| Total de preguntas | 3 |
| Respuestas correctas | 2 |
| Respuestas incorrectas | 1 |
| Comprensión lectora | 67% |
| Estrellas obtenidas | 2 |

El resultado coincide con las reglas de evaluación implementadas en la plataforma.

### Progreso acumulado del estudiante

| Indicador | Antes del desafío | Después del desafío |
| --- | ---: | ---: |
| Estrellas acumuladas | 3 | 5 |
| Lecturas completadas | 1 | 2 |
| Comprensión lectora | 100% | 84% |

El progreso se calcula considerando el mejor resultado obtenido por el estudiante en cada lectura completada.

### Seguimiento académico del docente

El docente de tercer grado, sección A, pudo consultar los resultados actualizados del estudiante.

| Indicador de la sección | Resultado |
| --- | ---: |
| Estudiantes activos | 5 |
| Estudiantes con participación | 3 |
| Participación | 60% |
| Comprensión promedio | 84% |

Los resultados individuales del estudiante coincidieron con los indicadores de su panel estudiantil.

### Retiro y republicación

Después de retirar la publicación, se comprobó que:

- La lectura desapareció del catálogo estudiantil.
- El estudiante conservó sus cinco estrellas.
- El estudiante conservó sus dos lecturas completadas.
- El porcentaje de comprensión permaneció en 84%.
- El administrador pudo consultar el contenido.
- La edición permaneció bloqueada debido al intento registrado.

Finalmente, la lectura fue publicada nuevamente y volvió a aparecer en el catálogo estudiantil.

**Resultado de la prueba de integración: aprobada.**

## 10. Comprobaciones de seguridad en la base de datos

Las pruebas SQL se realizaron utilizando transacciones y simulando los roles correspondientes.

Las operaciones temporales fueron revertidas mediante `ROLLBACK`, evitando conservar los registros generados exclusivamente para estas comprobaciones.

| Módulo | Comprobaciones aprobadas |
| --- | ---: |
| Gestión de secciones | 8 |
| Gestión de docentes | 10 |
| Gestión de asignaciones | 10 |
| Gestión de lecturas | 42 |
| Total | 70 |

Estas comprobaciones permitieron verificar las restricciones de acceso, las validaciones, la protección del historial académico y el comportamiento de las operaciones administrativas.

## 11. Resultados de las pruebas automatizadas

### Frontend

Comando ejecutado:

```bash
npm test
```

| Archivo de pruebas | Pruebas aprobadas |
| --- | ---: |
| servicioAdministrador.test.ts | 15 |
| servicioSecciones.test.ts | 25 |
| servicioDocentes.test.ts | 25 |
| servicioRegistroDocente.test.ts | 16 |
| servicioAsignaciones.test.ts | 29 |
| servicioLecturas.test.ts | 55 |
| servicioAutenticacion.test.ts | 21 |
| identificadorEstudiante.test.ts | 10 |
| servicioDocente.test.ts | 22 |
| seguimientoDocente.test.ts | 10 |
| servicioRegistroEstudiante.test.ts | 8 |
| servicioEstudiante.test.ts | 39 |
| progresoEstudiante.test.ts | 8 |
| adaptarLecturaEstudiante.test.ts | 6 |
| obtenerResultado.test.ts | 8 |
| calcularPuntaje.test.ts | 5 |
| esRespuestaCorrecta.test.ts | 2 |
| Total | 304 |

Resultado:

```text
Test Files  17 passed (17)
Tests       304 passed (304)
```

### Backend

Comando ejecutado:

```bash
npm run test:backend
```

| Suite | Pruebas aprobadas |
| --- | ---: |
| Registro de estudiantes | 32 |
| Registro de docentes | 45 |
| Total | 77 |

Resultado:

```text
Registro de estudiantes:
ok | 32 passed | 0 failed

Registro de docentes:
ok | 45 passed | 0 failed
```

Durante la ejecución se generaron mensajes correspondientes a escenarios de error simulados, incluyendo fallos de operaciones compensatorias y estados inciertos durante el registro de usuarios.

Estos mensajes forman parte de las pruebas del manejo de errores y no representan pruebas fallidas.

### Resultado general

| Categoría | Aprobadas | Fallidas |
| --- | ---: | ---: |
| Frontend | 304 | 0 |
| Backend | 77 | 0 |
| Total | 381 | 0 |

Las comprobaciones SQL y las pruebas funcionales manuales se contabilizan por separado.

## 12. Compilación de producción

Comando ejecutado:

```bash
npm run build
```

Resultado obtenido:

```text
vite v8.3.8 building client environment for production...
95 modules transformed.

dist/index.html                   0.47 kB
dist/assets/index-D_EdsW-n.css   64.41 kB
dist/assets/index-DOrYkJZF.js   323.34 kB

built in 412ms
```

La compilación finalizó correctamente, sin errores de TypeScript ni de Vite.

El tiempo indicado corresponde a una ejecución local y no representa una medición del rendimiento de la aplicación en producción.

## 13. Principios de ingeniería de software aplicados

### Separación de responsabilidades

Las interfaces, los servicios administrativos, las validaciones y las operaciones de persistencia se mantienen separados para facilitar el mantenimiento y las pruebas.

### Responsabilidad única (SRP)

Los servicios administrativos se organizan según el recurso que gestionan: secciones, docentes, asignaciones y lecturas.

### Encapsulamiento

Las operaciones sensibles de creación y modificación de lecturas se ejecutan mediante funciones RPC que encapsulan las reglas de negocio y las validaciones correspondientes.

### Seguridad en profundidad

Las restricciones no dependen únicamente de la interfaz. También se aplican mediante políticas RLS, permisos de PostgreSQL, funciones RPC y Edge Functions.

### Principio de mínimo privilegio

Cada rol dispone únicamente de los permisos necesarios para realizar las operaciones correspondientes a sus responsabilidades.

### Integridad de datos

Se utilizan restricciones, relaciones, transacciones y mecanismos de bloqueo para proteger la consistencia de la información académica.

### DRY

Se reutilizan servicios y funciones de validación dentro de los módulos para reducir duplicaciones innecesarias.

### KISS

Se mantiene una arquitectura adecuada al alcance actual del proyecto, evitando incorporar componentes distribuidos que no son necesarios para el funcionamiento del MVP.

### Pruebas de regresión

Después de incorporar nuevas funcionalidades, se ejecutó nuevamente la suite completa de pruebas para comprobar que los comportamientos previamente cubiertos continuaban funcionando.

## 14. Control de versiones

El desarrollo del panel administrativo se realizó en la rama:

```text
feature/panel-administrativo
```

Se utilizaron commits incrementales siguiendo la convención Conventional Commits.

| Commit | Descripción |
| --- | --- |
| 71f9945 | Implementación del resumen administrativo y pruebas unitarias |
| 2341feb | Integración del panel con indicadores reales |
| 125c358 | Seguridad de la gestión de secciones |
| 0d96987 | Servicio administrativo de secciones |
| 6d0efb3 | Integración de la gestión de secciones |
| dc5996b | Registro seguro de docentes y ampliación del CI |
| 8f0b3a9 | Restricciones administrativas sobre docentes |
| c3942b3 | Servicios administrativos de docentes |
| d14dd92 | Integración de la gestión de docentes |
| 590ef2d | Seguridad de las asignaciones |
| 0c23496 | Servicio administrativo de asignaciones |
| e4e20b1 | Integración de la gestión de asignaciones |
| c45d164 | Gestión segura de lecturas mediante RPC |
| 6efcea6 | Servicio administrativo de lecturas |
| d9233b4 | Integración de lecturas y desafíos |

Al finalizar la implementación funcional, se verificó que el directorio de trabajo se encontraba limpio.

## 15. Alcance y limitaciones de las pruebas

Las pruebas realizadas permitieron comprobar el funcionamiento de los principales escenarios administrativos, las restricciones de seguridad y la integración entre los tres roles.

Sin embargo, los resultados obtenidos no representan una garantía de ausencia absoluta de defectos.

Las siguientes comprobaciones quedan pendientes:

### Pruebas de concurrencia

Evaluar el comportamiento de las operaciones cuando varios usuarios interactúan simultáneamente con la plataforma.

Aunque se han implementado restricciones, transacciones y mecanismos de bloqueo, todavía no se han realizado pruebas específicas utilizando múltiples conexiones simultáneas.

### Pruebas de carga y estrés

Evaluar los tiempos de respuesta, la estabilidad y el comportamiento del sistema ante un incremento progresivo de usuarios y solicitudes.

Estas pruebas deberán realizarse en un entorno controlado.

### Revisión pedagógica

Solicitar la revisión del contenido educativo por parte de docentes de tercer grado, considerando el vocabulario, la extensión de las historias, la dificultad de las preguntas y su adecuación al nivel académico.

### Validación adicional de seguridad

Ampliar las comprobaciones de sesiones activas después de cambios de permisos, operaciones simultáneas y escenarios excepcionales de recuperación de cuentas incompletas.

### Integración continua

La suite completa fue ejecutada satisfactoriamente en el entorno local.

La ejecución remota del pipeline de CI correspondiente a esta rama deberá verificarse durante el proceso de revisión del pull request.

## 16. Cómo usamos IA en este trabajo

Durante el desarrollo del panel administrativo utilizamos ChatGPT como herramienta de apoyo para comprender conceptos de ingeniería de software, analizar alternativas de implementación, organizar los servicios, preparar validaciones, diseñar casos de prueba y documentar los resultados.

La herramienta también nos ayudó a interpretar los resultados de la consola, identificar posibles escenarios de error y comprender la importancia de proteger las operaciones sensibles desde la base de datos.

Las implementaciones y sugerencias fueron verificadas mediante pruebas unitarias, comprobaciones SQL, compilaciones y pruebas funcionales realizadas directamente en la plataforma.

Los resultados incluidos en este documento corresponden a ejecuciones y comprobaciones realizadas durante el desarrollo. La IA no sustituye la ejecución de las pruebas ni la revisión del comportamiento real del sistema.

## 17. Conclusiones

El desarrollo del panel administrativo permitió integrar la gestión de los principales recursos de LeoContigo en una interfaz centralizada, conectada a una base de datos real y protegida mediante mecanismos de autorización.

Las pruebas realizadas permitieron comprobar que los administradores pueden gestionar secciones, docentes, asignaciones y contenido educativo, mientras que los docentes y estudiantes conservan únicamente los accesos correspondientes a sus responsabilidades.

Uno de los resultados más importantes fue comprobar la integración completa entre los tres roles. Una lectura creada desde el panel administrativo pudo ser publicada, resuelta por un estudiante y posteriormente consultada desde el seguimiento académico del docente.

También se comprobó que retirar una publicación no elimina el progreso del estudiante y que el historial académico permanece protegido frente a modificaciones posteriores del contenido.

La aprobación de las 381 pruebas automatizadas, las 70 comprobaciones SQL administrativas y las pruebas funcionales proporciona evidencia del comportamiento verificado de la plataforma.

Finalmente, consideramos que el panel administrativo cumple con el alcance funcional establecido para el MVP, dejando identificadas las comprobaciones adicionales de rendimiento, concurrencia y calidad pedagógica como parte del proceso de mejora continua.

---

**Proyecto:** LeoContigo  
**Asignatura:** Ingeniería de Software II  
**Institución:** CEUTEC  
**Fecha de verificación:** 6 de diciembre de 2026  
**Rama:** `feature/panel-administrativo`
