import { supabase } from '../infraestructura/supabase';

import type {
  SeccionAdministrador,
  DatosSeccion
} from './seccionAdministrador';

const CAMPOS_SECCION =
  'id, grado, seccion, anio_lectivo, activa';

function validarDatosSeccion(datos: DatosSeccion): DatosSeccion {
  const seccion = datos.seccion.trim().toUpperCase();

  if (
    !Number.isInteger(datos.grado) ||
    datos.grado < 1 ||
    datos.grado > 9
  ) {
    throw new Error('Selecciona un grado válido.');
  }

  if (seccion.length === 0 || seccion.length > 10) {
    throw new Error('La sección debe tener entre 1 y 10 caracteres.');
  }

  if (
    !Number.isInteger(datos.anio_lectivo) ||
    datos.anio_lectivo < 2026 ||
    datos.anio_lectivo > 32767
  ) {
    throw new Error('Ingresa un año lectivo válido.');
  }

  return {
    grado: datos.grado,
    seccion,
    anio_lectivo: datos.anio_lectivo
  };
}

export async function obtenerSeccionesAdministrador():
  Promise<SeccionAdministrador[]> {

  const { data, error } = await supabase
    .from('secciones')
    .select(CAMPOS_SECCION)
    .order('anio_lectivo', { ascending: false })
    .order('grado', { ascending: true })
    .order('seccion', { ascending: true });

  if (error) {
    throw new Error('No se pudieron obtener las secciones.');
  }

  return data ?? [];
}

export async function crearSeccion(
  datos: DatosSeccion
): Promise<SeccionAdministrador> {

  const datosValidados = validarDatosSeccion(datos);

  const { data, error } = await supabase
    .from('secciones')
    .insert(datosValidados)
    .select(CAMPOS_SECCION)
    .single();

  if (error?.code === '23505') {
    throw new Error(
      'Ya existe una sección con ese grado, nombre y año lectivo.'
    );
  }

  if (error || !data) {
    throw new Error('No se pudo crear la sección.');
  }

  return data;
}

export async function actualizarNombreSeccion(
  id: number,
  nombre: string
): Promise<SeccionAdministrador> {

  const seccion = nombre.trim().toUpperCase();

  if (seccion.length === 0 || seccion.length > 10) {
    throw new Error('La sección debe tener entre 1 y 10 caracteres.');
  }

  const { data, error } = await supabase
    .from('secciones')
    .update({ seccion })
    .eq('id', id)
    .select(CAMPOS_SECCION)
    .single();

  if (error?.code === '23505') {
    throw new Error('Ya existe una sección con ese nombre.');
  }

  if (error || !data) {
    throw new Error('No se pudo actualizar la sección.');
  }

  return data;
}

export async function cambiarEstadoSeccion(
  id: number,
  activa: boolean
): Promise<SeccionAdministrador> {

  const { data, error } = await supabase
    .from('secciones')
    .update({ activa })
    .eq('id', id)
    .select(CAMPOS_SECCION)
    .single();

  if (error || !data) {
    throw new Error('No se pudo cambiar el estado de la sección.');
  }

  return data;
}