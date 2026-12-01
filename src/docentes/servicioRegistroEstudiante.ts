import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '../infraestructura/supabase';

export interface DatosRegistroEstudiante {
  nombres: string;
  apellidos: string;
  usuario: string;
  contrasena: string;
  seccionId: number;
}

export interface ResultadoRegistroEstudiante {
  mensaje: string;
  estudianteId: string;
  usuario: string;
}

export async function registrarEstudiante(
  datos: DatosRegistroEstudiante
): Promise<ResultadoRegistroEstudiante> {
  const { data, error } = await supabase.functions.invoke(
    'registrar-estudiante',
    {
      body: datos,
    }
  );

  if (error instanceof FunctionsHttpError) {
    switch (error.context.status) {
      case 400:
        throw new Error('Revisa los datos del estudiante.');
      case 401:
        throw new Error('Debes iniciar sesión nuevamente.');
      case 403:
        throw new Error('No tienes permiso para realizar este registro.');
      case 409:
        throw new Error('El nombre de usuario ya existe.');
    }
  }

  if (error) {
    throw new Error('No se pudo registrar al estudiante.');
  }

  if (
    !data ||
    typeof data.mensaje !== 'string' ||
    typeof data.estudianteId !== 'string' ||
    typeof data.usuario !== 'string'
  ) {
    throw new Error('El servidor devolvió una respuesta inesperada.');
  }

  return data;
}