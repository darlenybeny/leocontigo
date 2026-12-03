
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  obtenerLecturasEstudiante,
  obtenerPreguntasLectura
} from './servicioEstudiante';

import type {
  LecturaEstudiante,
  PreguntaEstudiante
} from './lecturaEstudiante';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  order: vi.fn()
}));

vi.mock('../infraestructura/supabase', () => ({
  supabase: {
    from: mocks.from
  }
}));

const lecturaPrueba: LecturaEstudiante = {
  id: 'lectura-prueba',
  titulo: 'Una aventura en el bosque',
  descripcion: 'Una historia sobre la amistad.',
  contenido: 'Mateo salió a explorar el bosque.',
  imagen_url: null,
  grado: 3,
  nivel: 1
};

const preguntaPrueba: PreguntaEstudiante = {
  id: 'pregunta-prueba',
  lectura_id: 'lectura-prueba',
  enunciado: '¿Dónde fue Mateo?',
  opciones: ['Al bosque', 'A la playa', 'A la escuela'],
  orden: 1
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.from.mockReturnValue({
    select: mocks.select
  });

  mocks.select.mockReturnValue({
    eq: mocks.eq
  });

  mocks.eq.mockReturnValue({
    order: mocks.order
  });
});

describe('obtenerLecturasEstudiante', () => {

  function simularRespuesta(
    data: LecturaEstudiante[] | null,
    error: { message: string } | null = null
  ): void {
    mocks.order.mockReset();

    mocks.order
      .mockReturnValueOnce({
        order: mocks.order
      })
      .mockResolvedValueOnce({
        data,
        error
      });
  }

  beforeEach(() => {
    simularRespuesta([lecturaPrueba]);
  });

  it('devuelve las lecturas disponibles', async () => {
    const lecturas = await obtenerLecturasEstudiante();

    expect(lecturas).toEqual([lecturaPrueba]);
  });

  it('consulta la tabla de lecturas', async () => {
    await obtenerLecturasEstudiante();

    expect(mocks.from).toHaveBeenCalledWith('lecturas');
  });

  it('solicita únicamente los campos necesarios', async () => {
    await obtenerLecturasEstudiante();

    expect(mocks.select).toHaveBeenCalledWith(
      'id, titulo, descripcion, contenido, imagen_url, grado, nivel'
    );
  });

  it('consulta únicamente lecturas publicadas', async () => {
    await obtenerLecturasEstudiante();

    expect(mocks.eq).toHaveBeenCalledWith(
      'publicada',
      true
    );
  });

  it('ordena las lecturas por nivel y título', async () => {
    await obtenerLecturasEstudiante();

    expect(mocks.order).toHaveBeenNthCalledWith(
      1,
      'nivel',
      { ascending: true }
    );

    expect(mocks.order).toHaveBeenNthCalledWith(
      2,
      'titulo',
      { ascending: true }
    );
  });

  it('devuelve una lista vacía cuando no hay lecturas', async () => {
    simularRespuesta([]);

    await expect(
      obtenerLecturasEstudiante()
    ).resolves.toEqual([]);
  });

  it('devuelve una lista vacía cuando los datos son nulos', async () => {
    simularRespuesta(null);

    await expect(
      obtenerLecturasEstudiante()
    ).resolves.toEqual([]);
  });

  it('informa cuando ocurre un error en la consulta', async () => {
    simularRespuesta(null, {
      message: 'Error de conexión'
    });

    await expect(
      obtenerLecturasEstudiante()
    ).rejects.toThrow(
      'No se pudieron obtener las aventuras disponibles.'
    );
  });
});

describe('obtenerPreguntasLectura', () => {

  function simularRespuesta(
    data: PreguntaEstudiante[] | null,
    error: { message: string } | null = null
  ): void {
    mocks.order.mockReset();

    mocks.order.mockResolvedValueOnce({
      data,
      error
    });
  }

  beforeEach(() => {
    simularRespuesta([preguntaPrueba]);
  });

  it('devuelve las preguntas disponibles', async () => {
    const preguntas = await obtenerPreguntasLectura(
      'lectura-prueba'
    );

    expect(preguntas).toEqual([preguntaPrueba]);
  });

  it('consulta la tabla de preguntas', async () => {
    await obtenerPreguntasLectura('lectura-prueba');

    expect(mocks.from).toHaveBeenCalledWith('preguntas');
  });

  it('solicita únicamente los campos permitidos', async () => {
    await obtenerPreguntasLectura('lectura-prueba');

    expect(mocks.select).toHaveBeenCalledWith(
      'id, lectura_id, enunciado, opciones, orden'
    );
  });

  it('no solicita las respuestas correctas ni explicaciones', async () => {
    await obtenerPreguntasLectura('lectura-prueba');

    const campos = mocks.select.mock.calls[0]?.[0];

    expect(campos).not.toContain('respuesta_correcta');
    expect(campos).not.toContain('explicacion');
  });

  it('filtra las preguntas por la lectura seleccionada', async () => {
    await obtenerPreguntasLectura('lectura-prueba');

    expect(mocks.eq).toHaveBeenCalledWith(
      'lectura_id',
      'lectura-prueba'
    );
  });

  it('ordena las preguntas correctamente', async () => {
    await obtenerPreguntasLectura('lectura-prueba');

    expect(mocks.order).toHaveBeenCalledWith(
      'orden',
      { ascending: true }
    );
  });

  it('devuelve una lista vacía cuando no hay preguntas', async () => {
    simularRespuesta([]);

    await expect(
      obtenerPreguntasLectura('lectura-prueba')
    ).resolves.toEqual([]);
  });

  it('devuelve una lista vacía cuando los datos son nulos', async () => {
    simularRespuesta(null);

    await expect(
      obtenerPreguntasLectura('lectura-prueba')
    ).resolves.toEqual([]);
  });

  it('informa cuando ocurre un error en la consulta', async () => {
    simularRespuesta(null, {
      message: 'Error de conexión'
    });

    await expect(
      obtenerPreguntasLectura('lectura-prueba')
    ).rejects.toThrow(
      'No se pudieron obtener las preguntas de la lectura.'
    );
  });
});
