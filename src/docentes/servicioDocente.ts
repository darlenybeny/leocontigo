import { supabase } from '../infraestructura/supabase';
import type { SeccionDocente } from './seccionDocente';
import type { EstudianteDocente } from './estudianteDocente';
import type {
  IntentoDocente
} from './seguimientoDocente';

export async function obtenerSeccionesDocente(): Promise<SeccionDocente[]> {
  const { data, error } = await supabase
    .from('secciones')
    .select('id, grado, seccion, anio_lectivo, activa')
    .eq('activa', true)
    .order('grado', { ascending: true })
    .order('seccion', { ascending: true });

  if (error) {
    throw new Error(
      'No se pudieron obtener las secciones asignadas.'
    );
  }

  return data ?? [];
}
export async function obtenerEstudiantesDocente(): Promise<EstudianteDocente[]> {
  const { data, error } = await supabase
    .from('perfiles')
    .select('id, nombres, apellidos, seccion_id, activo')
    .eq('rol', 'estudiante')
    .order('apellidos', { ascending: true })
    .order('nombres', { ascending: true });

  if (error) {
    throw new Error(
      'No se pudieron obtener los estudiantes asignados.'
    );
  }

  return data ?? [];
}
export async function obtenerIntentosDocente():
  Promise<IntentoDocente[]> {

  const { data, error } = await supabase
    .from('intentos')
    .select(
      'estudiante_id, lectura_id, porcentaje, estrellas'
    );

  if (error) {
    throw new Error(
      'No se pudo obtener el progreso de los estudiantes.'
    );
  }

  return data ?? [];
}