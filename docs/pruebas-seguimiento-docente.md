# Bitácora de pruebas — Seguimiento académico docente

**Proyecto:** LeoContigo  
**Fecha:** 5 de diciembre de 2026  
**Rama:** `feature/seguimiento-docente`

## 1. Objetivo

Implementamos el seguimiento académico para que los docentes puedan consultar el progreso lector de los estudiantes de sus secciones asignadas, identificar su nivel de participación y conocer su rendimiento individual.

## 2. Funcionalidades implementadas

- Consulta de intentos almacenados en Supabase.
- Cálculo de lecturas completadas, estrellas y comprensión lectora.
- Indicadores generales de participación y comprensión.
- Filtro por sección asignada.
- Tabla de rendimiento individual con barras de progreso.
- Identificación de estudiantes sin intentos y cuentas inactivas.
- Manejo de errores y opción de reintentar.
- Navegación hacia el seguimiento desde el menú lateral y los accesos rápidos.

## 3. Pruebas automatizadas

Agregamos 15 pruebas unitarias: 10 correspondientes a la lógica de seguimiento académico y 5 correspondientes al servicio de consulta de intentos.

| Verificación | Resultado |
|---|---|
| Pruebas del módulo docente | 40/40 |
| Suite completa de Vitest | 139/139 |
| Archivos de pruebas | 11/11 |
| Compilación de producción | Exitosa |
| Tiempo de compilación final | 371 ms |

No se detectaron regresiones en las pruebas existentes.

## 4. Pruebas funcionales

Realizamos pruebas utilizando cuentas ficticias de docentes y estudiantes de las secciones A y B de tercer grado.

### Docente de la sección A

| Indicador | Resultado |
|---|---:|
| Secciones asignadas | 1 |
| Estudiantes activos | 5 |
| Estudiantes participantes | 3 |
| Participación | 60% |
| Comprensión promedio | 89% |

### Docente de la sección B

| Indicador | Resultado |
|---|---:|
| Secciones asignadas | 1 |
| Estudiantes activos | 1 |
| Estudiantes participantes | 1 |
| Participación | 100% |
| Comprensión promedio | 33% |

Comprobamos que los indicadores coincidieran con los resultados individuales de los estudiantes.

También verificamos que los intentos repetidos de Luis Turcios, con resultados de 100%, 33% y 0%, no provocaran una acumulación incorrecta de lecturas o estrellas. Su progreso conservó una lectura completada, tres estrellas y una comprensión del 100%.

## 5. Pruebas de seguridad

Utilizamos el SQL Editor de Supabase para simular las identidades autenticadas de ambos docentes y verificar las políticas Row Level Security (RLS).

Las consultas se realizaron dentro de transacciones finalizadas con ROLLBACK.

| Prueba | Resultado obtenido | Estado |
|---|---|---|
| Consulta de intentos como docente A | Cinco registros, todos de la sección A | Aprobada |
| Consulta de intentos como docente B | Un registro de la sección B | Aprobada |
| Consulta directa de los intentos de Luis como docente B | Cero registros | Aprobada |

### Evidencia de acceso no autorizado

```text
intentos_no_autorizados
0
```

El resultado confirma que, en el escenario evaluado, la base de datos impide que el docente B consulte los intentos de un estudiante perteneciente a la sección A.

No fue necesario modificar las políticas RLS existentes ni conceder permisos adicionales.

## 6. Principios de Ingeniería de Software aplicados

- **DRY — Don't Repeat Yourself:** reutilizamos la función de cálculo del progreso estudiantil para evitar duplicar las reglas de negocio.
- **SRP — Single Responsibility Principle:** separamos el cálculo del seguimiento, la consulta de datos y la presentación visual.
- **KISS — Keep It Simple, Stupid:** utilizamos las tablas existentes y componentes nativos del navegador.
- **Separation of Concerns:** mantuvimos separadas las responsabilidades de presentación, lógica de negocio y acceso a datos.
- **Least Privilege — Principio de mínimo privilegio:** aprovechamos las políticas RLS para restringir el acceso a los datos académicos.
- **YAGNI — You Aren't Gonna Need It:** evitamos incorporar funcionalidades que no son indispensables para el alcance actual del proyecto.

## 7. Decisiones técnicas y limitaciones

Los indicadores generales consideran únicamente estudiantes activos. El promedio de comprensión se calcula sobre los estudiantes que han realizado al menos un desafío.

El progreso individual conserva el mejor intento de cada lectura.

La consulta de intentos todavía no implementa paginación, lo que podría limitar los resultados cuando aumente el volumen de información.

La actualización del seguimiento no es en tiempo real. Los datos se consultan al cargar el panel y después del registro de estudiantes.

Aunque incorporamos estilos responsivos, queda pendiente verificar la interfaz en dispositivos móviles. También queda pendiente confirmar manualmente todos los accesos de navegación y los estados de error de la nueva interfaz.

Las pruebas realizadas no constituyen una auditoría integral de seguridad.

## 8. Commits de implementación

- `36ebb9f` — feat(docentes): implementar seguimiento academico y pruebas unitarias
- `16a62d1` — feat(interfaz): integrar seguimiento academico en el panel docente

## 9. Cómo usamos IA en este trabajo

Utilizamos inteligencia artificial como apoyo para organizar la implementación, reutilizar funciones existentes, diseñar la interfaz, preparar pruebas unitarias y plantear escenarios de verificación de seguridad.

La implementación se incorporó al repositorio y se verificó mediante la ejecución de pruebas automatizadas, la compilación del proyecto, el uso de cuentas de prueba y consultas directas en Supabase.

## 10. Conclusión

Logramos implementar un seguimiento académico funcional que permite a los docentes consultar el rendimiento lector de sus estudiantes. La reutilización de componentes y reglas de negocio existentes nos permitió reducir el tiempo de desarrollo y mantener la consistencia entre los paneles estudiantil y docente.

Las pruebas realizadas confirmaron el funcionamiento de los indicadores y el aislamiento de los intentos entre las dos secciones evaluadas.