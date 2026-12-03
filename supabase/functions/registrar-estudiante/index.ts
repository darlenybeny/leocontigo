import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { validarEstudiante } from "./validarEstudiante.ts";

const encabezadosCors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function responder(
  contenido: Record<string, unknown>,
  estado: number
): Response {
  return Response.json(contenido, {
    status: estado,
    headers: encabezadosCors,
  });
}

export async function procesarSolicitud(
  solicitud: Request,
  crearCliente: typeof createClient = createClient,
  obtenerVariable: (nombre: string) => string | undefined =
    (nombre) => Deno.env.get(nombre)
): Promise<Response> {
  if (solicitud.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: encabezadosCors,
    });
  }

  if (solicitud.method !== "POST") {
    return responder({ error: "Metodo no permitido" }, 405);
  }

  try {
    const autorizacion = solicitud.headers.get("Authorization");

    if (!autorizacion?.startsWith("Bearer ")) {
      return responder({ error: "Debes iniciar sesion" }, 401);
    }

    const token = autorizacion.slice(7).trim();

    if (!token) {
      return responder({ error: "Sesion invalida" }, 401);
    }

    const url = obtenerVariable("SUPABASE_URL");
    const clavePublica = obtenerVariable("SUPABASE_ANON_KEY");

    if (!url || !clavePublica) {
      return responder(
        { error: "Configuracion del servidor incompleta" },
        500
      );
    }

    const supabase = crearCliente(url, clavePublica, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return responder({ error: "Sesion invalida" }, 401);
    }

    const { data: perfil, error: errorPerfil } = await supabase
      .from("perfiles")
      .select("rol, activo")
      .eq("id", data.user.id)
      .maybeSingle();

    if (errorPerfil) {
      return responder(
        { error: "No se pudo verificar el perfil" },
        500
      );
    }

    if (!perfil || perfil.rol !== "docente" || !perfil.activo) {
      return responder(
        { error: "No tienes permiso para registrar estudiantes" },
        403
      );
    }

    let datos: unknown;

    try {
      datos = await solicitud.json();
    } catch {
      return responder(
        { error: "Formato de solicitud invalido" },
        400
      );
    }

    if (!validarEstudiante(datos)) {
      return responder(
        { error: "Los datos del estudiante no son validos" },
        400
      );
    }

    const { data: asignacion, error: errorAsignacion } =
      await supabase
        .from("docentes_secciones")
        .select("seccion_id")
        .eq("docente_id", data.user.id)
        .eq("seccion_id", datos.seccionId)
        .maybeSingle();

    if (errorAsignacion) {
      return responder(
        { error: "No se pudo verificar la seccion" },
        500
      );
    }

    if (!asignacion) {
      return responder(
        { error: "No tienes permiso sobre esta seccion" },
        403
      );
    }

    const claveServicio = obtenerVariable(
      "SUPABASE_SERVICE_ROLE_KEY"
    );

    if (!claveServicio) {
      return responder(
        { error: "Configuracion del servidor incompleta" },
        500
      );
    }

    const supabaseAdmin = crearCliente(url, claveServicio, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const usuarioNormalizado = datos.usuario
      .trim()
      .toLowerCase();

    const correo =
      `${usuarioNormalizado}@estudiantes.leocontigo.invalid`;

    const { data: cuenta, error: errorCuenta } =
      await supabaseAdmin.auth.admin.createUser({
        email: correo,
        password: datos.contrasena,
        email_confirm: true,
      });

    if (errorCuenta || !cuenta.user) {
      if (
        errorCuenta?.code === "email_exists" ||
        errorCuenta?.code === "user_already_exists"
      ) {
        return responder(
          { error: "El nombre de usuario ya existe" },
          409
        );
      }

      return responder(
        { error: "No se pudo crear la cuenta" },
        500
      );
    }

    
    let errorRegistro: unknown = null;

    try {
      const resultado = await supabaseAdmin
        .from("perfiles")
        .insert({
          id: cuenta.user.id,
          nombres: datos.nombres.trim(),
          apellidos: datos.apellidos.trim(),
          rol: "estudiante",
          seccion_id: datos.seccionId,
          activo: true,
        });

      errorRegistro = resultado.error;
    } catch {
      const { data: perfilExistente, error: errorConsulta } =
        await supabaseAdmin
          .from("perfiles")
          .select("id")
          .eq("id", cuenta.user.id)
          .maybeSingle();

      if (errorConsulta) {
        console.error(
          "Estado del registro incierto:",
          cuenta.user.id
        );

        return responder(
          { error: "No se pudo confirmar el registro" },
          500
        );
      }

      if (!perfilExistente) {
        errorRegistro = new Error(
          "No se encontro el perfil del estudiante"
        );
      }
    }

    if (errorRegistro) {
      const { error: errorCompensacion } =
        await supabaseAdmin.auth.admin.deleteUser(
          cuenta.user.id
        );

      if (errorCompensacion) {
        console.error(
          "No se pudo eliminar la cuenta incompleta:",
          cuenta.user.id
        );
      }

      return responder(
        { error: "No se pudo completar el registro" },
        500
      );
    }

    return responder(
      {
        mensaje: "Estudiante registrado correctamente",
        estudianteId: cuenta.user.id,
        usuario: usuarioNormalizado,
      },
      201
    );
  } catch {
    return responder(
      { error: "Ocurrio un error interno del servidor" },
      500
    );
  }
}

if (import.meta.main) {
  Deno.serve((solicitud) => procesarSolicitud(solicitud));
}