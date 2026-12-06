import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "../infraestructura/supabase";
import type {
  DatosRegistroDocente,
  ResultadoRegistroDocente
} from "./docenteAdministrador";

function esResultadoValido(
  datos: unknown
): datos is ResultadoRegistroDocente {
  if (typeof datos !== "object" || datos === null) {
    return false;
  }

  const resultado = datos as Record<string, unknown>;

  return (
    typeof resultado.mensaje === "string" &&
    typeof resultado.docenteId === "string" &&
    typeof resultado.correo === "string"
  );
}

export async function registrarDocente(
  datos: DatosRegistroDocente
): Promise<ResultadoRegistroDocente> {
  const { data, error } = await supabase.functions.invoke(
    "registrar-docente",
    {
      body: {
        nombres: datos.nombres.trim(),
        apellidos: datos.apellidos.trim(),
        correo: datos.correo.trim().toLowerCase(),
        contrasena: datos.contrasena
      }
    }
  );

  if (error) {
    if (error instanceof FunctionsHttpError) {
      switch (error.context.status) {
        case 400:
          throw new Error(
            "Revisa los datos ingresados del docente."
          );

        case 401:
          throw new Error(
            "Tu sesión no es válida. Inicia sesión nuevamente."
          );

        case 403:
          throw new Error(
            "No tienes permiso para registrar docentes."
          );

        case 409:
          throw new Error(
            "El correo electrónico ya está registrado."
          );
      }
    }

    throw new Error(
      "No se pudo registrar al docente. Inténtalo nuevamente."
    );
  }

  if (!esResultadoValido(data)) {
    throw new Error(
      "El servidor devolvió una respuesta inesperada."
    );
  }

  return data;
}