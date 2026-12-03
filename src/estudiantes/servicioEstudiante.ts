import { supabase } from '../infraestructura/supabase';

import type {
  LecturaEstudiante,
  PreguntaEstudiante
} from './lecturaEstudiante';

export async function obtenerLecturasEstudiante():
  Promise<LecturaEstudiante[]> {

  const { data, error } = await supabase
    .from('lecturas')
    .select(
      'id, titulo, descripcion, contenido, imagen_url, grado, nivel'
    )
    .eq('publicada', true)
    .order('nivel', { ascending: true })
    .order('titulo', { ascending: true });

  if (error) {
    throw new Error(
      'No se pudieron obtener las aventuras disponibles.'
    );
  }

  return data ?? [];
}

export async function obtenerPreguntasLectura(
  lecturaId: string
): Promise<PreguntaEstudiante[]> {

  const { data, error } = await supabase
    .from('preguntas')
    .select(
      'id, lectura_id, enunciado, opciones, orden'
    )
    .eq('lectura_id', lecturaId)
    .order('orden', { ascending: true });

  if (error) {
    throw new Error(
      'No se pudieron obtener las preguntas de la lectura.'
    );
  }

  return data ?? [];
}