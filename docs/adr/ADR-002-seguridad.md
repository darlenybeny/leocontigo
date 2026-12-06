# ADR-002: Implementar autorización por roles mediante RLS y funciones RPC

**Estado:** Aceptado

**Proyecto:** LeoContigo

**Fecha de documentación:** 6 de diciembre de 2026

## Contexto

LeoContigo cuenta con tres roles principales: estudiante, docente y administrador.

Cada rol posee responsabilidades diferentes y necesita acceder únicamente a la información y las operaciones que le corresponden.

Los estudiantes deben consultar su propio progreso y acceder a las lecturas publicadas de su grado.

Los docentes deben gestionar y supervisar únicamente a los estudiantes de las secciones que tienen asignadas.

Los administradores necesitan gestionar los recursos académicos y educativos de la plataforma.

Debido a que se trabaja con información académica de menores de edad, resulta especialmente importante evitar accesos no autorizados y modificaciones indebidas.

### Alternativas consideradas

1. Controlar los permisos únicamente desde la interfaz.

   Es sencillo de implementar, pero no constituye una protección suficiente porque un usuario podría intentar realizar solicitudes directamente al backend.

2. Implementar toda la autorización mediante un backend propio.

   Permite centralizar los controles, pero requiere desarrollar y mantener una capa adicional de infraestructura.

3. Utilizar políticas Row Level Security, funciones RPC y Edge Functions autorizadas.

   Permite aplicar restricciones directamente sobre los datos y ejecutar operaciones sensibles mediante funciones controladas.

## Decisión

Implementar autorización por roles mediante RLS y funciones RPC.

La identidad del usuario se verifica mediante Supabase Auth.

Las políticas RLS de PostgreSQL restringen el acceso a los registros según el rol, el estado del perfil y las relaciones académicas correspondientes.

Las operaciones sensibles, como la evaluación de desafíos y la gestión administrativa de lecturas, se ejecutan mediante funciones RPC con comprobaciones explícitas de autorización.

El registro de estudiantes y docentes se realiza mediante Edge Functions que verifican los permisos del usuario antes de utilizar operaciones administrativas.

Las credenciales privilegiadas permanecen en el backend y no se incluyen en el frontend.

## Consecuencias

### Consecuencias positivas

- Restricciones aplicadas independientemente de la interfaz.
- Protección de la información académica.
- Separación efectiva de responsabilidades entre roles.
- Aplicación del principio de mínimo privilegio.
- Protección de las respuestas correctas de los desafíos.
- Preservación del historial académico.
- Menor duplicación de reglas de acceso en diferentes interfaces.

### Consecuencias negativas

- Mayor esfuerzo inicial para diseñar las políticas de seguridad.
- Mayor complejidad en las migraciones SQL.
- Necesidad de comprender los permisos y mecanismos de PostgreSQL.
- Mayor cantidad de escenarios de prueba.
- Dependencia parcial de mecanismos específicos del backend seleccionado.
- Riesgo de configuraciones incorrectas si las políticas y funciones no se revisan adecuadamente.

### Trade-off arquitectónico

Se sacrifica parte de la simplicidad inicial y la velocidad de implementación para obtener un control de acceso más sólido.

Esta decisión incrementa el esfuerzo de diseño y pruebas, pero reduce la dependencia de controles visuales que podrían ser manipulados desde el navegador.

Para el centro educativo, este compromiso resulta adecuado porque la información académica debe permanecer protegida y cada usuario debe acceder únicamente a los recursos que le corresponden.

## Validación de la decisión

Se realizaron comprobaciones SQL y pruebas funcionales utilizando los roles de estudiante, docente y administrador.

Entre los escenarios comprobados se encuentran:

- Restricción de acceso a estudiantes de secciones no asignadas.
- Rechazo de operaciones administrativas realizadas por usuarios sin autorización.
- Protección de las respuestas correctas de los desafíos.
- Restricción de operaciones para perfiles inactivos.
- Validación del registro autorizado de usuarios.
- Conservación del historial académico al retirar publicaciones.
- Bloqueo de modificaciones en lecturas con intentos registrados.

Las pruebas realizadas proporcionan evidencia del comportamiento esperado en los escenarios evaluados.

Las pruebas de concurrencia y una auditoría externa de seguridad permanecen como oportunidades de validación adicional.

## Referencias internas

- [Arquitectura del sistema](../arquitectura.md).
- [Pruebas de seguridad por roles](../pruebas-seguridad-roles.md).
- [Pruebas de autenticación](../pruebas-autenticacion.md).
- [Pruebas de registro de estudiantes](../pruebas-registro-estudiantes.md).
- [Pruebas del panel administrativo](../pruebas-panel-administrativo.md).
