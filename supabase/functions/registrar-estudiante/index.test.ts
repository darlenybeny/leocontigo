import { procesarSolicitud } from "./index.ts";
import type { createClient } from "npm:@supabase/supabase-js@2";

const URL_FUNCION =
  "http://localhost/registrar-estudiante";

Deno.test("Permite solicitudes OPTIONS para CORS", async () => {
  const solicitud = new Request(URL_FUNCION, {
    method: "OPTIONS",
  });

  const respuesta = await procesarSolicitud(solicitud);

  if (respuesta.status !== 204) {
    throw new Error("Se esperaba el estado 204");
  }

  if (!respuesta.headers.has("Access-Control-Allow-Origin")) {
    throw new Error("Faltan los encabezados CORS");
  }
});

Deno.test("Rechaza solicitudes con metodo GET", async () => {
  const solicitud = new Request(URL_FUNCION, {
    method: "GET",
  });

  const respuesta = await procesarSolicitud(solicitud);

  if (respuesta.status !== 405) {
    throw new Error("Se esperaba el estado 405");
  }
});

Deno.test("Rechaza solicitudes sin autenticacion", async () => {
  const solicitud = new Request(URL_FUNCION, {
    method: "POST",
  });

  const respuesta = await procesarSolicitud(solicitud);

  if (respuesta.status !== 401) {
    throw new Error("Se esperaba el estado 401");
  }
});

Deno.test("Rechaza solicitudes con token vacio", async () => {
  const solicitud = new Request(URL_FUNCION, {
    method: "POST",
    headers: {
      Authorization: "Bearer ",
    },
  });

  const respuesta = await procesarSolicitud(solicitud);

  if (respuesta.status !== 401) {
    throw new Error("Se esperaba el estado 401");
  }
});

Deno.test("Controla la ausencia de variables de entorno", async () => {
  const solicitud = new Request(URL_FUNCION, {
    method: "POST",
    headers: {
      Authorization: "Bearer token-prueba",
    },
  });

  const respuesta = await procesarSolicitud(
    solicitud,
    undefined,
    () => undefined
  );

  if (respuesta.status !== 500) {
    throw new Error("Se esperaba el estado 500");
  }
});
function simularSupabase(
  usuarioValido: boolean,
  perfil: { rol: string; activo: boolean } | null,
  seccionAutorizada = false
) {
  const cliente = {
    auth: {
      getUser: async () => ({
        data: {
          user: usuarioValido
            ? { id: "usuario-prueba" }
            : null,
        },
        error: usuarioValido
          ? null
          : { message: "Token invalido" },
      }),
    },
    from: (tabla: string) => {
      if (tabla === "perfiles") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: perfil,
                error: null,
              }),
            }),
          }),
        };
      }

      if (tabla === "docentes_secciones") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: seccionAutorizada
                    ? { seccion_id: 4 }
                    : null,
                  error: null,
                }),
              }),
            }),
          }),
        };
      }

      throw new Error("Tabla no contemplada en el mock");
    },
  };

  return (() => cliente) as unknown as typeof createClient;
}

function obtenerVariableSimulada(nombre: string) {
  if (nombre === "SUPABASE_URL") {
    return "https://prueba.supabase.co";
  }

  if (nombre === "SUPABASE_ANON_KEY") {
    return "clave-publica-simulada";
  }

  return undefined;
}

function crearSolicitudAutenticada(): Request {
  return new Request(URL_FUNCION, {
    method: "POST",
    headers: {
      Authorization: "Bearer token-prueba",
    },
  });
}

Deno.test("Rechaza un token invalido", async () => {
  const respuesta = await procesarSolicitud(
    crearSolicitudAutenticada(),
    simularSupabase(false, null),
    obtenerVariableSimulada
  );

  if (respuesta.status !== 401) {
    throw new Error("Se esperaba el estado 401");
  }
});

Deno.test("Impide que un estudiante registre estudiantes", async () => {
  const respuesta = await procesarSolicitud(
    crearSolicitudAutenticada(),
    simularSupabase(true, {
      rol: "estudiante",
      activo: true,
    }),
    obtenerVariableSimulada
  );

  if (respuesta.status !== 403) {
    throw new Error("Se esperaba el estado 403");
  }
});

Deno.test("Rechaza docentes inactivos", async () => {
  const respuesta = await procesarSolicitud(
    crearSolicitudAutenticada(),
    simularSupabase(true, {
      rol: "docente",
      activo: false,
    }),
    obtenerVariableSimulada
  );

  if (respuesta.status !== 403) {
    throw new Error("Se esperaba el estado 403");
  }
});

Deno.test("Rechaza usuarios sin perfil", async () => {
  const respuesta = await procesarSolicitud(
    crearSolicitudAutenticada(),
    simularSupabase(true, null),
    obtenerVariableSimulada
  );

  if (respuesta.status !== 403) {
    throw new Error("Se esperaba el estado 403");
  }
});

Deno.test("Impide el registro desde el rol administrador", async () => {
  const respuesta = await procesarSolicitud(
    crearSolicitudAutenticada(),
    simularSupabase(true, {
      rol: "administrador",
      activo: true,
    }),
    obtenerVariableSimulada
  );

  if (respuesta.status !== 403) {
    throw new Error("Se esperaba el estado 403");
  }
});

function crearSolicitudConDatos(
  datos: Record<string, unknown>
): Request {
  return new Request(URL_FUNCION, {
    method: "POST",
    headers: {
      Authorization: "Bearer token-prueba",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });
}

const datosEstudiantePrueba = {
  nombres: "Lucas Daniel",
  apellidos: "Perez Lopez",
  usuario: "lucas2026",
  contrasena: "Prueba2026!",
  seccionId: 4,
};

Deno.test("Rechaza datos invalidos del estudiante", async () => {
  const respuesta = await procesarSolicitud(
    crearSolicitudConDatos({
      ...datosEstudiantePrueba,
      nombres: "",
    }),
    simularSupabase(true, {
      rol: "docente",
      activo: true,
    }),
    obtenerVariableSimulada
  );

  if (respuesta.status !== 400) {
    throw new Error("Se esperaba el estado 400");
  }
});

Deno.test("Impide registrar en una seccion no asignada", async () => {
  const respuesta = await procesarSolicitud(
    crearSolicitudConDatos({
      ...datosEstudiantePrueba,
      seccionId: 5,
    }),
    simularSupabase(
      true,
      { rol: "docente", activo: true },
      false
    ),
    obtenerVariableSimulada
  );

  if (respuesta.status !== 403) {
    throw new Error("Se esperaba el estado 403");
  }
});

Deno.test("Controla la ausencia de la clave administrativa", async () => {
  const respuesta = await procesarSolicitud(
    crearSolicitudConDatos(datosEstudiantePrueba),
    simularSupabase(
      true,
      { rol: "docente", activo: true },
      true
    ),
    obtenerVariableSimulada
  );

  if (respuesta.status !== 500) {
    throw new Error("Se esperaba el estado 500");
  }

  const contenido = await respuesta.json();

  if (contenido.error !== "Configuracion del servidor incompleta") {
    throw new Error("No se detecto la configuracion incompleta");
  }
});

function simularRegistro(
  opciones: {
    usuarioDuplicado?: boolean;
    errorPerfil?: boolean;
    errorCompensacion?: boolean;
    excepcionPerfil?: boolean;
  } = {}
) {
  const operaciones = {
  cuentaCreada: false,
  perfilGuardado: false,
  cuentaEliminada: false,
  compensacionIntentada: false,
};

  const clienteAdmin = {
    auth: {
      admin: {
        createUser: async () => {
          if (opciones.usuarioDuplicado) {
            return {
              data: { user: null },
              error: { code: "email_exists" },
            };
          }

          operaciones.cuentaCreada = true;

          return {
            data: {
              user: { id: "estudiante-prueba" },
            },
            error: null,
          };
        },

        deleteUser: async () => {
  operaciones.compensacionIntentada = true;

  if (opciones.errorCompensacion) {
    return {
      error: { message: "Error al eliminar la cuenta" },
    };
  }

  operaciones.cuentaEliminada = true;
  return { error: null };
},
      },
    },

    from: () => ({
  select: () => ({
    eq: () => ({
      maybeSingle: async () => ({
        data: operaciones.perfilGuardado
          ? { id: "estudiante-prueba" }
          : null,
        error: null,
      }),
    }),
  }),

  insert: async () => {
    if (opciones.excepcionPerfil) {
      throw new Error("Interrupcion de conexion");
    }

    if (opciones.errorPerfil) {
      return {
        error: { message: "Error de registro" },
      };
    }

    operaciones.perfilGuardado = true;
    return { error: null };
  },
}),
};
  const clienteDocente = simularSupabase(
    true,
    { rol: "docente", activo: true },
    true
  );

  const crearCliente = ((
    url: string,
    clave: string,
    opcionesCliente?: Parameters<typeof createClient>[2]
  ) => {
    if (clave === "clave-servicio-simulada") {
      return clienteAdmin;
    }

    return clienteDocente(url, clave, opcionesCliente);
  }) as unknown as typeof createClient;

  return { crearCliente, operaciones };
}

function obtenerVariablesRegistro(nombre: string) {
  if (nombre === "SUPABASE_SERVICE_ROLE_KEY") {
    return "clave-servicio-simulada";
  }

  return obtenerVariableSimulada(nombre);
}

Deno.test("Registra correctamente un estudiante", async () => {
  const { crearCliente, operaciones } = simularRegistro();

  const respuesta = await procesarSolicitud(
    crearSolicitudConDatos(datosEstudiantePrueba),
    crearCliente,
    obtenerVariablesRegistro
  );

  if (respuesta.status !== 201) {
    throw new Error("Se esperaba el estado 201");
  }

  if (!operaciones.cuentaCreada) {
    throw new Error("No se creo la cuenta");
  }

  if (!operaciones.perfilGuardado) {
    throw new Error("No se guardo el perfil");
  }

  if (operaciones.cuentaEliminada) {
    throw new Error("No se debia eliminar la cuenta");
  }
});

Deno.test("Rechaza nombres de usuario duplicados", async () => {
  const { crearCliente, operaciones } = simularRegistro({
    usuarioDuplicado: true,
  });

  const respuesta = await procesarSolicitud(
    crearSolicitudConDatos(datosEstudiantePrueba),
    crearCliente,
    obtenerVariablesRegistro
  );

  if (respuesta.status !== 409) {
    throw new Error("Se esperaba el estado 409");
  }

  if (operaciones.perfilGuardado) {
    throw new Error("No se debia guardar el perfil");
  }
});

Deno.test("Elimina la cuenta si falla el registro del perfil", async () => {
  const { crearCliente, operaciones } = simularRegistro({
    errorPerfil: true,
  });

  const respuesta = await procesarSolicitud(
    crearSolicitudConDatos(datosEstudiantePrueba),
    crearCliente,
    obtenerVariablesRegistro
  );

  if (respuesta.status !== 500) {
    throw new Error("Se esperaba el estado 500");
  }

  if (!operaciones.cuentaCreada) {
    throw new Error("Se debia crear la cuenta inicialmente");
  }

  if (!operaciones.cuentaEliminada) {
    throw new Error("No se ejecuto la compensacion");
  }
});

Deno.test("Controla el fallo de la operacion compensatoria", async () => {
  const { crearCliente, operaciones } = simularRegistro({
    errorPerfil: true,
    errorCompensacion: true,
  });

  const respuesta = await procesarSolicitud(
    crearSolicitudConDatos(datosEstudiantePrueba),
    crearCliente,
    obtenerVariablesRegistro
  );

  if (respuesta.status !== 500) {
    throw new Error("Se esperaba el estado 500");
  }

  if (!operaciones.cuentaCreada) {
    throw new Error("Se debia crear la cuenta inicialmente");
  }

  if (operaciones.perfilGuardado) {
    throw new Error("El perfil no debia guardarse");
  }

  if (!operaciones.compensacionIntentada) {
    throw new Error("Se debia intentar la compensacion");
  }

  if (operaciones.cuentaEliminada) {
    throw new Error("La eliminacion debia fallar");
  }

  const contenido = await respuesta.json();

  if (contenido.error !== "No se pudo completar el registro") {
    throw new Error("Mensaje de error incorrecto");
  }
});


Deno.test("Elimina la cuenta si ocurre una excepcion y el perfil no existe", async () => {
  const { crearCliente, operaciones } = simularRegistro({
    excepcionPerfil: true,
  });

  const respuesta = await procesarSolicitud(
    crearSolicitudConDatos(datosEstudiantePrueba),
    crearCliente,
    obtenerVariablesRegistro
  );

  if (respuesta.status !== 500) {
    throw new Error("Se esperaba el estado 500");
  }

  if (!operaciones.cuentaCreada) {
    throw new Error("Se debia crear la cuenta inicialmente");
  }

  if (operaciones.perfilGuardado) {
    throw new Error("El perfil no debia guardarse");
  }

  if (!operaciones.compensacionIntentada) {
    throw new Error("Se debia intentar la compensacion");
  }

  if (!operaciones.cuentaEliminada) {
    throw new Error("No se elimino la cuenta huerfana");
  }

  const contenido = await respuesta.json();

  if (contenido.error !== "No se pudo completar el registro") {
    throw new Error("Mensaje de error incorrecto");
  }
});
