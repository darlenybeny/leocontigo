
# Pruebas de integración y seguridad — Registro de estudiantes

## 1. Objetivo

Verificar el funcionamiento del registro de estudiantes en LeoContigo,
garantizando que únicamente los docentes autorizados puedan crear cuentas
y asignarlas a las secciones que les corresponden.

## 2. Entorno de pruebas

- Proyecto: LeoContigo.
- Fecha de verificación final: 3 de diciembre de 2026.
- Rama: `feature/registro-estudiantes`.
- Frontend: Vite y TypeScript.
- Backend: Supabase Edge Functions.
- Base de datos: PostgreSQL.
- Autenticación: Supabase Auth.
- Seguridad: Row Level Security (RLS) y validación de roles.
- Herramientas: Chrome DevTools, Vitest y Deno.

Las pruebas se realizaron utilizando cuentas y estudiantes ficticios.

## 3. Resultados de las pruebas

| ID | Prueba | Resultado obtenido | Estado |
|---|---|---|---|
| P01 | Registro autorizado de estudiantes | El docente registra correctamente a Luis Turcios en la sección A. | Aprobada |
| P02 | Inicio de sesión del estudiante | Luis inicia sesión correctamente con su cuenta y rol de estudiante. | Aprobada |
| P03 | Registro sin autenticación | HTTP 401 Unauthorized. | Aprobada |
| P04 | Aislamiento de secciones | El Docente B únicamente visualiza estudiantes y opciones de su sección. | Aprobada |
| P05 | Registro en sección no autorizada | HTTP 403 Forbidden. | Aprobada |
| P06 | Registro desde una cuenta de estudiante | HTTP 403 Forbidden. | Aprobada |
| P07 | Nombre de usuario duplicado | HTTP 409 Conflict. | Aprobada |
| P08 | Registro público no autorizado | HTTP 422, código signup_disabled. | Aprobada |

**Resultado final: 8 de 8 pruebas aprobadas.**

## 4. Validación de seguridad

### 4.1. Aislamiento de secciones

Se inició sesión con el Docente B y se comprobó que únicamente
podía visualizar los estudiantes de la sección B.

El formulario de registro también limitó las opciones a las
secciones asignadas al docente.

### 4.2. Manipulación del frontend

Mediante las herramientas de desarrollador del navegador,
se modificó temporalmente el identificador de la sección B
(ID 5) por el de la sección A (ID 4).

El frontend rechazó el registro con el mensaje:

> Selecciona una sección válida.

No se envió ninguna solicitud al backend.

### 4.3. Manipulación directa de solicitudes

Para comprobar que la seguridad no dependía exclusivamente
del frontend, se realizó una solicitud directa a la Edge Function
`registrar-estudiante` utilizando la sesión del Docente B
y el identificador de la sección A.

Resultado:

- HTTP 403 Forbidden.
- Mensaje: No tienes permiso sobre esta seccion.

El backend rechazó correctamente la operación no autorizada.

### 4.4. Control de roles

Se inició sesión con una cuenta de estudiante y se intentó
ejecutar directamente la función de registro.

Resultado:

- HTTP 403 Forbidden.
- Mensaje: No tienes permiso para registrar estudiantes.

Esto confirma que pertenecer a una sección no concede
los privilegios correspondientes al rol docente.

### 4.5. Usuarios duplicados

Se intentó registrar un estudiante utilizando un nombre
de usuario previamente registrado.

Resultado:

- HTTP 409 Conflict.
- Mensaje: El nombre de usuario ya existe.

La solicitud fue rechazada correctamente.

### 4.6. Registro público

Se intentó crear una cuenta mediante el método
`supabase.auth.signUp()` sin iniciar sesión.

Los primeros intentos devolvieron HTTP 400 con el código
`email_address_invalid`, por lo que no permitían confirmar
el bloqueo del registro público.

Al revisar la configuración remota de Supabase, se detectó
que la opción Allow new users to sign up estaba habilitada,
aunque la configuración local indicaba lo contrario.

Se desactivó el registro público y se guardaron los cambios.

Posteriormente, se repitió la prueba con un correo válido.

Resultado definitivo:

- Cuenta creada: false.
- HTTP 422 Unprocessable Content.
- Código: signup_disabled.
- Mensaje: Signups not allowed for this instance.

También se comprobó que el registro autorizado continuaba
funcionando mediante la creación del estudiante ficticio
Mateo Daniel Prueba desde el panel docente.

## 5. Incidencias encontradas y soluciones

### 5.1. Permisos insuficientes del backend

Durante las primeras pruebas de integración, el registro
de estudiantes devolvió un error HTTP 500.

Los registros de Supabase permitieron identificar el error:

`42501: permission denied for table perfiles`

La cuenta de autenticación podía crearse, pero el backend
no tenía permisos suficientes para insertar el perfil.

El mecanismo de compensación eliminó la cuenta de autenticación
cuando falló la creación del perfil.

La solución consistió en conceder únicamente los permisos
necesarios al rol de servicio:

```sql
GRANT INSERT, SELECT
ON TABLE public.perfiles
TO service_role;
```

La modificación quedó documentada mediante la migración:

`20261201081856_permisos_registro_estudiantes.sql`

Posteriormente, se sincronizó el historial de migraciones
local y remoto.

No fue necesario desactivar RLS ni conceder permisos
adicionales a los usuarios anónimos o autenticados.

### 5.2. Configuración del registro público

Se identificó una diferencia entre la configuración local
y la configuración remota de Supabase Auth.

La configuración local ya contenía:

```json
"enable_signup": false
```

Se corrigió la configuración remota y se verificó
el bloqueo mediante una solicitud directa de registro.

## 6. Principios de ingeniería de software aplicados

- **Defensa en profundidad:** validaciones tanto en el frontend
  como en el backend.
- **Principio de mínimo privilegio:** asignación exclusiva
  de los permisos necesarios para cada operación.
- **Separación de responsabilidades:** interfaz, servicio de
  registro, validaciones y acceso a datos.
- **Fail Fast:** rechazo temprano de solicitudes inválidas
  o no autorizadas.
- **Testing:** pruebas automatizadas y verificaciones manuales
  de integración.
- **Control de versiones:** registro de cambios mediante
  Conventional Commits y migraciones versionadas.

## 7. Evidencias

Las evidencias de las pruebas manuales incluyen:

- Registro exitoso de estudiantes.
- Inicio de sesión con el rol estudiante.
- Aislamiento de las secciones A y B.
- Rechazo de solicitudes no autorizadas con HTTP 403.
- Rechazo de usuarios duplicados con HTTP 409.
- Configuración del registro público deshabilitado.
- Rechazo del registro público con HTTP 422.

Las capturas no deben exponer contraseñas, tokens de sesión
ni claves privadas.

## 8. Mejoras futuras

- Generación automática de nombres de usuario y contraseñas.
- Restablecimiento de contraseñas desde el panel docente.
- Evaluación de límites de frecuencia para las solicitudes
  de registro.

La generación automática de credenciales se pospuso para
priorizar las funcionalidades esenciales de aprendizaje
y seguimiento del progreso estudiantil.

## 9. Disclosure de inteligencia artificial

Se utilizó ChatGPT como herramienta de apoyo para orientar
la implementación, identificar errores, diseñar pruebas
y organizar la documentación.

Las pruebas manuales fueron ejecutadas y verificadas
directamente durante el desarrollo del proyecto.

## 10. Conclusión

El módulo de registro de estudiantes superó las ocho
pruebas de integración y seguridad planificadas.

Se verificó el funcionamiento del registro autorizado,
el control de acceso por roles, el aislamiento de secciones,
la prevención de usuarios duplicados y el bloqueo del
registro público.

Los resultados respaldan el funcionamiento del módulo
dentro del alcance evaluado, sin constituir una auditoría
exhaustiva de seguridad.
