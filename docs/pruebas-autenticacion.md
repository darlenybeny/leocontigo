
# Pruebas de autenticación y gestión de sesiones

## 1. Información general

- Proyecto: LeoContigo.
- Fecha: 28 de noviembre de 2026.
- Rama: feature/autenticacion.
- Módulo: Autenticación y gestión de sesiones.
- Tecnologías: TypeScript, Supabase Auth, PostgreSQL y Vitest.

## 2. Objetivo

Implementar y verificar un mecanismo de autenticación que permita a los estudiantes y docentes acceder a LeoContigo mediante credenciales individuales, validando su identidad, rol y estado de cuenta.

También se busca garantizar la recuperación de sesiones al recargar la aplicación y evitar accesos desde formularios que no correspondan al rol del usuario.

## 3. Decisión de diseño

Durante la identificación de las necesidades del centro educativo CEB Nueva Honduras, se determinó que los estudiantes de tercer grado no disponen de correos electrónicos personales ni carnets estudiantiles.

Por esta razón, se decidió implementar dos modalidades de acceso:

| Usuario | Credenciales |
| --- | --- |
| Estudiante | Nombre de usuario y contraseña |
| Docente | Correo electrónico y contraseña |

Para los estudiantes, el sistema transforma internamente el nombre de usuario en un identificador con formato de correo electrónico compatible con Supabase Auth.

Ejemplo:

- Nombre de usuario: alumno123.
- Identificador interno: alumno123@estudiantes.leocontigo.invalid.

El estudiante no necesita conocer este identificador interno ni disponer de una cuenta de correo electrónico real.

La generación automática de nombres de usuario y la creación de cuentas desde el panel docente se implementarán en una etapa posterior.

## 4. Implementación técnica

Se incorporaron los siguientes archivos:

| Archivo | Responsabilidad |
| --- | --- |
| src/autenticacion/perfilUsuario.ts | Definir los tipos y estructura del perfil de usuario. |
| src/autenticacion/servicioAutenticacion.ts | Gestionar el inicio, cierre y recuperación de sesiones. |
| src/autenticacion/identificadorEstudiante.ts | Validar y transformar el nombre de usuario estudiantil. |
| src/autenticacion/servicioAutenticacion.test.ts | Verificar la lógica del servicio de autenticación. |
| src/autenticacion/identificadorEstudiante.test.ts | Verificar la transformación y validación de identificadores. |
| src/interfaz/pantallaLogin.ts | Mostrar y gestionar los formularios de acceso. |
| src/interfaz/pantallaLogin.css | Definir los estilos de las pantallas de autenticación. |

También se modificaron los archivos:

- src/main.ts.
- src/interfaz/pantallaInicio.ts.

Estas modificaciones permiten integrar los formularios de acceso, gestionar la navegación y recuperar la sesión al iniciar la aplicación.

## 5. Principios de ingeniería de software aplicados

### Separación de responsabilidades

La interfaz de usuario, la autenticación, la transformación de identificadores y las pruebas se mantienen en archivos independientes.

Esto facilita el mantenimiento y evita concentrar toda la lógica en un único archivo.

### SOLID: principio de responsabilidad única (SRP)

Cada módulo tiene una responsabilidad específica.

Por ejemplo, identificadorEstudiante.ts se encarga exclusivamente de validar y transformar los nombres de usuario estudiantiles.

### DRY (Don't Repeat Yourself)

Se reutiliza la función iniciarSesion para realizar la autenticación mediante Supabase.

La función iniciarSesionEstudiante transforma el identificador y reutiliza el mecanismo de autenticación existente.

### KISS (Keep It Simple, Stupid)

Se aprovechan los mecanismos de autenticación proporcionados por Supabase en lugar de implementar un sistema propio de almacenamiento de contraseñas y generación de tokens.

### Fail Fast

Los nombres de usuario con formatos inválidos se rechazan antes de realizar una solicitud de autenticación.

También se rechazan los perfiles inexistentes, desactivados o con roles no válidos.

### Defensa en profundidad

La aplicación valida los roles de los usuarios y la base de datos dispone de políticas Row Level Security (RLS).

Las validaciones de la interfaz no sustituyen los controles de autorización de la base de datos.

## 6. Pruebas manuales

Las pruebas se realizaron desde el navegador utilizando cuentas ficticias creadas en Supabase.

### PA-01: Inicio de sesión estudiantil

- Acción: ingresar un nombre de usuario y contraseña válidos.
- Resultado esperado: permitir el acceso y mostrar el nombre del estudiante.
- Resultado obtenido: se mostró el mensaje "¡Hola, Lucas!" y el rol estudiante.
- Estado: APROBADA.

### PA-02: Inicio de sesión docente

- Acción: ingresar el correo electrónico y contraseña de una cuenta docente de prueba.
- Resultado esperado: permitir el acceso y mostrar el perfil docente.
- Resultado obtenido: se mostró el mensaje "¡Hola, Docente!" y el rol docente.
- Estado: APROBADA.

### PA-03: Credenciales estudiantiles incorrectas

- Acción: ingresar credenciales estudiantiles no válidas.
- Resultado esperado: rechazar el inicio de sesión.
- Resultado obtenido: se mostró el mensaje "Credenciales incorrectas o acceso no disponible".
- Estado: APROBADA.

### PA-04: Credenciales docentes incorrectas

- Acción: ingresar credenciales docentes no válidas.
- Resultado esperado: rechazar el inicio de sesión.
- Resultado obtenido: se mostró el mensaje de credenciales incorrectas.
- Estado: APROBADA.

### PA-05: Cierre de sesión

- Acción: seleccionar el botón Cerrar sesión.
- Resultado esperado: finalizar la sesión y regresar al inicio público.
- Resultado obtenido: la aplicación regresó correctamente a la pantalla de bienvenida.
- Estado: APROBADA.

### PA-06: Recuperación de sesión estudiantil

- Acción: presionar F5 después de iniciar sesión como estudiante.
- Resultado esperado: conservar la sesión activa y recuperar el perfil.
- Resultado obtenido: se mostró temporalmente el mensaje "Preparando tu aventura" y posteriormente se recuperó el área privada.
- Estado: APROBADA.

### PA-07: Recuperación de sesión docente

- Acción: presionar F5 después de iniciar sesión como docente.
- Resultado esperado: conservar la sesión activa.
- Resultado obtenido: el usuario permaneció en el área privada.
- Estado: APROBADA.

### PA-08: Recarga después del cierre de sesión

- Acción: cerrar sesión y posteriormente presionar F5.
- Resultado esperado: permanecer en la pantalla de inicio público.
- Resultado obtenido: no se restauró la sesión anterior.
- Estado: APROBADA.

### PA-09: Restricción de acceso por rol

- Acción: utilizar las credenciales válidas de un estudiante en el formulario de acceso docente.
- Resultado esperado: rechazar el acceso por incompatibilidad de rol.
- Resultado obtenido: se mostró el mensaje "Esta cuenta no tiene acceso al área docente".
- Estado: APROBADA.

### PA-10: Recarga después de un acceso denegado

- Acción: presionar F5 después de intentar acceder al área docente con una cuenta estudiantil.
- Resultado esperado: regresar al inicio público sin restaurar la sesión rechazada.
- Resultado obtenido: la aplicación regresó a la pantalla de bienvenida.
- Estado: APROBADA.

### Resumen de pruebas manuales

| Resultado | Cantidad |
| --- | ---: |
| Pruebas realizadas | 10 |
| Pruebas aprobadas | 10 |
| Pruebas fallidas en la verificación final | 0 |

## 7. Defecto identificado y corregido

### Descripción del problema

Durante las pruebas manuales se identificó que, al presionar F5 después de iniciar sesión, la aplicación regresaba a la pantalla de bienvenida.

### Causa raíz

La aplicación ejecutaba directamente la función irAlInicio al cargarse, sin comprobar previamente si existía una sesión activa en Supabase.

Esto provocaba que la interfaz no restaurara el área privada del usuario, aunque pudiera existir una sesión almacenada.

### Solución implementada

Se incorporó la función recuperarSesion, que realiza las siguientes operaciones:

1. Consulta si existe una sesión mediante getSession.
2. Verifica la identidad del usuario mediante getUser.
3. Consulta el perfil asociado en la base de datos.
4. Valida el estado y rol del usuario.
5. Devuelve el perfil correspondiente cuando la sesión es válida.

Durante este proceso, la interfaz muestra una pantalla de espera.

Si existe una sesión válida, se recupera el área privada. Si no existe una sesión, se muestra el inicio público.

### Verificación de la corrección

Se repitieron las pruebas de recarga del navegador con cuentas estudiantiles y docentes.

También se verificó la recarga después de cerrar sesión y después de un acceso denegado por incompatibilidad de rol.

Los resultados fueron satisfactorios.

### Commit asociado

f162b1f - fix(autenticacion): restaurar sesion al recargar la pagina

## 8. Pruebas automatizadas

Las pruebas unitarias fueron implementadas utilizando Vitest.

Se utilizaron mocks para simular las respuestas de Supabase, permitiendo verificar la lógica de autenticación sin depender de una conexión externa ni utilizar credenciales reales.

### Distribución de pruebas

| Archivo | Pruebas aprobadas |
| --- | ---: |
| esRespuestaCorrecta.test.ts | 2 |
| calcularPuntaje.test.ts | 5 |
| obtenerResultado.test.ts | 8 |
| identificadorEstudiante.test.ts | 10 |
| servicioAutenticacion.test.ts | 21 |
| Total | 46 |

### Escenarios verificados

- Inicio de sesión con credenciales válidas.
- Rechazo de credenciales incorrectas.
- Normalización de identificadores.
- Validación del formato de nombres de usuario.
- Rechazo de perfiles inexistentes.
- Rechazo de cuentas desactivadas.
- Rechazo de roles inválidos.
- Restricción del acceso estudiantil por rol.
- Cierre de sesión.
- Manejo de errores durante el cierre de sesión.
- Recuperación de sesiones válidas.
- Ausencia de una sesión activa.
- Errores durante la recuperación de sesión.
- Sesiones que no pueden verificarse.

### Comando ejecutado

    npm test

### Resultado obtenido

    Test Files  5 passed (5)
    Tests       46 passed (46)
    Duration    458ms

Resultado: APROBADO.

Se conservaron las 15 pruebas existentes del módulo de evaluación y se incorporaron 31 pruebas relacionadas con la autenticación.

El porcentaje de pruebas ejecutadas satisfactoriamente fue del 100%.

Este porcentaje representa las pruebas aprobadas, no el porcentaje de cobertura del código fuente.

## 9. Compilación de producción

Se ejecutó el siguiente comando:

    npm run build

La compilación de TypeScript y Vite finalizó correctamente.

- Resultado: compilación exitosa.
- Tiempo registrado: 409 ms.
- Estado: APROBADO.

## 10. Seguridad

Durante la implementación se consideraron las siguientes medidas:

- Utilización de Supabase Auth para gestionar las credenciales.
- Validación del perfil y rol del usuario autenticado.
- Verificación de la identidad durante la recuperación de sesión.
- Rechazo de cuentas desactivadas.
- Uso de políticas RLS en la base de datos.
- Exclusión de archivos locales de configuración mediante .gitignore.
- Uso de cuentas ficticias durante las pruebas.
- Ausencia de contraseñas reales en las pruebas unitarias y en esta documentación.

Las operaciones administrativas de creación de usuarios deberán ejecutarse mediante un componente backend autorizado, sin exponer claves secretas en el navegador.

## 11. Control de versiones

Se realizaron los siguientes commits:

| Commit | Descripción |
| --- | --- |
| af7303f | feat(autenticacion): implementar servicio de inicio y cierre de sesion |
| ff844e7 | test(autenticacion): verificar inicio de sesion y validacion de perfiles |
| 6c75276 | feat(autenticacion): permitir acceso con usuario estudiantil |
| ce66b41 | feat(autenticacion): integrar pantallas de acceso estudiantil y docente |
| f162b1f | fix(autenticacion): restaurar sesion al recargar la pagina |

Se utilizó la convención Conventional Commits para identificar el tipo y alcance de cada modificación.

Los cambios se desarrollaron en una rama independiente de main.

La integración definitiva estará sujeta a las reglas de protección de la rama principal y a las verificaciones de GitHub Actions.

## 12. Limitaciones y trabajo pendiente

La implementación actual constituye la primera etapa del módulo de autenticación.

Quedan pendientes las siguientes funcionalidades y verificaciones:

- Generación automática de nombres de usuario estudiantiles únicos.
- Creación de cuentas desde el panel docente mediante un backend autorizado.
- Recuperación y restablecimiento de contraseñas.
- Desarrollo de los paneles privados según el rol del usuario.
- Mejora del tratamiento de sesiones inválidas almacenadas.
- Manejo de interrupciones temporales de conexión.
- Pruebas adicionales de integración y seguridad.
- Verificación de la expiración de sesiones.
- Gestión de sesiones en dispositivos compartidos.

Las pruebas unitarias con mocks no sustituyen las pruebas de integración con Supabase ni las verificaciones de seguridad de las políticas RLS.

## 13. Conclusión

Las pruebas realizadas permitieron verificar el funcionamiento inicial de la autenticación estudiantil y docente, incluyendo el inicio y cierre de sesión, la validación de perfiles y la recuperación de sesiones.

Durante el desarrollo se identificó y corrigió un defecto relacionado con la recarga de la aplicación.

Se obtuvieron 46 pruebas unitarias aprobadas, 10 pruebas manuales satisfactorias en la verificación final y una compilación de producción exitosa.

Estos resultados establecen una base para continuar con el desarrollo de las funcionalidades privadas de LeoContigo.

## 14. Disclosure de IA

Se utilizó ChatGPT como herramienta de apoyo para el diseño, comprensión, implementación, revisión y documentación del módulo de autenticación.

La autora del proyecto participó en la toma de decisiones, realizó las modificaciones en el entorno de desarrollo, ejecutó las pruebas automatizadas y manuales, verificó los resultados en Supabase y gestionó los commits mediante Git.

La inteligencia artificial se utilizó como apoyo durante el proceso de aprendizaje y desarrollo, manteniendo la supervisión humana sobre las decisiones y los resultados obtenidos.
