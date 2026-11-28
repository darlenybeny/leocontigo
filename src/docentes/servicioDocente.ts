import { supabase } from '../infraestructura/supabase';
import type { SeccionDocente } from './seccionDocente';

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