import { supabase } from '../infraestructura/supabase';

import type {
  ResumenAdministrador
} from './resumenAdministrador';

export async function obtenerResumenAdministrador():
  Promise<ResumenAdministrador> {

  const [
    docentes,
    estudiantes,
    secciones,
    lecturas,
    publicadas
  ] = await Promise.all([

    supabase
      .from('perfiles')
      .select('id', { count: 'exact', head: true })
      .eq('rol', 'docente')
      .eq('activo', true),

    supabase
      .from('perfiles')
      .select('id', { count: 'exact', head: true })
      .eq('rol', 'estudiante')
      .eq('activo', true),

    supabase
      .from('secciones')
      .select('id', { count: 'exact', head: true })
      .eq('activa', true),

    supabase
      .from('lecturas')
      .select('id', { count: 'exact', head: true }),

    supabase
      .from('lecturas')
      .select('id', { count: 'exact', head: true })
      .eq('publicada', true)

  ]);

  const consultas = [
    docentes,
    estudiantes,
    secciones,
    lecturas,
    publicadas
  ];

  if (
    consultas.some(
      (consulta) =>
        consulta.error !== null ||
        consulta.count === null
    )
  ) {
    throw new Error(
      'No se pudo obtener el resumen administrativo.'
    );
  }

  return {
    totalDocentes: docentes.count ?? 0,
    totalEstudiantes: estudiantes.count ?? 0,
    totalSecciones: secciones.count ?? 0,
    totalLecturas: lecturas.count ?? 0,
    lecturasPublicadas: publicadas.count ?? 0
  };
}