
import { supabase } from '../infraestructura/supabase';
import {
  calcularProgresoEstudiante
} from './progresoEstudiante';

import type {
  ProgresoEstudiante
} from './progresoEstudiante';

import type {
  LecturaEstudiante,
  PreguntaEstudiante,
  ResultadoDesafioEstudiante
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

export async function evaluarDesafioEstudiante(
  lecturaId: string,
  respuestas: Record<string, string>
): Promise<ResultadoDesafioEstudiante> {

  const { data, error } = await supabase.rpc(
    'evaluar_desafio',
    {
      p_lectura_id: lecturaId,
      p_respuestas: respuestas
    }
  );

  if (error) {
    throw new Error(
      'No se pudo confirmar el resultado del desafío.'
    );
  }

  if (!esResultadoDesafioValido(data)) {
    throw new Error(
      'No se recibió un resultado válido del desafío.'
    );
  }

  return data;
}

function esResultadoDesafioValido(
  datos: unknown
): datos is ResultadoDesafioEstudiante {

  if (typeof datos !== 'object' || datos === null) {
    return false;
  }

  const resultado = datos as Record<string, unknown>;

  const {
    intento_id,
    puntaje,
    total_preguntas,
    porcentaje,
    estrellas
  } = resultado;

  return (
    typeof intento_id === 'string' &&
    intento_id.trim().length > 0 &&
    typeof puntaje === 'number' &&
    Number.isInteger(puntaje) &&
    puntaje >= 0 &&
    typeof total_preguntas === 'number' &&
    Number.isInteger(total_preguntas) &&
    total_preguntas > 0 &&
    puntaje <= total_preguntas &&
    typeof porcentaje === 'number' &&
    porcentaje === Math.round(
      puntaje * 100 / total_preguntas
    ) &&
    typeof estrellas === 'number' &&
    estrellas === (
      puntaje === total_preguntas
        ? 3
        : puntaje * 100 >= total_preguntas * 60
          ? 2
          : 1
    )
  );
}

export async function obtenerProgresoEstudiante(
  estudianteId: string
): Promise<ProgresoEstudiante> {

  const { data, error } = await supabase
    .from('intentos')
    .select('lectura_id, porcentaje, estrellas')
    .eq('estudiante_id', estudianteId);

  if (error) {
    throw new Error(
      'No se pudo obtener tu progreso lector.'
    );
  }

  return calcularProgresoEstudiante(data ?? []);
}
