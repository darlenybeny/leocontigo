import { supabase } from "../infraestructura/supabase";

import type {
  AsignacionDocente,
  DatosAsignacion
} from "./asignacionDocente";

const CAMPOS_ASIGNACION =
  "docente_id, seccion_id, asignado_en";

const FORMATO_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validarAsignacion(
  datos: DatosAsignacion
): void {
  if (!FORMATO_UUID.test(datos.docente_id)) {
    throw new Error("Selecciona un docente válido.");
  }

  if (
    !Number.isSafeInteger(datos.seccion_id) ||
    datos.seccion_id <= 0
  ) {
    throw new Error("Selecciona una sección válida.");
  }
}

export async function obtenerAsignacionesAdministrador():
  Promise<AsignacionDocente[]> {
  const { data, error } = await supabase
    .from("docentes_secciones")
    .select(CAMPOS_ASIGNACION)
    .order("asignado_en", { ascending: false });

  if (error || !data) {
    throw new Error(
      "No se pudieron obtener las asignaciones."
    );
  }

  return data;
}

export async function crearAsignacion(
  datos: DatosAsignacion
): Promise<AsignacionDocente> {
  validarAsignacion(datos);

  const { data, error } = await supabase
    .from("docentes_secciones")
    .insert({
      docente_id: datos.docente_id,
      seccion_id: datos.seccion_id
    })
    .select(CAMPOS_ASIGNACION)
    .single();

  if (error?.code === "23505") {
    throw new Error(
      "El docente ya está asignado a esta sección."
    );
  }

  if (error?.code === "42501") {
    throw new Error(
      "No tienes permiso para realizar esta asignación o los datos seleccionados están inactivos."
    );
  }

  if (error?.code === "23503") {
    throw new Error(
      "El docente o la sección seleccionada no es válida."
    );
  }

  if (error || !data) {
    throw new Error(
      "No se pudo crear la asignación."
    );
  }

  return data;
}

export async function retirarAsignacion(
  docenteId: string,
  seccionId: number
): Promise<void> {
  validarAsignacion({
    docente_id: docenteId,
    seccion_id: seccionId
  });

  const { data, error } = await supabase
    .from("docentes_secciones")
    .delete()
    .eq("docente_id", docenteId)
    .eq("seccion_id", seccionId)
    .select("docente_id, seccion_id");

  if (error) {
    throw new Error(
      "No se pudo retirar la asignación."
    );
  }

  if (!data || data.length !== 1) {
    throw new Error(
      "La asignación no existe o no tienes permiso para retirarla."
    );
  }
}