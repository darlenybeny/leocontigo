import { assertEquals } from "@std/assert";
import type { createClient } from "@supabase/supabase-js";
import { procesarSolicitud } from "./index.ts";

const datosValidos = {
  nombres: "Maria",
  apellidos: "Prueba",
  correo: "docente@example.com",
  contrasena: "Docente123!"
};

interface OpcionesSimulacion {
  rol?: string;
  activo?: boolean;
  sesionInvalida?: boolean;
  sinPerfil?: boolean;
  errorPerfil?: boolean;
  errorCuenta?: string;
  errorRegistro?: boolean;
  excepcionRegistro?: boolean;
  perfilExistente?: boolean;
  errorConsulta?: boolean;
  errorCompensacion?: boolean;
}

function crearSimulacion(
  opciones: OpcionesSimulacion = {}
) {
  const llamadas = {
    cuentasCreadas: 0,
    perfilesInsertados: 0,
    cuentasEliminadas: 0,
    datosCuenta: null as Record<string, unknown> | null,
    datosPerfil: null as Record<string, unknown> | null
  };

  const clienteUsuario = {
    auth: {
      getUser: () => Promise.resolve({
        data: {
          user: opciones.sesionInvalida
            ? null
            : { id: "administrador-prueba" }
        },
        error: opciones.sesionInvalida
          ? { message: "Sesion invalida" }
          : null
      })
    },

    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => Promise.resolve({
            data: opciones.sinPerfil
              ? null
              : {
                  rol: opciones.rol ?? "administrador",
                  activo: opciones.activo ?? true
                },
            error: opciones.errorPerfil
              ? { message: "Error de consulta" }
              : null
          })
        })
      })
    })
  };

  const clienteAdmin = {
    auth: {
      admin: {
        createUser: (datos: Record<string, unknown>) => {
          llamadas.cuentasCreadas++;
          llamadas.datosCuenta = datos;

          return Promise.resolve({
            data: {
              user: opciones.errorCuenta
                ? null
                : { id: "docente-prueba" }
            },
            error: opciones.errorCuenta
              ? { code: opciones.errorCuenta }
              : null
          });
        },

        deleteUser: (_id: string) => {
          llamadas.cuentasEliminadas++;

          return Promise.resolve({
            error: opciones.errorCompensacion
              ? { message: "Error de compensacion" }
              : null
          });
        }
      }
    },

    from: () => ({
      insert: (datos: Record<string, unknown>) => {
        llamadas.perfilesInsertados++;
        llamadas.datosPerfil = datos;

        if (opciones.excepcionRegistro) {
          return Promise.reject(
            new Error("Error de comunicacion")
          );
        }

        return Promise.resolve({
          error: opciones.errorRegistro
            ? { message: "Error de registro" }
            : null
        });
      },

      select: () => ({
        eq: () => ({
          maybeSingle: () => Promise.resolve({
            data: opciones.perfilExistente
              ? { id: "docente-prueba" }
              : null,
            error: opciones.errorConsulta
              ? { message: "Error de consulta" }
              : null
          })
        })
      })
    })
  };

  const crearCliente = (
    (_url: string, clave: string) =>
      clave === "clave-servicio-prueba"
        ? clienteAdmin
        : clienteUsuario
  ) as unknown as typeof createClient;

  return { crearCliente, llamadas };
}

function obtenerVariable(
  nombre: string
): string | undefined {
  const variables: Record<string, string> = {
    SUPABASE_URL: "https://example.com",
    SUPABASE_ANON_KEY: "clave-publica-prueba",
    SUPABASE_SERVICE_ROLE_KEY: "clave-servicio-prueba"
  };

  return variables[nombre];
}

function crearSolicitud(
  datos: unknown = datosValidos,
  token: string | null = "Bearer token-prueba"
): Request {
  const encabezados = new Headers({
    "Content-Type": "application/json"
  });

  if (token !== null) {
    encabezados.set("Authorization", token);
  }

  return new Request("https://example.com", {
    method: "POST",
    headers: encabezados,
    body: JSON.stringify(datos)
  });
}

Deno.test("Responde correctamente a solicitudes OPTIONS", async () => {
  const { crearCliente } = crearSimulacion();

  const respuesta = await procesarSolicitud(
    new Request("https://example.com", {
      method: "OPTIONS"
    }),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 204);
});

Deno.test("Rechaza metodos distintos de POST", async () => {
  const { crearCliente } = crearSimulacion();

  const respuesta = await procesarSolicitud(
    new Request("https://example.com"),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 405);
});

Deno.test("Rechaza solicitudes sin autenticacion", async () => {
  const { crearCliente, llamadas } = crearSimulacion();

  const respuesta = await procesarSolicitud(
    crearSolicitud(datosValidos, null),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 401);
  assertEquals(llamadas.cuentasCreadas, 0);
});

Deno.test("Rechaza sesiones invalidas", async () => {
  const { crearCliente, llamadas } = crearSimulacion({
    sesionInvalida: true
  });

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 401);
  assertEquals(llamadas.cuentasCreadas, 0);
});

Deno.test("Rechaza usuarios sin perfil", async () => {
  const { crearCliente, llamadas } = crearSimulacion({
    sinPerfil: true
  });

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 403);
  assertEquals(llamadas.cuentasCreadas, 0);
});

for (const rol of ["docente", "estudiante"]) {
  Deno.test(`Rechaza el registro realizado por un ${rol}`, async () => {
    const { crearCliente, llamadas } = crearSimulacion({
      rol
    });

    const respuesta = await procesarSolicitud(
      crearSolicitud(),
      crearCliente,
      obtenerVariable
    );

    assertEquals(respuesta.status, 403);
    assertEquals(llamadas.cuentasCreadas, 0);
  });
}

Deno.test("Rechaza administradores inactivos", async () => {
  const { crearCliente, llamadas } = crearSimulacion({
    activo: false
  });

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 403);
  assertEquals(llamadas.cuentasCreadas, 0);
});

Deno.test("Maneja errores al consultar el perfil", async () => {
  const { crearCliente, llamadas } = crearSimulacion({
    errorPerfil: true
  });

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 500);
  assertEquals(llamadas.cuentasCreadas, 0);
});

Deno.test("Rechaza datos de registro invalidos", async () => {
  const { crearCliente, llamadas } = crearSimulacion();

  const respuesta = await procesarSolicitud(
    crearSolicitud({
      ...datosValidos,
      correo: "invalido"
    }),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 400);
  assertEquals(llamadas.cuentasCreadas, 0);
});

Deno.test("Rechaza solicitudes con JSON invalido", async () => {
  const { crearCliente, llamadas } = crearSimulacion();

  const solicitud = new Request("https://example.com", {
    method: "POST",
    headers: {
      Authorization: "Bearer token-prueba",
      "Content-Type": "application/json"
    },
    body: "{"
  });

  const respuesta = await procesarSolicitud(
    solicitud,
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 400);
  assertEquals(llamadas.cuentasCreadas, 0);
});

Deno.test("Rechaza registros sin clave de servicio", async () => {
  const { crearCliente, llamadas } = crearSimulacion();

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    (nombre) => nombre === "SUPABASE_SERVICE_ROLE_KEY"
      ? undefined
      : obtenerVariable(nombre)
  );

  assertEquals(respuesta.status, 500);
  assertEquals(llamadas.cuentasCreadas, 0);
});

Deno.test("Permite registrar docentes a un administrador activo", async () => {
  const { crearCliente, llamadas } = crearSimulacion();

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 201);
  assertEquals(llamadas.cuentasCreadas, 1);
  assertEquals(llamadas.perfilesInsertados, 1);
  assertEquals(llamadas.cuentasEliminadas, 0);

  assertEquals(await respuesta.json(), {
    mensaje: "Docente registrado correctamente",
    docenteId: "docente-prueba",
    correo: "docente@example.com"
  });
});

Deno.test("Normaliza correo, nombres y apellidos", async () => {
  const { crearCliente, llamadas } = crearSimulacion();

  const respuesta = await procesarSolicitud(
    crearSolicitud({
      ...datosValidos,
      nombres: " Maria ",
      apellidos: " Prueba ",
      correo: " DOCENTE@EXAMPLE.COM "
    }),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 201);
  assertEquals(
    llamadas.datosCuenta?.email,
    "docente@example.com"
  );
  assertEquals(llamadas.datosPerfil?.nombres, "Maria");
  assertEquals(llamadas.datosPerfil?.apellidos, "Prueba");
});

Deno.test("Impide la manipulacion del rol y la seccion", async () => {
  const { crearCliente, llamadas } = crearSimulacion();

  const respuesta = await procesarSolicitud(
    crearSolicitud({
      ...datosValidos,
      rol: "administrador",
      seccion_id: 4,
      activo: false
    }),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 201);
  assertEquals(llamadas.datosPerfil?.rol, "docente");
  assertEquals(llamadas.datosPerfil?.seccion_id, null);
  assertEquals(llamadas.datosPerfil?.activo, true);
});

for (const codigo of [
  "email_exists",
  "user_already_exists"
]) {
  Deno.test(`Rechaza correos duplicados: ${codigo}`, async () => {
    const { crearCliente, llamadas } = crearSimulacion({
      errorCuenta: codigo
    });

    const respuesta = await procesarSolicitud(
      crearSolicitud(),
      crearCliente,
      obtenerVariable
    );

    assertEquals(respuesta.status, 409);
    assertEquals(llamadas.perfilesInsertados, 0);
  });
}

Deno.test("Maneja errores al crear la cuenta", async () => {
  const { crearCliente, llamadas } = crearSimulacion({
    errorCuenta: "unexpected_failure"
  });

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 500);
  assertEquals(llamadas.perfilesInsertados, 0);
});

Deno.test("Elimina la cuenta si falla el registro del perfil", async () => {
  const { crearCliente, llamadas } = crearSimulacion({
    errorRegistro: true
  });

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 500);
  assertEquals(llamadas.cuentasEliminadas, 1);
});

Deno.test("Compensa una excepcion cuando no existe el perfil", async () => {
  const { crearCliente, llamadas } = crearSimulacion({
    excepcionRegistro: true,
    perfilExistente: false
  });

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 500);
  assertEquals(llamadas.cuentasEliminadas, 1);
});

Deno.test("Conserva la cuenta cuando el perfil ya fue registrado", async () => {
  const { crearCliente, llamadas } = crearSimulacion({
    excepcionRegistro: true,
    perfilExistente: true
  });

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 201);
  assertEquals(llamadas.cuentasEliminadas, 0);
});

Deno.test("No elimina la cuenta si el estado del perfil es incierto", async () => {
  const { crearCliente, llamadas } = crearSimulacion({
    excepcionRegistro: true,
    errorConsulta: true
  });

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 500);
  assertEquals(llamadas.cuentasEliminadas, 0);
});

Deno.test("Maneja errores durante la compensacion", async () => {
  const { crearCliente, llamadas } = crearSimulacion({
    errorRegistro: true,
    errorCompensacion: true
  });

  const respuesta = await procesarSolicitud(
    crearSolicitud(),
    crearCliente,
    obtenerVariable
  );

  assertEquals(respuesta.status, 500);
  assertEquals(llamadas.cuentasEliminadas, 1);
});