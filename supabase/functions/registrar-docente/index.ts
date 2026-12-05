import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "@supabase/supabase-js";
import { validarDocente } from "./validarDocente.ts";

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

    if (
      !perfil ||
      perfil.rol !== "administrador" ||
      !perfil.activo
    ) {
      return responder(
        { error: "No tienes permiso para registrar docentes" },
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

    if (!validarDocente(datos)) {
      return responder(
        { error: "Los datos del docente no son validos" },
        400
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

    const correo = datos.correo.trim().toLowerCase();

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
          { error: "El correo electronico ya esta registrado" },
          409
        );
      }

      return responder(
        { error: "No se pudo crear la cuenta del docente" },
        500
      );
    }

    const docenteId = cuenta.user.id;
    let errorRegistro: unknown = null;

    try {
      const resultado = await supabaseAdmin
        .from("perfiles")
        .insert({
          id: docenteId,
          nombres: datos.nombres.trim(),
          apellidos: datos.apellidos.trim(),
          rol: "docente",
          seccion_id: null,
          activo: true,
        });

      errorRegistro = resultado.error;
    } catch {
      const { data: perfilExistente, error: errorConsulta } =
        await supabaseAdmin
          .from("perfiles")
          .select("id")
          .eq("id", docenteId)
          .maybeSingle();

      if (errorConsulta) {
        console.error(
          "Estado del registro docente incierto:",
          docenteId
        );

        return responder(
          { error: "No se pudo confirmar el registro" },
          500
        );
      }

      if (!perfilExistente) {
        errorRegistro = new Error(
          "No se encontro el perfil del docente"
        );
      }
    }

    if (errorRegistro) {
      const { error: errorCompensacion } =
        await supabaseAdmin.auth.admin.deleteUser(docenteId);

      if (errorCompensacion) {
        console.error(
          "No se pudo eliminar la cuenta docente incompleta:",
          docenteId
        );
      }

      return responder(
        { error: "No se pudo completar el registro" },
        500
      );
    }

    return responder(
      {
        mensaje: "Docente registrado correctamente",
        docenteId,
        correo,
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