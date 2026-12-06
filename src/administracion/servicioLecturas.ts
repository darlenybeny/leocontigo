import { supabase } from '../infraestructura/supabase';

import type {
  LecturaAdministrador,
  DatosLecturaAdministrador,
  DatosPreguntaAdministrador,
  DetalleLecturaAdministrador,
} from './lecturaAdministrador';

const CAMPOS_LECTURA =
  'id,titulo,descripcion,contenido,imagen_url,grado,nivel,publicada,creado_en';

const UUID_VALIDO =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAXIMO_TITULO = 150;
const MINIMO_GRADO = 1;
const MAXIMO_GRADO = 9;
const MAXIMO_NIVEL = 32767;
const MINIMO_PREGUNTAS = 1;
const MAXIMO_PREGUNTAS = 20;
const MINIMO_OPCIONES = 2;
const MAXIMO_OPCIONES = 4;

function validarId(id: string): void {
  if (!UUID_VALIDO.test(id)) {
    throw new Error('Identificador de lectura invalido.');
  }
}

function normalizarLectura(
  datos: DatosLecturaAdministrador,
): DatosLecturaAdministrador {
  const titulo = datos.titulo.trim();
  const descripcion = datos.descripcion.trim();
  const contenido = datos.contenido.trim();
  const imagen = datos.imagen_url?.trim() || null;

  if (!titulo || titulo.length > MAXIMO_TITULO) {
    throw new Error(
      'El titulo debe tener entre 1 y 150 caracteres.',
    );
  }

  if (!descripcion) {
    throw new Error('La descripcion es obligatoria.');
  }

  if (!contenido) {
    throw new Error('El contenido es obligatorio.');
  }

  if (
    !Number.isInteger(datos.grado) ||
    datos.grado < MINIMO_GRADO ||
    datos.grado > MAXIMO_GRADO
  ) {
    throw new Error('El grado debe estar entre 1 y 9.');
  }

  if (
    !Number.isInteger(datos.nivel) ||
    datos.nivel < 1 ||
    datos.nivel > MAXIMO_NIVEL
  ) {
    throw new Error('El nivel debe estar entre 1 y 32767.');
  }

  return {
    titulo,
    descripcion,
    contenido,
    imagen_url: imagen,
    grado: datos.grado,
    nivel: datos.nivel,
  };
}

function normalizarPreguntas(
  preguntas: readonly DatosPreguntaAdministrador[],
): DatosPreguntaAdministrador[] {
  if (
    preguntas.length < MINIMO_PREGUNTAS ||
    preguntas.length > MAXIMO_PREGUNTAS
  ) {
    throw new Error(
      'La lectura debe tener entre 1 y 20 preguntas.',
    );
  }

  return preguntas.map((pregunta, indice) => {
    const numero = indice + 1;
    const enunciado = pregunta.enunciado.trim();
    const explicacion = pregunta.explicacion.trim();
    const respuesta = pregunta.respuesta_correcta.trim();
    const opciones = pregunta.opciones.map(
      (opcion) => opcion.trim(),
    );

    if (!enunciado) {
      throw new Error(
        `Pregunta ${numero}: el enunciado es obligatorio.`,
      );
    }

    if (!explicacion) {
      throw new Error(
        `Pregunta ${numero}: la explicacion es obligatoria.`,
      );
    }

    if (
      opciones.length < MINIMO_OPCIONES ||
      opciones.length > MAXIMO_OPCIONES
    ) {
      throw new Error(
        `Pregunta ${numero}: debe tener entre 2 y 4 opciones.`,
      );
    }

    if (opciones.some((opcion) => !opcion)) {
      throw new Error(
        `Pregunta ${numero}: las opciones no pueden estar vacias.`,
      );
    }

    const opcionesUnicas = new Set(
      opciones.map((opcion) => opcion.toLowerCase()),
    );

    if (opcionesUnicas.size !== opciones.length) {
      throw new Error(
        `Pregunta ${numero}: no se permiten opciones duplicadas.`,
      );
    }

    if (!opciones.includes(respuesta)) {
      throw new Error(
        `Pregunta ${numero}: la respuesta correcta debe pertenecer a las opciones.`,
      );
    }

    return {
      enunciado,
      opciones,
      respuesta_correcta: respuesta,
      explicacion,
    };
  });
}

function manejarError(
  error: { code?: string; message?: string },
  mensajePredeterminado: string,
): never {
  if (error.code === '42501') {
    throw new Error(
      'No tienes permisos para realizar esta operacion.',
    );
  }

  if (error.code === '22023') {
    throw new Error(
      error.message || 'Los datos proporcionados no son validos.',
    );
  }

  throw new Error(mensajePredeterminado);
}

function esIdentificadorValido(
  valor: unknown,
): valor is string {
  return typeof valor === 'string' && UUID_VALIDO.test(valor);
}

export async function obtenerLecturasAdministrador():
  Promise<LecturaAdministrador[]> {
  const { data, error } = await supabase
    .from('lecturas')
    .select(CAMPOS_LECTURA)
    .order('grado', { ascending: true })
    .order('nivel', { ascending: true })
    .order('titulo', { ascending: true });

  if (error) {
    manejarError(error, 'No se pudieron obtener las lecturas.');
  }

  if (!Array.isArray(data)) {
    throw new Error('No se recibio un listado valido de lecturas.');
  }

  return data;
}

export async function obtenerDetalleLecturaAdministrador(
  id: string,
): Promise<DetalleLecturaAdministrador> {
  validarId(id);

  const { data, error } = await supabase.rpc(
    'obtener_lectura_administrador',
    {
      p_lectura_id: id,
    },
  );

  if (error) {
    manejarError(
      error,
      'No se pudo obtener el detalle de la lectura.',
    );
  }

  if (
    !data ||
    typeof data !== 'object' ||
    data.lectura?.id !== id ||
    !Array.isArray(data.preguntas) ||
    !Number.isSafeInteger(data.total_intentos) ||
    data.total_intentos < 0 ||
    typeof data.editable !== 'boolean'
  ) {
    throw new Error(
      'No se recibio un detalle valido de la lectura.',
    );
  }

  return data;
}

export async function crearLecturaAdministrador(
  datos: DatosLecturaAdministrador,
  preguntas: readonly DatosPreguntaAdministrador[],
): Promise<string> {
  const lecturaNormalizada = normalizarLectura(datos);
  const preguntasNormalizadas = normalizarPreguntas(preguntas);

  const { data, error } = await supabase.rpc(
    'crear_lectura_administrador',
    {
      p_lectura: lecturaNormalizada,
      p_preguntas: preguntasNormalizadas,
    },
  );

  if (error) {
    manejarError(error, 'No se pudo crear la lectura.');
  }

  if (!esIdentificadorValido(data)) {
    throw new Error(
      'No se recibio una confirmacion valida de creacion.',
    );
  }

  return data;
}

export async function editarLecturaAdministrador(
  id: string,
  datos: DatosLecturaAdministrador,
  preguntas: readonly DatosPreguntaAdministrador[],
): Promise<string> {
  validarId(id);

  const lecturaNormalizada = normalizarLectura(datos);
  const preguntasNormalizadas = normalizarPreguntas(preguntas);

  const { data, error } = await supabase.rpc(
    'editar_lectura_administrador',
    {
      p_lectura_id: id,
      p_lectura: lecturaNormalizada,
      p_preguntas: preguntasNormalizadas,
    },
  );

  if (error) {
    manejarError(error, 'No se pudo editar la lectura.');
  }

  if (data !== id) {
    throw new Error(
      'No se recibio una confirmacion valida de edicion.',
    );
  }

  return data;
}

export async function cambiarPublicacionLectura(
  id: string,
  publicada: boolean,
): Promise<string> {
  validarId(id);

  if (typeof publicada !== 'boolean') {
    throw new Error('Estado de publicacion invalido.');
  }

  const { data, error } = await supabase.rpc(
    'cambiar_publicacion_lectura',
    {
      p_lectura_id: id,
      p_publicada: publicada,
    },
  );

  if (error) {
    manejarError(
      error,
      'No se pudo cambiar el estado de publicacion.',
    );
  }

  if (data !== id) {
    throw new Error(
      'No se recibio una confirmacion valida de publicacion.',
    );
  }

  return data;
}
