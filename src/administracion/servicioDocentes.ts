import { supabase } from "../infraestructura/supabase";
import type {
  DatosDocente,
  DocenteAdministrador
} from "./docenteAdministrador";

const CAMPOS_DOCENTE = "id, nombres, apellidos, activo";
const LONGITUD_MAXIMA_NOMBRE = 100;

function validarNombre(valor: string): boolean {
  return (
    typeof valor === "string" &&
    valor.trim().length > 0 &&
    valor.trim().length <= LONGITUD_MAXIMA_NOMBRE
  );
}

export async function obtenerDocentesAdministrador():
  Promise<DocenteAdministrador[]> {

  const { data, error } = await supabase
    .from("perfiles")
    .select(CAMPOS_DOCENTE)
    .eq("rol", "docente")
    .order("apellidos", { ascending: true })
    .order("nombres", { ascending: true });

  if (error || !data) {
    throw new Error("No se pudieron obtener los docentes.");
  }

  return data;
}

export async function actualizarDatosDocente(
  id: string,
  datos: DatosDocente
): Promise<DocenteAdministrador> {

  if (
    !validarNombre(datos.nombres) ||
    !validarNombre(datos.apellidos)
  ) {
    throw new Error(
      "Los nombres y apellidos deben contener entre 1 y 100 caracteres."
    );
  }

  const { data, error } = await supabase
    .from("perfiles")
    .update({
      nombres: datos.nombres.trim(),
      apellidos: datos.apellidos.trim()
    })
    .eq("id", id)
    .eq("rol", "docente")
    .select(CAMPOS_DOCENTE)
    .single();

  if (error || !data) {
    throw new Error(
      "No se pudieron actualizar los datos del docente."
    );
  }

  return data;
}

export async function cambiarEstadoDocente(
  id: string,
  activo: boolean
): Promise<DocenteAdministrador> {

  const { data, error } = await supabase
    .from("perfiles")
    .update({ activo })
    .eq("id", id)
    .eq("rol", "docente")
    .select(CAMPOS_DOCENTE)
    .single();

  if (error || !data) {
    throw new Error(
      "No se pudo actualizar el estado del docente."
    );
  }

  return data;
}