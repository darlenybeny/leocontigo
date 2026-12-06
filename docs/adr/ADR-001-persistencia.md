# ADR-001: Utilizar Supabase y PostgreSQL como solución de persistencia gestionada

**Estado:** Aceptado

**Proyecto:** LeoContigo

**Fecha de documentación:** 6 de diciembre de 2026

## Contexto

LeoContigo necesita almacenar información de estudiantes, docentes, secciones académicas, lecturas, preguntas y resultados de comprensión lectora.

La plataforma debe proporcionar persistencia real, mantener la integridad de las relaciones entre los datos y proteger la información académica de los estudiantes.

El proyecto cuenta con un tiempo de desarrollo limitado y está dirigido inicialmente al Centro de Educación Básica Nueva Honduras.

Se necesita una solución que permita implementar las funcionalidades educativas sin dedicar una parte excesiva del desarrollo a la administración de infraestructura.

### Alternativas consideradas

1. Utilizar almacenamiento local en el navegador.

   Presenta una implementación sencilla, pero no permite compartir información de manera confiable entre estudiantes, docentes y administradores.

2. Implementar un backend propio con una base de datos PostgreSQL administrada por el equipo.

   Proporciona mayor control sobre la infraestructura, pero aumenta el esfuerzo de desarrollo, despliegue y mantenimiento.

3. Utilizar Supabase con PostgreSQL gestionado.

   Proporciona persistencia relacional, autenticación, API de datos, políticas de seguridad y funciones de backend dentro de una misma plataforma.

## Decisión

Utilizar Supabase y PostgreSQL como solución de persistencia gestionada.

Se adopta PostgreSQL como motor de base de datos relacional y Supabase como proveedor de los servicios gestionados necesarios para la aplicación.

El esquema de datos, las restricciones, las políticas de seguridad y las funciones SQL se mantienen mediante migraciones versionadas en Git.

La comunicación desde el frontend se realiza mediante el cliente de Supabase y servicios de aplicación organizados por responsabilidad.

## Consecuencias

### Consecuencias positivas

- Persistencia real y centralizada de la información.
- Integridad mediante restricciones relacionales.
- Menor esfuerzo de administración de infraestructura.
- Disponibilidad de autenticación integrada.
- Implementación de políticas de seguridad mediante RLS.
- Mayor tiempo disponible para desarrollar funcionalidades educativas.
- Evolución del esquema mediante migraciones versionadas.

### Consecuencias negativas

- Dependencia parcial de un proveedor externo.
- Menor control directo sobre la infraestructura.
- Dependencia de la conectividad para las operaciones remotas.
- Posibles restricciones asociadas al plan contratado.
- Esfuerzo adicional para migrar servicios específicos de Supabase a otro proveedor.

### Trade-off arquitectónico

Se sacrifica parte de la independencia tecnológica y del control sobre la infraestructura para reducir el tiempo de desarrollo y la carga de mantenimiento.

Esta decisión permite priorizar las necesidades del centro educativo, especialmente la gestión académica, la comprensión lectora y la protección de la información de los estudiantes.

La portabilidad de PostgreSQL y el versionado de las migraciones reducen parcialmente el costo de una futura migración, aunque no eliminan la dependencia de los servicios específicos de Supabase.

## Validación de la decisión

La solución se encuentra implementada mediante una base de datos PostgreSQL gestionada en Supabase, migraciones SQL, autenticación, políticas RLS y funciones de backend.

Se verificó la persistencia de los datos mediante pruebas funcionales, comprobaciones SQL y la integración de los tres roles de LeoContigo.

## Referencias internas

- [Arquitectura del sistema](../arquitectura.md).
- [Pruebas de base de datos](../pruebas-base-datos.md).
- [Sincronización de migraciones](../sincronizacion-migraciones.md).
- [Pruebas del panel administrativo](../pruebas-panel-administrativo.md).
